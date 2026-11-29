import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang, type Lang } from "@/context/LanguageContext";
import { LegalDisclaimerFooter } from "@/components/LegalDisclaimerFooter";
import { FIRM, COMPANY } from "@/lib/firm-info";

export const Route = createFileRoute("/principals")({
  head: () => ({
    meta: [
      { title: "Our Principals and Oversight | DetencionDefensa.com" },
      { name: "description", content: "Who runs DetencionDefensa.com, who provides legal services, and how churches can check each person's public license. English, Español, Kreyòl." },
      { property: "og:title", content: "Our Principals and Oversight" },
      { property: "og:description", content: "The people behind the program and the public records you can check." },
    ],
    links: [{ rel: "canonical", href: "https://detenciondefensa.com/principals" }],
  }),
  component: PrincipalsPage,
});

const LANGS: Lang[] = ["en", "es", "ht"];
const BAR = FIRM.barProfileUrl;
const DBPR = "https://www.myfloridalicense.com/wl11.asp";
const DOH = "https://mqa-internet.doh.state.fl.us/MQASearchServices/HealthCareProviders";

type P = { name: string; role: string; pts: string[]; link?: string };
type T = { title: string; lede: string; check: string; people: P[]; ovH: string; ov: string[]; nextH: string; next: string[]; note: string; cta: string };

const C: Record<Lang, T> = {
  en: {
    title: "Who we are, and why you can check us",
    lede: "Churches asked us who is behind this program. Here are the people. Each license links to a public record, so you can check it yourself.",
    check: "Check the public record",
    people: [
      { name: FIRM.attorney, role: `Attorney — ${FIRM.legalName}`, link: BAR, pts: [`${FIRM.flBarNumber}, admitted ${FIRM.admittedDate}.`, `${FIRM.lawSchool}.`, `${FIRM.firmPosition}, ${FIRM.address}.`, "Provides all legal services. The website and staff do not give legal advice."] },
      { name: "Joe Mondelli", role: "Realtor — Board", link: DBPR, pts: ["Licensed Florida real estate professional.", "Look up his license on the Florida DBPR search."] },
      { name: "Dr. Burdaby Vasquez", role: "Physician — Director", link: DOH, pts: ["Licensed Florida physician.", "Look up his license on the Florida Department of Health search."] },
      { name: "Pastor Joshe Santiago", role: "Pastor — Board, pastoral oversight", pts: ["Gives pastoral oversight for the program.", "Leads church outreach and marketing."] },
      { name: "Nestor Bitelman", role: "Acupuncturist and herbologist — Advisor", pts: ["Upstairs Downstairs Clinic, Israel."] },
    ],
    ovH: "Oversight committee",
    ov: ["Three members: a pastor, a doctor and a lawyer.", "The pastor can veto any decision.", "We are working on adding a Catholic priest.", "We get free business mentoring from SCORE."],
    nextH: "How the companies are set up",
    next: [`${COMPANY.legalName} is a ${COMPANY.state}. It is a technology company, not a law firm.`, `${FIRM.legalName} (${FIRM.city}) provides all legal services and controls them alone.`, "Company money and law-firm money are kept separate.", "You may choose any lawyer or provider you want."],
    note: "Photos and descriptions are for information only. This page is not a promise of any result.",
    cta: "Read the latest facts",
  },
  es: {
    title: "Quiénes somos y cómo puede verificarnos",
    lede: "Las iglesias nos preguntaron quién está detrás de este programa. Aquí están las personas. Cada licencia lleva a un registro público para que usted lo revise.",
    check: "Ver el registro público",
    people: [
      { name: FIRM.attorney, role: `Abogado — ${FIRM.legalName}`, link: BAR, pts: [`${FIRM.flBarNumber}, admitido el 20 de septiembre de 2023.`, "Ave Maria School of Law, 2023.", `Socio gerente, ${FIRM.address}.`, "Da todos los servicios legales. El sitio web y el personal no dan consejo legal."] },
      { name: "Joe Mondelli", role: "Agente de bienes raíces — Junta", link: DBPR, pts: ["Profesional de bienes raíces con licencia en Florida.", "Busque su licencia en el sitio del DBPR de Florida."] },
      { name: "Dr. Burdaby Vasquez", role: "Médico — Director", link: DOH, pts: ["Médico con licencia en Florida.", "Busque su licencia en el sitio del Departamento de Salud de Florida."] },
      { name: "Pastor Joshe Santiago", role: "Pastor — Junta, supervisión pastoral", pts: ["Da supervisión pastoral al programa.", "Dirige el trabajo con iglesias y el mercadeo."] },
      { name: "Nestor Bitelman", role: "Acupunturista y herbólogo — Asesor", pts: ["Upstairs Downstairs Clinic, Israel."] },
    ],
    ovH: "Comité de supervisión",
    ov: ["Tres miembros: un pastor, un médico y un abogado.", "El pastor puede vetar cualquier decisión.", "Estamos trabajando para sumar a un sacerdote católico.", "Recibimos mentoría gratis de SCORE para el negocio."],
    nextH: "Cómo están organizadas las empresas",
    next: [`${COMPANY.legalName} es una corporación de Delaware. Es una empresa de tecnología, no un bufete de abogados.`, `${FIRM.legalName} (${FIRM.city}) da todos los servicios legales y los controla sola.`, "El dinero de la empresa y el del bufete se mantienen separados.", "Usted puede elegir cualquier abogado o proveedor."],
    note: "Las fotos y descripciones son solo informativas. Esta página no promete ningún resultado.",
    cta: "Leer los datos más recientes",
  },
  ht: {
    title: "Kiyès nou ye, ak kijan ou ka tcheke nou",
    lede: "Legliz yo mande nou kiyès ki dèyè pwogram sa a. Men moun yo. Chak lisans gen yon lyen pou yon dosye piblik, konsa ou ka tcheke l ou menm.",
    check: "Gade dosye piblik la",
    people: [
      { name: FIRM.attorney, role: `Avoka — ${FIRM.legalName}`, link: BAR, pts: [`${FIRM.flBarNumber}, admèt 20 septanm 2023.`, "Ave Maria School of Law, 2023.", `Asosye jeran, ${FIRM.address}.`, "Li bay tout sèvis legal yo. Sit entènèt la ak anplwaye yo pa bay konsèy legal."] },
      { name: "Joe Mondelli", role: "Ajan imobilye — Konsèy", link: DBPR, pts: ["Pwofesyonèl imobilye ki gen lisans an Florid.", "Chèche lisans li sou sit DBPR Florid la."] },
      { name: "Dr. Burdaby Vasquez", role: "Doktè — Direktè", link: DOH, pts: ["Doktè ki gen lisans an Florid.", "Chèche lisans li sou sit Depatman Sante Florid la."] },
      { name: "Pastè Joshe Santiago", role: "Pastè — Konsèy, sipèvizyon pastoral", pts: ["Li bay sipèvizyon pastoral pou pwogram nan.", "Li dirije travay ak legliz yo ak maketing."] },
      { name: "Nestor Bitelman", role: "Akiponktè ak èbològ — Konseye", pts: ["Upstairs Downstairs Clinic, Izrayèl."] },
    ],
    ovH: "Komite sipèvizyon",
    ov: ["Twa manm: yon pastè, yon doktè ak yon avoka.", "Pastè a ka bloke nenpòt desizyon.", "N ap travay pou ajoute yon prèt katolik.", "Nou resevwa konsèy gratis nan men SCORE pou biznis la."],
    nextH: "Kijan konpayi yo òganize",
    next: [`${COMPANY.legalName} se yon korporasyon Delaware. Se yon konpayi teknoloji, se pa yon biwo avoka.`, `${FIRM.legalName} (${FIRM.city}) bay tout sèvis legal yo epi li sèl ki kontwole yo.`, "Lajan konpayi a ak lajan biwo avoka a rete separe.", "Ou ka chwazi nenpòt avoka oswa founisè ou vle."],
    note: "Foto ak deskripsyon yo se pou enfòmasyon sèlman. Paj sa a pa pwomèt okenn rezilta.",
    cta: "Li dènye enfòmasyon yo",
  },
};

function PrincipalsPage() {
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
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {t.people.map((p) => (
            <section key={p.name} className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-serif text-2xl">{p.name}</h2>
              <p className="mt-1 text-sm font-medium text-primary">{p.role}</p>
              <ul className="mt-4 list-disc pl-5 space-y-2">{p.pts.map((x) => <li key={x}>{x}</li>)}</ul>
              {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-medium text-primary underline">{t.check} ↗</a>}
            </section>
          ))}
        </div>
        {[{ h: t.ovH, l: t.ov }, { h: t.nextH, l: t.next }].map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="font-serif text-3xl">{s.h}</h2>
            <ul className="mt-4 list-disc pl-5 space-y-2">{s.l.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        ))}
        <p className="mt-8 text-sm text-muted-foreground">{t.note}</p>
        <Link to="/facts" className="mt-6 inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium">{t.cta}</Link>
      </main>
      <LegalDisclaimerFooter />
    </div>
  );
}
