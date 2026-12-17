import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { clergyIdSchema, clergyProfileSchema, clergyQuestionSchema, clergyReplySchema, saveDeliverySchema } from "./clergy-portal";

type RoleCheck = { data: boolean | null; error: unknown };
type RoleContext = { userId: string; supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" | "staff" | "firm" }) => PromiseLike<RoleCheck> } };

// The roles table is readable by admins only, so staff and firm accounts are
// recognised through the has_role database function. Returns null on failure.
async function hasTeamRole(context: RoleContext): Promise<boolean | null> {
  const checks = await Promise.all((["admin", "staff", "firm"] as const).map(role => context.supabase.rpc("has_role", { _user_id: context.userId, _role: role })));
  if (checks.some(c => c.data === true)) return true;
  return checks.some(c => c.error) ? null : false;
}

export const loadClergyPortal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const isStaff = await hasTeamRole(context);
    if (isStaff === null) throw new Error("Could not check portal access.");
    const [deliveries, questions, profile] = await Promise.all([
      context.supabase.from("clergy_parish_deliveries").select("id,user_id,parish_name,city,language,status,received_on,created_at").order("created_at", { ascending: false }),
      context.supabase.from("clergy_questions").select("id,user_id,language,question,reply,replied_at,created_at").order("created_at", { ascending: false }),
      context.supabase.from("profiles").select("clergy_name,parish_affiliation").eq("id", context.userId).maybeSingle(),
    ]);
    if (deliveries.error || questions.error || profile.error) throw new Error("Could not load portal records.");
    return { userId: context.userId, isStaff, deliveries: deliveries.data, questions: questions.data, profile: profile.data };
  });

export const saveClergyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => clergyProfileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("profiles").update(data).eq("id", context.userId).select("clergy_name,parish_affiliation").single();
    if (result.error) throw new Error("Could not save profile.");
    return result.data;
  });

export const saveClergyDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveDeliverySchema.parse(input))
  .handler(async ({ data, context }) => {
    const result = data.id
      ? await context.supabase.from("clergy_parish_deliveries").update(data.record).eq("id", data.id).eq("user_id", context.userId).select("id").single()
      : await context.supabase.from("clergy_parish_deliveries").insert({ ...data.record, user_id: context.userId }).select("id").single();
    if (result.error) throw new Error("Could not save delivery.");
    return result.data;
  });

export const deleteClergyDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => clergyIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("clergy_parish_deliveries").delete().eq("id", data.id).eq("user_id", context.userId).select("id").single();
    if (result.error) throw new Error("Could not delete delivery.");
    return result.data;
  });

export const submitClergyQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => clergyQuestionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("clergy_questions").insert({ ...data, user_id: context.userId }).select("id").single();
    if (result.error) throw new Error("Could not save question.");
    return result.data;
  });

export const replyToClergyQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => clergyReplySchema.parse(input))
  .handler(async ({ data, context }) => {
    if ((await hasTeamRole(context)) !== true) throw new Error("Not authorized.");
    const result = await context.supabase.from("clergy_questions").update({ reply: data.reply, replied_by: context.userId, replied_at: new Date().toISOString() }).eq("id", data.id).select("id").single();
    if (result.error) throw new Error("Could not save reply.");
    return result.data;
  });