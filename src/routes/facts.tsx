import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang, type Lang } from "@/context/LanguageContext";
import { LegalDisclaimerFooter } from "@/components/LegalDisclaimerFooter";
import tpsPdf from "@/assets/reports/tps.pdf.asset.json";
import icePdf from "@/assets/reports/ice.pdf.asset.json";
import workPdf from "@/assets/reports/work.pdf.asset.json";

export const Route = createFileRoute("/facts")({
  head: () => ({
    meta: [
      { title: "Latest Facts: TPS, ICE and Work Permits | DetencionDefensa.com" },
      { name: "description", content: "Plain-language updates on TPS terminations, ICE funding and work-permit changes in 2026, with the original reports. English, Español, Kreyòl." },
      { property: "og:title", content: "Latest Facts: TPS, ICE and Work Permits" },
      { property: "og:description", content: "What changed in 2026 and what it means for your family. Read the original reports." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://detenciondefensa.com/facts" }],
  }),
  component: FactsPage,
});

type Card = { h: string; source: string; pts: string[]; url: string };
const C: Record<Lang, { title: string; lede: string; read: string; cta: string; note: string; cards: Card[] }> = {
  en: {
    title: "What changed in 2026",
    lede: "Short facts from three public reports. Tap a report to read the full PDF.",
    read: "Read the full report (PDF)",
    cta: "Check my situation — free",
    note: "These are public reports by other groups. They are general information, not legal advice for your case.",
    cards: [
      { h: "TPS is ending for most people", source: "American Immigration Council, Sept. 30, 2026", url: tpsPdf.url, pts: [
        "About 1.3 million people had TPS in March 2025.",
        "TPS was ended or set to end for over 1 million: about 330,000 Haitians, 600,000 Venezuelans and 50,000 Hondurans.",
        "By late August 2026, only four countries still had TPS.",
        "On June 25, 2026 (Mullin v. Doe), the Supreme Court said courts mostly cannot hear lawsuits against TPS endings." ] },
      { h: "ICE has $91 billion left to spend", source: "American Immigration Council, Nov. 2026", url: icePdf.url, pts: [
        "ICE gets over $28 billion a year from 2025 to 2029.",
        "As of Oct. 2026, ICE still has $91 billion to spend through 2029.",
        "Most of what it spent went to detention centers (61%).",
        "ICE hired about 12,000 new officers and bought more detention centers." ] },
      { h: "Work permits are harder to keep", source: "American Immigration Council, Oct. 2026", url: workPdf.url, pts: [
        "Losing TPS also means losing the work permit.",
        "Since Oct. 14, 2026, work permits are no longer extended automatically while a renewal waits.",
        "Work permits now last a shorter time and can be denied or ended more easily.",
        "In South Florida, where about half of Haitian TPS holders live, businesses are losing workers and customers." ] },
    ],
  },
  es: {
    title: "Qué cambió en 2026",
    lede: "Datos cortos de tres informes públicos. Toque un informe para leer el PDF completo (en inglés).",
    read: "Leer el informe completo (PDF)",
    cta: "Revisar mi situación — gratis",
    note: "Estos son informes públicos de otros grupos. Son información general, no consejo legal para su caso.",
    cards: [
      { h: "El TPS se está acabando para la mayoría", source: "American Immigration Council, 30 sept. 2026", url: tpsPdf.url, pts: [
        "Unas 1.3 millones de personas tenían TPS en marzo de 2025.",
        "Se terminó o se va a terminar el TPS de más de 1 millón: unos 330,000 haitianos, 600,000 venezolanos y 50,000 hondureños.",
        "A fines de agosto de 2026, solo cuatro países tenían TPS.",
        "El 25 de junio de 2026 (Mullin v. Doe), la Corte Suprema dijo que los tribunales casi no pueden ver demandas contra el fin del TPS." ] },
      { h: "ICE tiene $91 mil millones por gastar", source: "American Immigration Council, nov. 2026", url: icePdf.url, pts: [
        "ICE recibe más de $28 mil millones al año de 2025 a 2029.",
        "En octubre de 2026, a ICE le quedan $91 mil millones hasta 2029.",
        "La mayor parte de lo gastado fue a centros de detención (61%).",
        "ICE contrató unos 12,000 agentes nuevos y compró más centros de detención." ] },
      { h: "Es más difícil mantener el permiso de trabajo", source: "American Immigration Council, oct. 2026", url: workPdf.url, pts: [
        "Perder el TPS también es perder el permiso de trabajo.",
        "Desde el 14 de oct. de 2026, el permiso ya no se extiende solo mientras espera la renovación.",
        "Los permisos ahora duran menos y se pueden negar o quitar más fácil.",
        "En el sur de Florida, donde vive casi la mitad de los haitianos con TPS, los negocios pierden trabajadores y clientes." ] },
    ],
  },
  ht: {
    title: "Sa ki chanje an 2026",
    lede: "Ti enfòmasyon kout ki soti nan twa rapò piblik. Peze yon rapò pou li tout PDF la (an angle).",
    read: "Li tout rapò a (PDF)",
    cta: "Tcheke sitiyasyon m — gratis",
    note: "Sa yo se rapò piblik lòt gwoup ekri. Se enfòmasyon jeneral, se pa konsèy legal pou ka ou.",
    cards: [
      { h: "TPS ap fini pou pifò moun", source: "American Immigration Council, 30 sept. 2026", url: tpsPdf.url, pts: [
        "Anviwon 1.3 milyon moun te gen TPS an mas 2025.",
        "Yo fini oswa y ap fini TPS plis pase 1 milyon moun: anviwon 330,000 Ayisyen, 600,000 Venezyelyen ak 50,000 Ondiryen.",
        "Nan fen out 2026, se kat peyi sèlman ki te toujou gen TPS.",
        "25 jen 2026 (Mullin v. Doe), Lakou Siprèm di tribinal yo prèske pa ka tande pwosè kont fen TPS." ] },
      { h: "ICE gen $91 milya pou l depanse", source: "American Immigration Council, nov. 2026", url: icePdf.url, pts: [
        "ICE resevwa plis pase $28 milya chak ane soti 2025 rive 2029.",
        "An oktòb 2026, ICE toujou gen $91 milya pou rive 2029.",
        "Pi fò lajan li depanse ale nan sant detansyon (61%).",
        "ICE anboche anviwon 12,000 nouvo ofisye e li achte plis sant detansyon." ] },
      { h: "Li pi difisil pou kenbe pèmi travay", source: "American Immigration Council, okt. 2026", url: workPdf.url, pts: [
        "Lè w pèdi TPS, ou pèdi pèmi travay la tou.",
        "Depi 14 okt. 2026, pèmi travay pa pwolonje otomatikman ankò pandan w ap tann renouvèlman an.",
        "Pèmi travay yo dire mwens kounye a, e yo ka refize oswa anile yo pi fasil.",
        "Nan Sid Florid, kote prèske mwatye Ayisyen ki gen TPS rete, biznis yo ap pèdi travayè ak kliyan." ] },
    ],
  },
};

const LANGS: Lang[] = ["en", "es", "ht"];

function FactsPage() {
  const { lang, setLang } = useLang();
  const t = C[lang];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-sm font-medium text-primary">DetencionDefensa.com</Link>
          <div className="flex gap-1 text-xs">
            {LANGS.map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`px-3 py-1.5 rounded-full border ${lang === l ? "bg-primary text-primary-foreground border-primary" : "border-border"}`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="font-serif text-4xl sm:text-5xl">{t.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{t.lede}</p>
        <div className="mt-10 grid gap-6">
          {t.cards.map((c) => (
            <section key={c.h} className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-serif text-2xl">{c.h}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{c.source}</p>
              <ul className="mt-4 list-disc pl-5 space-y-2">{c.pts.map((p) => <li key={p}>{p}</li>)}</ul>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block font-medium text-primary underline">{t.read} ↗</a>
            </section>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">{t.note}</p>
        <a href={`/?lang=${lang}#assessment`} className="mt-6 inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium">{t.cta}</a>
      </main>
      <LegalDisclaimerFooter />
    </div>
  );
}
