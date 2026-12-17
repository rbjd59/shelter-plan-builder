import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ roles: [] as { role: string }[], filters: [] as [string, unknown][], writes: [] as Record<string, unknown>[] }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: "required-auth" }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validator: ((input: unknown) => unknown) | undefined;
    const builder = {
      middleware: (items: unknown[]) => { if (items[0] !== "required-auth") throw new Error("Missing auth"); return builder; },
      inputValidator: (fn: (input: unknown) => unknown) => { validator = fn; return builder; },
      handler: (fn: (input: unknown) => unknown) => (args: { data?: unknown; context?: unknown }) => {
        if (!args.context) throw new Error("Unauthorized");
        return fn({ context: args.context, data: validator ? validator(args.data) : args.data });
      },
    };
    return builder;
  },
}));

import { deleteClergyDelivery, loadClergyPortal, replyToClergyQuestion, saveClergyDelivery, saveClergyProfile, submitClergyQuestion } from "./clergy-portal.functions";

function query(table: string) {
  // The roles table is admin-only: a direct read returns nothing for staff and firm accounts.
  const result = () => ({ data: table === "user_roles" && mock.roles.some(r => r.role === "admin") ? mock.roles : [], error: null });
  const chain = {
    select: () => chain,
    eq: (key: string, value: unknown) => { mock.filters.push([key, value]); return chain; },
    order: () => chain,
    insert: (value: Record<string, unknown>) => { mock.writes.push(value); return chain; },
    update: (value: Record<string, unknown>) => { mock.writes.push(value); return chain; },
    delete: () => chain,
    single: () => Promise.resolve({ data: { id: "cf7b1363-eddb-4c56-bdc4-c389bb604269" }, error: null }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    then: (resolve: (value: ReturnType<typeof result>) => unknown) => Promise.resolve(result()).then(resolve),
  };
  return chain;
}
const rpc = (_fn: string, args: { _role: string }) => Promise.resolve({ data: mock.roles.some(r => r.role === args._role), error: null });
const context = { userId: "owner-123", supabase: { from: query, rpc } };
const id = "cf7b1363-eddb-4c56-bdc4-c389bb604269";
const call = (fn: unknown, data?: unknown, auth = true) => (fn as (args: unknown) => Promise<unknown>)({ data, ...(auth ? { context } : {}) });
beforeEach(() => { mock.roles = []; mock.filters = []; mock.writes = []; });

describe("clergy portal authorization", () => {
  for (const [name, fn] of [["load", loadClergyPortal], ["save", saveClergyDelivery], ["profile", saveClergyProfile], ["delete", deleteClergyDelivery], ["question", submitClergyQuestion], ["reply", replyToClergyQuestion]] as const) {
    it(`requires authentication for ${name}`, () => expect(() => call(fn, {}, false)).toThrow("Unauthorized"));
  }
  it("forces the signed-in owner on new deliveries", async () => {
    await call(saveClergyDelivery, { record: { parish_name: "St Mary", city: "Miami", language: "en", status: "sent", received_on: null }, user_id: "someone-else" });
    expect(mock.writes[0]?.["user_id"]).toBe("owner-123");
  });
  it("scopes edits to the signed-in owner", async () => {
    await call(saveClergyDelivery, { id, record: { parish_name: "St Mary", city: "Miami", language: "en", status: "received", received_on: "2026-11-29" } });
    expect(mock.filters).toContainEqual(["user_id", "owner-123"]);
    expect(mock.filters).toContainEqual(["id", id]);
  });
  it("scopes deletions to the signed-in owner", async () => {
    await call(deleteClergyDelivery, { id });
    expect(mock.filters).toContainEqual(["user_id", "owner-123"]);
  });
  it("only saves the authenticated clergy profile, stripping other fields", async () => {
    await call(saveClergyProfile, { clergy_name: "Father Test", parish_affiliation: "St Mary", id: "another-user", role: "admin" });
    expect(mock.filters).toContainEqual(["id", "owner-123"]);
    expect(mock.writes[0]).toEqual({ clergy_name: "Father Test", parish_affiliation: "St Mary" });
  });
  it("does not let clergy submit a staff reply with a question", async () => {
    await call(submitClergyQuestion, { language: "es", question: "Can we share the booklet?", reply: "Forged reply", user_id: "another-person" });
    expect(mock.writes[0]).toEqual({ language: "es", question: "Can we share the booklet?", user_id: "owner-123" });
  });
  it("rejects replies from accounts without staff roles", async () => {
    await expect(call(replyToClergyQuestion, { id, reply: "Thanks for asking." })).rejects.toThrow("Not authorized");
    expect(mock.writes).toHaveLength(0);
  });
  for (const role of ["admin", "staff", "firm"]) {
    it(`allows ${role} replies and records the authenticated responder`, async () => {
      mock.roles = [{ role }];
      await call(replyToClergyQuestion, { id, reply: "Thanks for asking." });
      expect(mock.writes[0]).toMatchObject({ reply: "Thanks for asking.", replied_by: "owner-123" });
    });
  }
});