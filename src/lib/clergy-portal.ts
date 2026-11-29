import { z } from "zod";

export const clergyLanguage = z.enum(["en", "es", "ht"]);
export const deliverySchema = z.object({
  parish_name: z.string().trim().min(1).max(160),
  city: z.string().trim().max(120),
  language: clergyLanguage,
  status: z.enum(["planned", "sent", "received"]),
  received_on: z.string().nullable(),
}).superRefine((value, ctx) => {
  if (value.status !== "received") {
    if (value.received_on !== null) ctx.addIssue({ code: "custom", path: ["received_on"], message: "Only received deliveries have a received date." });
    return;
  }
  const date = value.received_on;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    ctx.addIssue({ code: "custom", path: ["received_on"], message: "Choose a valid received date." });
  }
});
export const saveDeliverySchema = z.object({ id: z.string().uuid().optional(), record: deliverySchema });
export const clergyQuestionSchema = z.object({ language: clergyLanguage, question: z.string().trim().min(5).max(2000) });
export const clergyReplySchema = z.object({ id: z.string().uuid(), reply: z.string().trim().min(1).max(4000) });
export const clergyIdSchema = z.object({ id: z.string().uuid() });
export const clergyProfileSchema = z.object({ clergy_name: z.string().trim().min(1).max(120), parish_affiliation: z.string().trim().min(1).max(160) });
export const clergyAuthSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(8).max(128) });

export function bookletUrl(lang: "en" | "es" | "ht", format: "reading" | "print") {
  return `/downloads/clergy/clergy-briefing-${lang}-${format}-v4.pdf`;
}

export type ParishDelivery = z.infer<typeof deliverySchema> & { id: string; user_id: string; created_at: string };
export type ClergyQuestion = { id: string; user_id: string; language: string; question: string; reply: string; replied_at: string | null; created_at: string };

export const clergyCopy = {
  en: {
    profile: "Your clergy profile", clergyName: "Priest or clergy name", affiliation: "Parish affiliation", saveProfile: "Save profile",
    title: "Clergy & community portal", intro: "Help our brothers and sisters stand and find their way.",
    downloads: "The clergy briefing", edition: "Latest edition · Cornell finding included", reading: "Reading PDF", print: "11 × 17 print PDF", pages: "8 pages", printPages: "4 print sides", review: "For review: attorney, native-speaker and diocesan review remain pending.",
    tracker: "Parish deliveries", questions: "Questions & replies", signin: "Sign in", signup: "Create account", signout: "Sign out", email: "Email", password: "Password", loginPrompt: "Sign in to save your parish deliveries and questions.", confirm: "Check your email to confirm your account. Then return here to sign in.", badLogin: "We could not sign you in. Check your email and password, or reset your password.", reset: "Reset password", resetSent: "If an account exists, a password-reset link has been sent.",
    parish: "Parish or congregation", city: "City", language: "Booklet language", status: "Delivery status", received: "Received on", planned: "Planned", sent: "Sent", receivedStatus: "Received", save: "Save delivery", update: "Update delivery", cancel: "Cancel", edit: "Edit delivery", remove: "Delete delivery", deleteConfirm: "Delete this delivery record?", empty: "No deliveries recorded yet.", search: "Search parishes", allStatus: "All statuses", mine: "My records", staff: "Staff overview", total: "Parishes", receivedTotal: "Received", pending: "Awaiting receipt", question: "Your question", send: "Submit question", questionNote: "Please do not include names or immigration details of congregation members.", noQuestions: "No questions submitted yet.", waiting: "Awaiting a reply", reply: "Staff reply", sendReply: "Save reply", error: "We could not save or load this information. Please try again.", invalid: "Check the required fields and received date.", saved: "Saved.", loading: "Loading…", home: "Home", principals: "Our principals", legal: "Legal notices", illustration: "Illustrative artwork", privateNote: "Your delivery records and questions are visible only to you and authorized staff.",
  },
  es: {
    profile: "Su perfil del clero", clergyName: "Nombre del sacerdote o líder religioso", affiliation: "Parroquia a la que pertenece", saveProfile: "Guardar perfil",
    title: "Portal del clero y la comunidad", intro: "Ayudemos a nuestros hermanos a levantarse y encontrar su camino.",
    downloads: "El folleto para el clero", edition: "Última edición · Incluye el estudio de Cornell", reading: "PDF para leer", print: "PDF para imprimir 11 × 17", pages: "8 páginas", printPages: "4 caras de impresión", review: "Para revisión: faltan las revisiones del abogado, de hablantes nativos y de la diócesis.",
    tracker: "Entregas a parroquias", questions: "Preguntas y respuestas", signin: "Entrar", signup: "Crear cuenta", signout: "Salir", email: "Correo electrónico", password: "Contraseña", loginPrompt: "Entre para guardar sus entregas a parroquias y sus preguntas.", confirm: "Revise su correo para confirmar su cuenta. Luego vuelva aquí para entrar.", badLogin: "No pudimos iniciar su sesión. Revise su correo y contraseña, o restablezca su contraseña.", reset: "Restablecer contraseña", resetSent: "Si existe una cuenta, enviamos un enlace para restablecer la contraseña.",
    parish: "Parroquia o congregación", city: "Ciudad", language: "Idioma del folleto", status: "Estado de entrega", received: "Fecha de recepción", planned: "Planeada", sent: "Enviada", receivedStatus: "Recibida", save: "Guardar entrega", update: "Actualizar entrega", cancel: "Cancelar", edit: "Editar entrega", remove: "Eliminar entrega", deleteConfirm: "¿Eliminar este registro de entrega?", empty: "Aún no hay entregas registradas.", search: "Buscar parroquias", allStatus: "Todos los estados", mine: "Mis registros", staff: "Vista del personal", total: "Parroquias", receivedTotal: "Recibidas", pending: "Sin confirmar recepción", question: "Su pregunta", send: "Enviar pregunta", questionNote: "No incluya nombres ni detalles migratorios de los miembros de su congregación.", noQuestions: "Aún no hay preguntas.", waiting: "Esperando respuesta", reply: "Respuesta del personal", sendReply: "Guardar respuesta", error: "No pudimos guardar o cargar esta información. Intente de nuevo.", invalid: "Revise los campos obligatorios y la fecha de recepción.", saved: "Guardado.", loading: "Cargando…", home: "Inicio", principals: "Nuestros responsables", legal: "Avisos legales", illustration: "Ilustración", privateNote: "Solo usted y el personal autorizado pueden ver sus registros de entrega y preguntas.",
  },
  ht: {
    profile: "Pwofil klèje ou", clergyName: "Non prèt oswa lidè relijye a", affiliation: "Pawas ou fè pati a", saveProfile: "Sove pwofil",
    title: "Pòtal klèje ak kominote a", intro: "Ede frè ak sè nou yo leve epi jwenn chemen yo.",
    downloads: "Ti liv pou klèje a", edition: "Dènye edisyon · Gen etid Cornell la", reading: "PDF pou li", print: "PDF pou enprime 11 × 17", pages: "8 paj", printPages: "4 fas pou enprime", review: "Pou revizyon: avoka, moun ki pale lang yo ak dyosèz la poko fin revize l.",
    tracker: "Liv yo bay pawas yo", questions: "Kesyon ak repons", signin: "Konekte", signup: "Kreye kont", signout: "Dekonekte", email: "Imèl", password: "Modpas", loginPrompt: "Konekte pou sove liv ou bay pawas yo ak kesyon ou yo.", confirm: "Tcheke imèl ou pou konfime kont ou. Apre sa, tounen isit la pou konekte.", badLogin: "Nou pa t kapab konekte ou. Tcheke imèl ak modpas ou, oswa chanje modpas ou.", reset: "Chanje modpas", resetSent: "Si kont la egziste, nou voye yon lyen pou chanje modpas la.",
    parish: "Pawas oswa kongregasyon", city: "Vil", language: "Lang ti liv la", status: "Eta liv la", received: "Dat yo resevwa l", planned: "Planifye", sent: "Voye", receivedStatus: "Resevwa", save: "Sove liv yo bay la", update: "Mete dosye a ajou", cancel: "Anile", edit: "Modifye dosye a", remove: "Efase dosye a", deleteConfirm: "Efase dosye sa a?", empty: "Pa gen liv anrejistre ankò.", search: "Chèche pawas", allStatus: "Tout eta yo", mine: "Dosye mwen yo", staff: "Apèsi pou anplwaye yo", total: "Pawas", receivedTotal: "Resevwa", pending: "Ap tann konfimasyon", question: "Kesyon ou", send: "Voye kesyon", questionNote: "Pa mete non oswa detay sou imigrasyon manm kongregasyon yo.", noQuestions: "Pa gen kesyon ankò.", waiting: "Ap tann yon repons", reply: "Repons anplwaye a", sendReply: "Sove repons", error: "Nou pa t kapab sove oswa chaje enfòmasyon sa yo. Eseye ankò.", invalid: "Tcheke chan obligatwa yo ak dat resepsyon an.", saved: "Sove.", loading: "Ap chaje…", home: "Akèy", principals: "Responsab nou yo", legal: "Avi legal", illustration: "Ilistrasyon", privateNote: "Se sèlman ou menm ak anplwaye otorize yo ki ka wè dosye liv ou bay yo ak kesyon ou yo.",
  },
};