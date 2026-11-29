import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { BookOpen, Download, Church, MessageCircle, Pencil, Trash2, Send, LogOut, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang, type Lang } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { ClergyPortalAccount } from "@/components/ClergyPortalAccount";
import { bookletUrl, clergyCopy, clergyProfileSchema, clergyQuestionSchema, clergyReplySchema, deliverySchema } from "@/lib/clergy-portal";
import { loadClergyPortal, saveClergyProfile, saveClergyDelivery, deleteClergyDelivery, submitClergyQuestion, replyToClergyQuestion } from "@/lib/clergy-portal.functions";

export const Route = createFileRoute("/clergy")({
  validateSearch: (search: Record<string, unknown>): { lang?: Lang } => {
    const lang = search["lang"];
    return lang === "en" || lang === "es" || lang === "ht" ? { lang } : {};
  },
  head: () => ({ meta: [
    { title: "Clergy & Community Portal | DetencionDefensa.com" },
    { name: "description", content: "Download the clergy briefing in English, Spanish and Haitian Kreyòl. Keep private parish delivery records and submit questions." },
    { property: "og:title", content: "Clergy & Community Portal | DetencionDefensa.com" },
    { property: "og:description", content: "Clergy briefing downloads, parish outreach and questions for the team." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://detenciondefensa.com/clergy" }] }),
  component: ClergyPortal,
});

const languages: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "es", label: "Español" }, { id: "ht", label: "Kreyòl" }];
type DeliveryInput = z.infer<typeof deliverySchema>;
const blank = (language: Lang): DeliveryInput => ({ parish_name: "", city: "", language, status: "planned", received_on: null });

function ClergyPortal() {
  const search = Route.useSearch();
  const { lang: contextLang, setLang } = useLang();
  const lang = search.lang ?? contextLang;
  const t = clergyCopy[lang];
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<"deliveries" | "questions">("deliveries");
  const [scope, setScope] = useState<"mine" | "staff">("mine");
  const [record, setRecord] = useState<DeliveryInput>(blank(lang));
  const [editId, setEditId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [question, setQuestion] = useState("");
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profileEdit, setProfileEdit] = useState<{ clergy_name: string; parish_affiliation: string } | null>(null);
  const load = useServerFn(loadClergyPortal);
  const save = useServerFn(saveClergyDelivery);
  const remove = useServerFn(deleteClergyDelivery);
  const ask = useServerFn(submitClergyQuestion);
  const answer = useServerFn(replyToClergyQuestion);
  const saveProfile = useServerFn(saveClergyProfile);
  const portal = useQuery({ queryKey: ["clergy-portal", user?.id], queryFn: () => load(), enabled: Boolean(user), refetchInterval: user ? 20_000 : false });

  useEffect(() => {
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") { setUser(null); setReplies({}); setProfileEdit(null); setRecord(blank(lang)); setEditId(null); queryClient.removeQueries({ queryKey: ["clergy-portal"] }); }
      if (event === "SIGNED_IN" || event === "USER_UPDATED") { setUser(session?.user ?? null); }
    });
    supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setAuthReady(true); } }).catch(() => { if (active) setAuthReady(true); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [queryClient]);
  useEffect(() => { if (search.lang) setLang(search.lang); }, [search.lang]);

  const data = portal.data;
  const deliveries = (data?.deliveries ?? []).filter(d => scope === "staff" && data?.isStaff || d.user_id === user?.id);
  const questions = (data?.questions ?? []).filter(q => scope === "staff" && data?.isStaff || q.user_id === user?.id);
  const visible = deliveries.filter(d => (statusFilter === "all" || d.status === statusFilter) && `${d.parish_name} ${d.city}`.toLowerCase().includes(filter.toLowerCase()));
  const statusLabel = (s: string) => s === "received" ? t.receivedStatus : s === "sent" ? t.sent : t.planned;

  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await queryClient.invalidateQueries({ queryKey: ["clergy-portal"] }); setNotice(t.saved); }
    catch { setError(t.error); }
    finally { setBusy(false); }
  }
  async function saveRecord(event: React.FormEvent) {
    event.preventDefault();
    const parsed = deliverySchema.safeParse(record);
    if (!parsed.success) { setError(t.invalid); return; }
    await run(async () => { await save({ data: { ...(editId ? { id: editId } : {}), record: parsed.data } }); setRecord(blank(lang)); setEditId(null); });
  }
  async function signout() {
    setBusy(true); setError("");
    try {
      await queryClient.cancelQueries({ queryKey: ["clergy-portal"] });
      queryClient.removeQueries({ queryKey: ["clergy-portal"] });
      const { error: signoutError } = await supabase.auth.signOut();
      if (signoutError) throw signoutError;
      setUser(null); setRecord(blank(lang)); setEditId(null); setQuestion(""); setReplies({}); setNotice("");
      setProfileEdit(null);
    } catch { setError(t.error); } finally { setBusy(false); }
  }

  return <div className="clergy-portal">
    <header className="clergy-header"><div className="clergy-container clergy-header-inner">
      <Link to="/" search={{ lang }} className="clergy-brand">Detención<span>Defensa</span><small>DetencionDefensa.com</small></Link>
      <div className="clergy-actions" aria-label="Language">{languages.map(l => <Button key={l.id} size="sm" variant={lang === l.id ? "default" : "ghost"} aria-pressed={lang === l.id} onClick={() => { setLang(l.id); navigate({ to: "/clergy", search: { lang: l.id }, replace: true }); }}>{l.label}</Button>)}</div>
    </div></header>
    <main className="clergy-container">
      <div className="clergy-title"><span className="clergy-eyebrow">{t.title}</span><h1>{t.intro}</h1></div>
      <section className="clergy-library" aria-labelledby="booklet-title">
        <div className="clergy-library-heading"><div><h2 id="booklet-title"><BookOpen aria-hidden="true" />{t.downloads}</h2><p className="clergy-muted">{t.edition}</p></div><span className="clergy-edition">v4</span></div>
        <div className="clergy-booklets">{languages.map(l => <article className="clergy-booklet" key={l.id}>
          <img src={`/downloads/clergy/cover-${l.id}-v4.png`} alt={`${t.downloads} — ${l.label}`} width={340} height={440} />
          <div className="clergy-booklet-details"><h3>{l.label}</h3><p className="clergy-muted">{t.pages} · {t.printPages}</p><Button asChild><a href={bookletUrl(l.id, "reading")} download><Download />{t.reading}</a></Button><Button asChild variant="outline"><a href={bookletUrl(l.id, "print")} download><Download />{t.print}</a></Button></div>
        </article>)}</div>
        <p className="clergy-review">{t.review}</p>
      </section>

      {!authReady ? <p className="clergy-account">{t.loading}</p> : !user ? <ClergyPortalAccount lang={lang} onSignedIn={setUser} /> : <section className="clergy-workspace">
        <div className="clergy-workspace-top"><div><h2>{t.title}</h2><p className="clergy-muted clergy-email">{user.email}</p></div><div className="clergy-actions"><Button variant="outline" size="icon" title={t.loading} aria-label={t.loading} onClick={() => portal.refetch()} disabled={portal.isFetching}><RefreshCw /></Button><Button variant="outline" onClick={signout} disabled={busy}><LogOut />{t.signout}</Button></div></div>
        <p className="clergy-muted clergy-privacy">{t.privateNote}</p>
        {data && <details className="clergy-profile" open={!data.profile?.clergy_name || !data.profile?.parish_affiliation}><summary>{t.profile}{data.profile?.clergy_name ? ` — ${data.profile.clergy_name}` : ""}</summary>
          <form className="clergy-form clergy-delivery-form" onSubmit={e => { e.preventDefault(); const parsed = clergyProfileSchema.safeParse(profileEdit ?? data.profile); if (!parsed.success) { setError(t.invalid); return; } run(async () => { await saveProfile({ data: parsed.data }); setProfileEdit(null); }); }}>
            <label>{t.clergyName}<input required maxLength={120} value={profileEdit?.clergy_name ?? data.profile?.clergy_name ?? ""} onChange={e => setProfileEdit({ clergy_name: e.target.value, parish_affiliation: profileEdit?.parish_affiliation ?? data.profile?.parish_affiliation ?? "" })} /></label>
            <label>{t.affiliation}<input required maxLength={160} value={profileEdit?.parish_affiliation ?? data.profile?.parish_affiliation ?? ""} onChange={e => setProfileEdit({ parish_affiliation: e.target.value, clergy_name: profileEdit?.clergy_name ?? data.profile?.clergy_name ?? "" })} /></label>
            <div className="clergy-actions"><Button type="submit" disabled={busy}>{t.saveProfile}</Button></div>
          </form>
        </details>}
        {data?.isStaff && <div className="clergy-actions clergy-scope"><Button variant={scope === "mine" ? "default" : "outline"} onClick={() => setScope("mine")}>{t.mine}</Button><Button variant={scope === "staff" ? "default" : "outline"} onClick={() => setScope("staff")}>{t.staff}</Button></div>}
        <div className="clergy-tabs" role="tablist"><Button role="tab" aria-selected={tab === "deliveries"} variant={tab === "deliveries" ? "default" : "ghost"} onClick={() => { setTab("deliveries"); setNotice(""); setError(""); }}><Church />{t.tracker}</Button><Button role="tab" aria-selected={tab === "questions"} variant={tab === "questions" ? "default" : "ghost"} onClick={() => { setTab("questions"); setNotice(""); setError(""); }}><MessageCircle />{t.questions}{questions.filter(q => !q.reply).length > 0 && <span>({questions.filter(q => !q.reply).length})</span>}</Button></div>
        {(portal.isPending || portal.isError) ? <p role="status">{portal.isError ? t.error : t.loading}</p> : tab === "deliveries" ? <>
          <div className="clergy-stats"><div><strong>{deliveries.length}</strong><span>{t.total}</span></div><div><strong>{deliveries.filter(d => d.status === "received").length}</strong><span>{t.receivedTotal}</span></div><div><strong>{deliveries.filter(d => d.status === "sent").length}</strong><span>{t.pending}</span></div></div>
          <form className="clergy-form clergy-delivery-form" onSubmit={saveRecord}>
            <label>{t.parish}<input required maxLength={160} value={record.parish_name} onChange={e => setRecord({ ...record, parish_name: e.target.value })} /></label>
            <label>{t.city}<input maxLength={120} value={record.city} onChange={e => setRecord({ ...record, city: e.target.value })} /></label>
            <label>{t.language}<select aria-label={t.language} value={record.language} onChange={e => setRecord({ ...record, language: e.target.value as Lang })}>{languages.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}</select></label>
            <label>{t.status}<select aria-label={t.status} value={record.status} onChange={e => { const status = e.target.value as DeliveryInput["status"]; setRecord({ ...record, status, received_on: status === "received" ? record.received_on ?? new Date().toISOString().slice(0, 10) : null }); }}><option value="planned">{t.planned}</option><option value="sent">{t.sent}</option><option value="received">{t.receivedStatus}</option></select></label>
            {record.status === "received" && <label>{t.received}<input type="date" required value={record.received_on ?? ""} onChange={e => setRecord({ ...record, received_on: e.target.value })} /></label>}
            <div className="clergy-actions"><Button type="submit" disabled={busy}>{editId ? t.update : t.save}</Button>{editId && <Button type="button" variant="outline" onClick={() => { setEditId(null); setRecord(blank(lang)); }}>{t.cancel}</Button>}</div>
          </form>
          <div className="clergy-filters"><label>{t.search}<input type="search" value={filter} onChange={e => setFilter(e.target.value)} /></label><label>{t.status}<select aria-label={t.allStatus} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="all">{t.allStatus}</option>{["planned", "sent", "received"].map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></label></div>
          <div className="clergy-records">{visible.length === 0 ? <p className="clergy-empty">{t.empty}</p> : visible.map(d => <article key={d.id} className="clergy-record"><div><h3>{d.parish_name}</h3><p className="clergy-muted">{d.city}{d.city ? " · " : ""}{languages.find(l => l.id === d.language)?.label}</p>{d.received_on && <p className="clergy-muted">{t.received}: {d.received_on}</p>}</div><span className={`clergy-status clergy-status-${d.status}`}>{statusLabel(d.status)}</span>{d.user_id === user.id && <div className="clergy-actions"><Button variant="ghost" size="icon" title={t.edit} aria-label={t.edit} disabled={busy} onClick={() => { setEditId(d.id); setRecord(deliverySchema.parse(d)); }}><Pencil /></Button><Button variant="ghost" size="icon" title={t.remove} aria-label={t.remove} disabled={busy} onClick={() => { if (window.confirm(t.deleteConfirm)) run(() => remove({ data: { id: d.id } })); }}><Trash2 /></Button></div>}</article>)}</div>
        </> : <>
          <form className="clergy-form clergy-question-form" onSubmit={e => { e.preventDefault(); const parsed = clergyQuestionSchema.safeParse({ language: lang, question }); if (!parsed.success) { setError(t.invalid); return; } run(async () => { await ask({ data: parsed.data }); setQuestion(""); }); }}>
            <label>{t.question}<textarea required minLength={5} maxLength={2000} rows={4} value={question} onChange={e => setQuestion(e.target.value)} /></label><p className="clergy-muted">{t.questionNote}</p><Button type="submit" disabled={busy}><Send />{t.send}</Button>
          </form>
          <div className="clergy-question-list">{questions.length === 0 ? <p className="clergy-empty">{t.noQuestions}</p> : questions.map(q => <article key={q.id} className="clergy-question"><div className="clergy-question-meta"><span>{q.created_at.slice(0, 10)} · {languages.find(l => l.id === q.language)?.label}</span><span>{q.reply ? t.reply : t.waiting}</span></div><p className="clergy-message">{q.question}</p>{q.reply && <div className="clergy-reply"><strong>{t.reply}</strong><p className="clergy-message">{q.reply}</p></div>}{data?.isStaff && <form className="clergy-form" onSubmit={e => { e.preventDefault(); const parsed = clergyReplySchema.safeParse({ id: q.id, reply: replies[q.id] ?? q.reply }); if (!parsed.success) { setError(t.invalid); return; } run(async () => { await answer({ data: parsed.data }); setReplies(prev => { const next = { ...prev }; delete next[q.id]; return next; }); }); }}><label>{t.reply}<textarea rows={3} required maxLength={4000} value={replies[q.id] ?? q.reply} onChange={e => setReplies({ ...replies, [q.id]: e.target.value })} /></label><Button type="submit" disabled={busy}>{t.sendReply}</Button></form>}</article>)}</div>
        </>}
        {notice && <p role="status">{notice}</p>}{error && <p role="alert" className="clergy-error">{error}</p>}
      </section>}
      <nav className="clergy-bottom-nav"><Button asChild variant="link"><Link to="/" search={{ lang }}>{t.home}</Link></Button><Button asChild variant="link"><Link to="/principals">{t.principals}</Link></Button><Button asChild variant="link"><Link to="/legal-notices" search={{ lang }}>{t.legal}</Link></Button></nav>
    </main>
  </div>;
}