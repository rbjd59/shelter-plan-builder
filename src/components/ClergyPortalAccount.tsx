import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { clergyAuthSchema, clergyCopy } from "@/lib/clergy-portal";
import type { Lang } from "@/context/LanguageContext";

export function ClergyPortalAccount({ lang, onSignedIn }: { lang: Lang; onSignedIn: (user: User) => void }) {
  const t = clergyCopy[lang];
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function authenticate(event: React.FormEvent) {
    event.preventDefault(); setNotice(""); setError("");
    const parsed = clergyAuthSchema.safeParse({ email, password });
    if (!parsed.success) { setError(t.invalid); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({ ...parsed.data, options: { emailRedirectTo: `${window.location.origin}/clergy?lang=${lang}` } });
        if (authError) { setError(t.badLogin); return; }
        if (data.session && data.user) onSignedIn(data.user);
        else setNotice(t.confirm);
      } else {
        const { data, error: authError } = await supabase.auth.signInWithPassword(parsed.data);
        if (authError || !data.user) { setError(t.badLogin); return; }
        onSignedIn(data.user);
      }
      setPassword("");
    } catch { setError(t.badLogin); }
    finally { setBusy(false); }
  }

  async function reset() {
    setNotice(""); setError("");
    const parsed = clergyAuthSchema.shape.email.safeParse(email);
    if (!parsed.success) { setError(t.invalid); return; }
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/reset-password?lang=${lang}` });
      if (resetError) setError(t.error); else setNotice(t.resetSent);
    } catch { setError(t.error); } finally { setBusy(false); }
  }

  return <section className="clergy-account">
    <h2>{t.signin}</h2><p className="clergy-muted">{t.loginPrompt}</p>
    <form onSubmit={authenticate} className="clergy-form">
      <label>{t.email}<input type="email" autoComplete="email" maxLength={254} required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>{t.password}<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <div className="clergy-actions"><Button type="submit" disabled={busy}>{busy ? t.loading : t[mode]}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setNotice(""); setError(""); }}>{mode === "signin" ? t.signup : t.signin}</Button><Button type="button" variant="link" disabled={busy} onClick={reset}>{t.reset}</Button></div>
    </form>
    {notice && <p role="status">{notice}</p>}{error && <p role="alert" className="clergy-error">{error}</p>}
  </section>;
}