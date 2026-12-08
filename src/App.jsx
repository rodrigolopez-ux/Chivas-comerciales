import { useState, useEffect, useMemo, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── CONEXIÓN A SUPABASE ──────────────────────────────────────────────────
const SUPABASE_URL = "https://dtrpmwwegrukmpmknfad.supabase.co";
const SUPABASE_KEY = "sb_publishable_YNPhRDWgVKqsWooVzQiuJg_UcQgDud9";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const STORAGE_BUCKET = "materiales";
const STORAGE_MAX_BYTES = 750 * 1024 * 1024;    // 750 MB umbral de auto-limpieza
const STORAGE_TARGET_BYTES = 500 * 1024 * 1024; // Purga hasta 500 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
const ALLOWED_EXTS = [".jpg", ".jpeg", ".png", ".pdf"];
// ──────────────────────────────────────────────────────────────────────────

// ─── CONTRASEÑAS DE ACCESO POR ROL ────────────────────────────────────────
const PASSWORD_ADMIN = "C0m3rC1alChiIIvas.2026"; // Admin Branded Content (Rodrigo, Rick, Christian)
const PASSWORD_CM    = "ChivasCM.2026";          // CMs (Solo lectura de brief/recursos, cambio de estatus y carga de testigos)
const PASSWORD_MKT   = "ChivasMKT.2026";         // Solicitantes (MKT, Patrocinios, Experiencias, Licencias, RP)
// ──────────────────────────────────────────────────────────────────────────

const CUENTAS = [
  "Chivas",
  "Chivas Femenil",
  "Tapatío",
  "CHIVASTV",
  "Estadio AKRON",
  "Chivas en Inglés",
  "Rebaño Chivas",
  "Chivas Esports"
];

const CANALES = [
  "X (Twitter)",
  "Instagram Feed",
  "IG Stories",
  "Facebook",
  "TikTok",
  "WhatsApp Institucional",
  "YouTube Institucional",
  "Twitch",
  "Discord"
];

const CANALES_POR_CUENTA = {
  "Chivas":           ["X (Twitter)", "Instagram Feed", "IG Stories", "Facebook", "TikTok", "WhatsApp Institucional", "YouTube Institucional"],
  "Chivas Femenil":   ["X (Twitter)", "Instagram Feed", "IG Stories", "Facebook", "TikTok", "WhatsApp Institucional", "YouTube Institucional"],
  "Tapatío":          ["X (Twitter)", "Instagram Feed", "IG Stories", "Facebook", "YouTube Institucional"],
  "CHIVASTV":         ["X (Twitter)", "Instagram Feed", "IG Stories", "Facebook", "TikTok", "WhatsApp Institucional", "YouTube Institucional"],
  "Estadio AKRON":    ["X (Twitter)", "Instagram Feed", "IG Stories", "Facebook", "TikTok", "WhatsApp Institucional"],
  "Chivas en Inglés": ["X (Twitter)"],
  "Rebaño Chivas":    ["Facebook"],
  "Chivas Esports":   ["X (Twitter)", "Instagram Feed", "IG Stories", "TikTok", "Twitch", "Discord", "YouTube Institucional"],
};

const DEFAULT_CUOTAS_SEMAFORO = {
  "Chivas": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 4, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 1, "TikTok": 0, "WhatsApp Institucional": 0, "YouTube Institucional": 1 },
    partido:  { "X (Twitter)": 0, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 0, "TikTok": 0, "WhatsApp Institucional": 1, "YouTube Institucional": 0 },
  },
  "Chivas Femenil": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 5, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "TikTok": 0, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
    partido:  { "X (Twitter)": 0, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 0, "TikTok": 0, "WhatsApp Institucional": 1, "YouTube Institucional": 0 },
  },
  "Tapatío": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "YouTube Institucional": 1 },
    partido:  { "X (Twitter)": 0, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 0, "YouTube Institucional": 0 },
  },
  "CHIVASTV": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 4, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 3 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 2 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "TikTok": 1, "WhatsApp Institucional": 0, "YouTube Institucional": 2 },
    partido:  { "X (Twitter)": 1, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 1, "TikTok": 0, "WhatsApp Institucional": 0, "YouTube Institucional": 1 },
  },
  "Estadio AKRON": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 2, "IG Stories": 4, "Facebook": 2, "TikTok": 2, "WhatsApp Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 1, "TikTok": 1, "WhatsApp Institucional": 0 },
    partido:  { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 1, "TikTok": 1, "WhatsApp Institucional": 1 },
  },
  "Chivas en Inglés": {
    verde:    { "X (Twitter)": 3 },
    amarillo: { "X (Twitter)": 2 },
    rojo:     { "X (Twitter)": 1 },
    partido:  { "X (Twitter)": 1 },
  },
  "Rebaño Chivas": {
    verde:    { "Facebook": 2 },
    amarillo: { "Facebook": 2 },
    rojo:     { "Facebook": 2 },
    partido:  { "Facebook": 1 },
  },
  "Chivas Esports": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 4, "TikTok": 2, "Twitch": 2, "Discord": 3, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 1, "TikTok": 2, "Twitch": 1, "Discord": 2, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 2, "TikTok": 1, "Twitch": 1, "Discord": 2, "YouTube Institucional": 1 },
    partido:  { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "TikTok": 1, "Twitch": 1, "Discord": 2, "YouTube Institucional": 1 },
  }
};

const SEMAFORO_META = {
  verde:    { label: "🟢 Triunfo / Positivo", short: "🟢 Verde", bg: "#DCFCE7", border: "#86EFAC", text: "#166534" },
  amarillo: { label: "🟡 Empate / Neutral",  short: "🟡 Amarillo", bg: "#FEF9C3", border: "#FDE047", text: "#854D0E" },
  rojo:     { label: "🔴 Derrota / Crisis",   short: "🔴 Rojo", bg: "#FEE2E2", border: "#FCA5A5", text: "#991B1B" },
};

const AREAS_SOLICITANTES = [
  "Marketing",
  "Patrocinios",
  "Experiencias",
  "Innovación",
  "Licencias",
  "Relaciones Públicas",
  "Branded Content / Interno"
];

const CMS = ["Rodrigo (Yo)", "Romo", "Axel", "Alondra", "Santiago", "Damián"];
const CM_TELEGRAM = {
  "Rodrigo (Yo)": "@ElRodri11",
  "Romo":         "@Romochivas",
  "Axel":         "@axelchivas",
  "Alondra":      "@alolealchivas",
  "Santiago":     "@santiagolandero",
  "Damián":       "@damchivas",
};

const TIPOS = ["Post estático", "Story", "Reel", "Video", "Hilo en X", "Carrusel", "Live / Stream", "Post + Story", "Difusión / Comunicado"];
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const ESTATUS = [
  "📥 Por revisar en junta",
  "⏳ Pendiente",
  "🔄 En proceso",
  "✅ Publicado",
  "❌ Sin material",
  "⏸️ Reprogramado / Rechazado"
];
const ESTATUS_PROD = ["⏳ Por grabar/producir", "🎬 En producción", "🔍 En revisión/autorización", "✅ Autorizado", "❌ Rechazado"];
const PROD_TIPOS = ["Video", "Foto", "Foto + Video", "Gráfico / Motion"];
const PROD_FORMATOS = ["Vertical (9:16)", "Horizontal (16:9)", "Cuadrado / Feed (4:5)", "Multi-formato"];

const COLORES_CUENTA = {
  "Chivas":          { bg: "#FFFFFF", accent: "#CE1126", light: "#FFF5F5" },
  "CHIVASTV":        { bg: "#FFFFFF", accent: "#B91C1C", light: "#FEF2F2" },
  "Estadio AKRON":   { bg: "#FFFFFF", accent: "#002B5C", light: "#F0F6FF" },
  "Chivas Femenil":  { bg: "#FFFFFF", accent: "#BE185D", light: "#FDF2F8" },
  "Tapatío":         { bg: "#FFFFFF", accent: "#1D4ED8", light: "#EFF6FF" },
  "Chivas en Inglés":{ bg: "#FFFFFF", accent: "#047857", light: "#ECFDF5" },
  "Rebaño Chivas":   { bg: "#FFFFFF", accent: "#B45309", light: "#FFFBEB" },
  "Chivas Esports":  { bg: "#FFFFFF", accent: "#1E3A8A", light: "#EEF2FF" },
};

const RECURRENCIAS = ["Una vez", "Semanal", "Diario", "Personalizado"];
const DIAS_CORTO = { "Lunes": "L", "Martes": "Ma", "Miércoles": "Mi", "Jueves": "J", "Viernes": "V", "Sábado": "S", "Domingo": "D" };

// ─── HELPERS DE SEMANAS (LUNES A DOMINGO) ─────────────────────────────────
function toISODateLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMondayISO(baseDate = new Date()) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return toISODateLocal(d);
}

function addDaysISO(isoStr, days) {
  const d = new Date(isoStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return toISODateLocal(d);
}

function formatWeekRange(mondayISO) {
  const mon = new Date(mondayISO + "T12:00:00");
  const sun = new Date(addDaysISO(mondayISO, 6) + "T12:00:00");
  const fmtDay = (d) => d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
  return `${fmtDay(mon)} – ${fmtDay(sun)} ${sun.getFullYear()}`;
}

function formatDayColumnDate(mondayISO, dayIndex) {
  if (!mondayISO || mondayISO === "ALL") return "";
  const d = new Date(addDaysISO(mondayISO, dayIndex) + "T12:00:00");
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

function getWeekOptions() {
  const currentMon = getMondayISO(new Date());
  const list = [];
  for (let offset = -4; offset <= 8; offset++) {
    const mon = addDaysISO(currentMon, offset * 7);
    let tag = "";
    if (offset === 0) tag = " (Semana actual)";
    else if (offset === 1) tag = " (Próxima semana)";
    else if (offset === -1) tag = " (Semana pasada)";
    list.push({
      mondayISO: mon,
      label: `Semana ${formatWeekRange(mon)}${tag}`,
    });
  }
  return list;
}

function inferWeekFromDateStr(isoDate) {
  if (!isoDate) return null;
  try {
    return getMondayISO(new Date(isoDate.slice(0, 10) + "T12:00:00"));
  } catch {
    return null;
  }
}

function eventAppliesToAccount(ev, cuenta) {
  if (ev.tipoEvento !== "Partido") return false;
  if (ev.equipo === cuenta) return true;
  if (cuenta === "Estadio AKRON" && (ev.sede || "").toUpperCase().includes("AKRON")) return true;
  return false;
}

function recurrenciaLabel(c) {
  if (!c.recurrencia || c.recurrencia === "Una vez") return null;
  if (c.recurrencia === "Diario") return "🔁 Diario";
  if (c.recurrencia === "Semanal") return `🔁 Cada ${c.dia}`;
  if (c.recurrencia === "Personalizado" && c.diasPersonalizados?.length)
    return `🔁 ${c.diasPersonalizados.map(d => DIAS_CORTO[d] || d).join(" · ")}`;
  return null;
}

const emptyForm = {
  titulo: "",
  semanaInicio: getMondayISO(new Date()),
  areaSolicitante: "Marketing",
  esExtemporaneo: false,
  cuentas: [],
  canales: [],
  dia: "",
  hora: "",
  tipo: "",
  patrocinador: "",
  cms: [],
  link: "",
  archivos: [], // [{ id, name, path, url, size, type, uploadedAt }]
  testigos: [],
  briefObjetivo: "",
  briefCopy: "",
  briefCtaTags: "",
  notas: "",
  estatus: "⏳ Pendiente",
  recurrencia: "Una vez",
  diasPersonalizados: [],
  fechasEspecificas: [],
  requiereProduccion: false,
  prodTipo: "Video",
  prodFormato: "Vertical (9:16)",
  prodDuracion: "",
  prodTalentoLocacion: "",
  cmProduccion: "",
  fechaEntregaProduccion: "",
  clienteAutoriza: "",
  fechaPublicacion: "",
  estatusProduccion: "⏳ Por grabar/producir",
  notasProduccion: "",
};

function fromDB(row) {
  let prodParsed = {
    prodTipo: "Video",
    prodFormato: "Vertical (9:16)",
    prodDuracion: "",
    prodTalentoLocacion: "",
    notasProduccion: "",
    semanaInicio: "",
    testigos: [],
    archivos: [],
    briefObjetivo: "",
    briefCopy: "",
    briefCtaTags: "",
  };

  const raw = row.notas_produccion || "";
  if (raw.startsWith("__PROD_JSON__:")) {
    try {
      const parsed = JSON.parse(raw.replace("__PROD_JSON__:", ""));
      prodParsed = {
        prodTipo: parsed.prodTipo || "Video",
        prodFormato: parsed.prodFormato || "Vertical (9:16)",
        prodDuracion: parsed.prodDuracion || "",
        prodTalentoLocacion: parsed.prodTalentoLocacion || "",
        notasProduccion: parsed.notasProduccion || "",
        semanaInicio: parsed.semanaInicio || "",
        testigos: Array.isArray(parsed.testigos) ? parsed.testigos : [],
        archivos: Array.isArray(parsed.archivos) ? parsed.archivos : [],
        briefObjetivo: parsed.briefObjetivo || "",
        briefCopy: parsed.briefCopy || "",
        briefCtaTags: parsed.briefCtaTags || "",
      };
    } catch {}
  } else {
    prodParsed.notasProduccion = raw;
  }

  let weekISO = prodParsed.semanaInicio;
  if (!weekISO && Array.isArray(row.fechas_especificas) && row.fechas_especificas.length > 0) {
    weekISO = inferWeekFromDateStr([...row.fechas_especificas].sort()[0]);
  }
  if (!weekISO && row.created_at) {
    weekISO = inferWeekFromDateStr(row.created_at);
  }
  if (!weekISO) {
    weekISO = getMondayISO(new Date());
  }

  return {
    id: row.id,
    createdAt: row.created_at,
    titulo: row.titulo || "",
    semanaInicio: weekISO,
    areaSolicitante: row.area_solicitante || "Marketing",
    esExtemporaneo: !!row.es_extemporaneo,
    cuentas: Array.isArray(row.cuentas) ? row.cuentas : [],
    canales: Array.isArray(row.canales) ? row.canales : [],
    dia: row.dia || "",
    hora: row.hora || "",
    tipo: row.tipo || "",
    patrocinador: row.patrocinador || "",
    cms: Array.isArray(row.cms) ? row.cms : [],
    link: row.link || "",
    archivos: prodParsed.archivos,
    testigos: prodParsed.testigos,
    briefObjetivo: prodParsed.briefObjetivo,
    briefCopy: prodParsed.briefCopy,
    briefCtaTags: prodParsed.briefCtaTags,
    notas: row.notas || "",
    estatus: row.estatus || "⏳ Pendiente",
    recurrencia: row.recurrencia || "Una vez",
    diasPersonalizados: Array.isArray(row.dias_personalizados) ? row.dias_personalizados : [],
    fechasEspecificas: Array.isArray(row.fechas_especificas) ? row.fechas_especificas : [],
    requiereProduccion: !!row.requiere_produccion,
    cmProduccion: row.cm_produccion || "",
    fechaEntregaProduccion: row.fecha_entrega_produccion || "",
    clienteAutoriza: row.cliente_autoriza || "",
    fechaPublicacion: row.fecha_publicacion || "",
    estatusProduccion: row.estatus_produccion || "⏳ Por grabar/producir",
    prodTipo: prodParsed.prodTipo,
    prodFormato: prodParsed.prodFormato,
    prodDuracion: prodParsed.prodDuracion,
    prodTalentoLocacion: prodParsed.prodTalentoLocacion,
    notasProduccion: prodParsed.notasProduccion,
  };
}

function toDB(item) {
  return {
    titulo: item.titulo,
    area_solicitante: item.areaSolicitante || "Marketing",
    es_extemporaneo: !!item.esExtemporaneo,
    cuentas: item.cuentas || [],
    canales: item.canales || [],
    dia: item.dia || "",
    hora: item.hora || "",
    tipo: item.tipo || "",
    patrocinador: item.patrocinador || "",
    cms: item.cms || [],
    link: item.link || "",
    notas: item.notas || "",
    estatus: item.estatus || "⏳ Pendiente",
    recurrencia: item.recurrencia || "Una vez",
    dias_personalizados: item.diasPersonalizados || [],
    fechas_especificas: item.fechasEspecificas || [],
    requiere_produccion: !!item.requiereProduccion,
    cm_produccion: item.cmProduccion || "",
    fecha_entrega_produccion: item.fechaEntregaProduccion || "",
    cliente_autoriza: item.clienteAutoriza || "",
    fecha_publicacion: item.fechaPublicacion || "",
    estatus_produccion: item.estatusProduccion || "⏳ Por grabar/producir",
    notas_produccion: "__PROD_JSON__:" + JSON.stringify({
      semanaInicio: item.semanaInicio || getMondayISO(new Date()),
      testigos: Array.isArray(item.testigos) ? item.testigos : [],
      archivos: Array.isArray(item.archivos) ? item.archivos : [],
      briefObjetivo: item.briefObjetivo || "",
      briefCopy: item.briefCopy || "",
      briefCtaTags: item.briefCtaTags || "",
      prodTipo: item.prodTipo || "Video",
      prodFormato: item.prodFormato || "Vertical (9:16)",
      prodDuracion: item.prodDuracion || "",
      prodTalentoLocacion: item.prodTalentoLocacion || "",
      notasProduccion: item.notasProduccion || "",
    }),
  };
}

function MiniCalendar({ selected, onChange }) {
  const [viewDate, setViewDate] = useState(() => new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const pad = (firstDay === 0 ? 6 : firstDay - 1);
  const cells = Array(pad).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1));
  const toKey = (d) => `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const toggle = (d) => {
    const key = toKey(d);
    onChange(selected.includes(key) ? selected.filter(k => k !== key) : [...selected, key]);
  };
  const today = toISODateLocal(new Date());

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #D6E0EC", borderRadius: 12, padding: 16, userSelect: "none" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} style={{ background: "none", border: "none", color: "#002B5C", cursor: "pointer", fontSize: 18, padding: "0 8px" }}>‹</button>
        <div style={{ fontWeight: 700, fontSize: 13, color: "#002B5C", textTransform: "capitalize" }}>{monthName}</div>
        <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} style={{ background: "none", border: "none", color: "#002B5C", cursor: "pointer", fontSize: 18, padding: "0 8px" }}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 4 }}>
        {["L","Ma","Mi","J","V","S","D"].map(d => (
          <div key={d} style={{ textAlign: "center", fontSize: 11, color: "#64748B", fontWeight: 700, padding: "4px 0" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} />;
          const key = toKey(d);
          const isSel = selected.includes(key);
          const isToday = key === today;
          return (
            <button type="button" key={key} onClick={() => toggle(d)}
              style={{
                padding: "7px 0", borderRadius: 6, border: `1px solid ${isSel ? "#002B5C" : isToday ? "#CE1126" : "transparent"}`,
                background: isSel ? "#002B5C" : "transparent",
                color: isSel ? "#FFFFFF" : isToday ? "#CE1126" : "#334155",
                fontSize: 12, fontWeight: isSel ? 700 : 400, cursor: "pointer",
              }}>
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const attempt = () => {
    if (input === PASSWORD_ADMIN) {
      onLogin("admin");
    } else if (input === PASSWORD_MKT) {
      onLogin("mkt");
    } else if (input === PASSWORD_CM) {
      onLogin("cm");
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setTimeout(() => setError(false), 2000);
      setInput("");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #002B5C 0%, #001B3A 60%, #CE1126 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <div style={{ width: 380, animation: shake ? "shake 0.4s ease" : "none" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#FFFFFF", boxShadow: "0 8px 24px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 16px" }}>⚽</div>
          <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.3px", color: "#FFFFFF" }}>Branded Content · Chivas</div>
          <div style={{ fontSize: 13, color: "#E2E8F0", marginTop: 4 }}>Gestión de Ventanas, Parrilla & Testigos</div>
        </div>
        <div style={{ background: "#FFFFFF", border: `2px solid ${error ? "#CE1126" : "#E2E8F0"}`, boxShadow: "0 12px 32px rgba(0,27,58,0.25)", borderRadius: 16, padding: 28 }}>
          <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Clave de acceso</div>
          <input
            type="password"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && attempt()}
            placeholder="••••••••••••"
            autoFocus
            style={{ width: "100%", background: "#F8FAFC", border: `1px solid ${error ? "#CE1126" : "#CBD5E1"}`, color: "#0F172A", borderRadius: 8, padding: "12px 14px", fontSize: 15, boxSizing: "border-box", marginBottom: 12, outline: "none" }}
          />
          {error && <div style={{ color: "#CE1126", fontWeight: 600, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Clave incorrecta</div>}
          <button onClick={attempt} style={{ width: "100%", background: "#CE1126", border: "none", color: "#FFFFFF", borderRadius: 8, padding: "13px 0", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
            Entrar al sistema
          </button>
          <div style={{ fontSize: 11, color: "#64748B", marginTop: 14, textAlign: "center", lineHeight: 1.5 }}>
            Perfiles habilitados: Branded Content (Admin) · Community Managers · Áreas Solicitantes
          </div>
        </div>
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState(() => sessionStorage.getItem("cc-role") || null); // "admin" | "cm" | "mkt" | null
  const isAdmin = role === "admin";
  const isCM    = role === "cm";
  const isMKT   = role === "mkt";

  const weekOptions = useMemo(() => getWeekOptions(), []);
  const currentMonday = useMemo(() => getMondayISO(new Date()), []);

  const [compromisos, setCompromisos] = useState([]);
  const [semaforo, setSemaforo] = useState({
    "Chivas": "verde",
    "Chivas Femenil": "verde",
    "Tapatío": "verde",
    "CHIVASTV": "verde",
    "Estadio AKRON": "verde",
    "Chivas en Inglés": "verde",
    "Rebaño Chivas": "verde",
    "Chivas Esports": "verde",
  });
  // Cuotas editables desde Admin (persistidas en Supabase app_config -> clave 'cuotas_semaforo')
  const [cuotasSemaforo, setCuotasSemaforo] = useState(DEFAULT_CUOTAS_SEMAFORO);
  const [editQuotaAccount, setEditQuotaAccount] = useState("Chivas");
  const [savingQuotas, setSavingQuotas] = useState(false);

  // Partidos (Varonil, Femenil, Tapatío) y Efemérides de la semana
  // Estructura: { id, semanaInicio, dia, tipoEvento: "Partido" | "Efeméride", equipo: "Chivas" | "Chivas Femenil" | "Tapatío" | "Club / Institucional", rivalOTitulo, hora, sede: "Local (AKRON)" | "Visita" | "" }
  const [eventosSemana, setEventosSemana] = useState([]);
  const [showEventoModal, setShowEventoModal] = useState(false);
  const [eventoForm, setEventoForm] = useState({
    dia: "Sábado",
    tipoEvento: "Partido",
    equipo: "Chivas",
    rivalOTitulo: "",
    hora: "19:00",
    sede: "Local (AKRON)"
  });
  const [savingEvento, setSavingEvento] = useState(false);

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(() => ({ ...emptyForm, semanaInicio: getMondayISO(new Date()) }));
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState("calendario"); // calendario | tabla | semaforo | form | resumen
  const [selectedWeek, setSelectedWeek] = useState(() => getMondayISO(new Date())); // "ALL" o mondayISO
  const [ocultarCompletados, setOcultarCompletados] = useState(true);
  const [filtros, setFiltros] = useState({ cuenta: "", canal: "", cm: "", area: "", estatus: "" });
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [telegramInfo, setTelegramInfo] = useState({ token: "", chatId: "", threadId: "", adminChatId: "" });
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [cuposDia, setCuposDia] = useState("Lunes");

  // Drag & Drop state para vista Calendario Semanal
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverDia, setDragOverDia] = useState(null);

  // Modal de detalle de solicitud + carga de testigos + subida de archivos JPG/PNG/PDF
  const [detailItemId, setDetailItemId] = useState(null);
  const [nuevoTestigoUrl, setNuevoTestigoUrl] = useState("");
  const [nuevoTestigoCanal, setNuevoTestigoCanal] = useState("");
  const [nuevoTestigoNota, setNuevoTestigoNota] = useState("");
  const [guardandoTestigo, setGuardandoTestigo] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [storageStats, setStorageStats] = useState({ usedBytes: 0, fileCount: 0 });

  const detailItem = useMemo(
    () => compromisos.find(c => c.id === detailItemId) || null,
    [compromisos, detailItemId]
  );

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [
        { data: compData, error: e1 },
        { data: semData, error: e2 },
        { data: cfgData },
        { data: cuotasData },
        { data: eventosData }
      ] = await Promise.all([
        supabase.from("compromisos").select("*").order("id", { ascending: true }),
        supabase.from("semaforo_semanal").select("*"),
        supabase.from("app_config").select("*").eq("clave", "telegram").maybeSingle(),
        supabase.from("app_config").select("*").eq("clave", "cuotas_semaforo").maybeSingle(),
        supabase.from("app_config").select("*").eq("clave", "eventos_semana").maybeSingle()
      ]);
      if (e1) throw e1;
      if (compData) setCompromisos(compData.map(fromDB));
      if (!e2 && semData && semData.length > 0) {
        const map = {};
        semData.forEach(r => { map[r.cuenta] = r.estado; });
        setSemaforo(prev => ({ ...prev, ...map }));
      }
      if (cfgData && cfgData.valor) {
        setTelegramInfo(cfgData.valor);
      }
      if (eventosData && Array.isArray(eventosData.valor)) {
        setEventosSemana(eventosData.valor);
      }
      if (cuotasData && cuotasData.valor) {
        // Merge seguro por si se agregan cuentas nuevas
        setCuotasSemaforo(prev => {
          const merged = { ...prev };
          Object.keys(cuotasData.valor).forEach(cu => {
            merged[cu] = {
              verde: { ...(prev[cu]?.verde || {}), ...(cuotasData.valor[cu]?.verde || {}) },
              amarillo: { ...(prev[cu]?.amarillo || {}), ...(cuotasData.valor[cu]?.amarillo || {}) },
              rojo: { ...(prev[cu]?.rojo || {}), ...(cuotasData.valor[cu]?.rojo || {}) },
              partido: { ...(prev[cu]?.partido || {}), ...(cuotasData.valor[cu]?.partido || {}) },
            };
          });
          return merged;
        });
      }
    } catch (err) {
      showToast("Error conectando con Supabase: " + (err.message || "revisa conexión"), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!role) return;
    fetchAll();
    if (role === "admin") {
      checkAndCleanStorage();
    }

    const channel = supabase
      .channel("chivas-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "compromisos" }, () => {
        fetchAll();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "semaforo_semanal" }, () => {
        fetchAll();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "app_config" }, () => {
        fetchAll();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, fetchAll]);

  const updateSemaforo = async (cuenta, nuevoEstado) => {
    if (!isAdmin) return;
    setSemaforo(prev => ({ ...prev, [cuenta]: nuevoEstado }));
    const { error } = await supabase
      .from("semaforo_semanal")
      .upsert({ cuenta, estado: nuevoEstado, updated_at: new Date().toISOString() });
    if (error) {
      showToast("No se pudo actualizar el semáforo", "error");
    } else {
      showToast(`${cuenta} → ${SEMAFORO_META[nuevoEstado].short}`);
    }
  };

  // Actualizar cuota individual desde Admin en memoria y guardar en Supabase
  const handleQuotaChange = (cuenta, estadoSem, canal, rawVal) => {
    const val = Math.max(0, parseInt(rawVal || "0", 10) || 0);
    setCuotasSemaforo(prev => ({
      ...prev,
      [cuenta]: {
        ...(prev[cuenta] || { verde: {}, amarillo: {}, rojo: {} }),
        [estadoSem]: {
          ...(prev[cuenta]?.[estadoSem] || {}),
          [canal]: val,
        }
      }
    }));
  };

  const saveQuotasToSupabase = async () => {
    if (!isAdmin) return;
    setSavingQuotas(true);
    const { error } = await supabase
      .from("app_config")
      .upsert({ clave: "cuotas_semaforo", valor: cuotasSemaforo });
    setSavingQuotas(false);
    if (error) {
      showToast("Error guardando cuotas: " + error.message, "error");
    } else {
      showToast("Cupos del semáforo guardados en la nube ✓");
    }
  };

  const resetQuotasDefault = async () => {
    if (!isAdmin) return;
    setCuotasSemaforo(DEFAULT_CUOTAS_SEMAFORO);
    setSavingQuotas(true);
    const { error } = await supabase
      .from("app_config")
      .upsert({ clave: "cuotas_semaforo", valor: DEFAULT_CUOTAS_SEMAFORO });
    setSavingQuotas(false);
    if (!error) showToast("Cupos restaurados a valores base ✓");
  };

  const handleAddEvento = async () => {
    if (!isAdmin) return;
    if (!eventoForm.rivalOTitulo.trim()) {
      showToast("Escribe el rival del partido o el nombre de la efeméride", "error");
      return;
    }
    setSavingEvento(true);
    const targetWeek = selectedWeek === "ALL" ? currentMonday : selectedWeek;
    const nuevo = {
      id: Date.now(),
      semanaInicio: targetWeek,
      dia: eventoForm.dia,
      tipoEvento: eventoForm.tipoEvento,
      equipo: eventoForm.tipoEvento === "Efeméride" ? "Club / Efeméride" : eventoForm.equipo,
      rivalOTitulo: eventoForm.rivalOTitulo.trim(),
      hora: eventoForm.tipoEvento === "Partido" ? eventoForm.hora : "",
      sede: eventoForm.tipoEvento === "Partido" ? eventoForm.sede : "",
    };
    const nextList = [...eventosSemana, nuevo];
    const { error } = await supabase
      .from("app_config")
      .upsert({ clave: "eventos_semana", valor: nextList });
    setSavingEvento(false);
    if (error) {
      showToast("Error guardando evento: " + error.message, "error");
    } else {
      setEventosSemana(nextList);
      setEventoForm(p => ({ ...p, rivalOTitulo: "" }));
      setShowEventoModal(false);
      showToast(`${nuevo.tipoEvento} agregado al calendario ✓`);
    }
  };

  const handleDeleteEvento = async (evId) => {
    if (!isAdmin) return;
    const nextList = eventosSemana.filter(e => e.id !== evId);
    const { error } = await supabase
      .from("app_config")
      .upsert({ clave: "eventos_semana", valor: nextList });
    if (!error) {
      setEventosSemana(nextList);
      showToast("Evento eliminado");
    }
  };

  const eventosSemanaActiva = useMemo(() => {
    if (selectedWeek === "ALL") return eventosSemana;
    return eventosSemana.filter(e => e.semanaInicio === selectedWeek);
  }, [eventosSemana, selectedWeek]);

  // Filtrar compromisos pertenecientes a la semana seleccionada (o ALL para ver todas las tareas)
  const compromisosSemana = useMemo(() => {
    if (selectedWeek === "ALL") return compromisos;
    return compromisos.filter(c =>
      c.semanaInicio === selectedWeek ||
      c.recurrencia === "Semanal" ||
      c.recurrencia === "Diario"
    );
  }, [compromisos, selectedWeek]);

  const getOcupacion = useCallback((cuenta, canal, dia) => {
    const activos = compromisosSemana.filter(c => {
      const diasDeFechas = (c.fechasEspecificas || []).map(fd => {
        const dt = new Date(fd + "T12:00:00");
        return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][dt.getDay()];
      });
      return (
        c.estatus !== "⏸️ Reprogramado / Rechazado" &&
        c.cuentas?.includes(cuenta) &&
        c.canales?.includes(canal) &&
        (
          c.dia === dia ||
          diasDeFechas.includes(dia) ||
          c.recurrencia === "Diario" ||
          (c.recurrencia === "Personalizado" && c.diasPersonalizados?.includes(dia))
        )
      );
    });
    const hayPartidoEseDia = eventosSemanaActiva.some(
      ev => ev.dia === dia && eventAppliesToAccount(ev, cuenta)
    );
    const estadoSem = semaforo[cuenta] || "verde";
    const maxCupo = hayPartidoEseDia
      ? (cuotasSemaforo[cuenta]?.partido?.[canal] ?? 0)
      : (cuotasSemaforo[cuenta]?.[estadoSem]?.[canal] ?? 2);
    return { usados: activos.length, max: maxCupo, estadoSem, esDiaPartido: hayPartidoEseDia };
  }, [compromisosSemana, semaforo, cuotasSemaforo, eventosSemanaActiva]);

  const sendTelegram = async (msg) => {
    if (!telegramInfo.token || !telegramInfo.chatId) return;
    try {
      const payload = { chat_id: telegramInfo.chatId, text: msg, parse_mode: "HTML" };
      if (telegramInfo.threadId) payload.message_thread_id = parseInt(telegramInfo.threadId);
      await fetch(`https://api.telegram.org/bot${telegramInfo.token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {}
  };

  const sendTelegramAdmin = async (msg) => {
    if (!telegramInfo.token) return;
    const rawAdmins = (telegramInfo.adminChatId || "").trim();
    const targets = rawAdmins
      ? rawAdmins.split(",").map(s => s.trim()).filter(Boolean)
      : (telegramInfo.chatId ? [telegramInfo.chatId.trim()] : []);

    for (const chatId of targets) {
      try {
        const payload = { chat_id: chatId, text: msg, parse_mode: "HTML" };
        if (!rawAdmins && telegramInfo.threadId) {
          payload.message_thread_id = parseInt(telegramInfo.threadId);
        }
        await fetch(`https://api.telegram.org/bot${telegramInfo.token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {}
    }
  };

  // Reenviar archivos JPG/PNG/PDF a Telegram sin compresión (sendDocument) como respaldo en la nube
  const sendTelegramDocuments = async (item, targetChatId, useThreadId = false) => {
    if (!telegramInfo.token || !targetChatId) return;
    const files = item.archivos || [];
    for (const file of files) {
      try {
        const caption = `📎 <b>Material adjunto:</b> ${item.titulo}\n📄 ${file.name}${item.patrocinador ? ` (${item.patrocinador})` : ""}`;
        const payload = {
          chat_id: targetChatId,
          document: file.url,
          caption,
          parse_mode: "HTML",
        };
        if (useThreadId && telegramInfo.threadId) {
          payload.message_thread_id = parseInt(telegramInfo.threadId);
        }
        await fetch(`https://api.telegram.org/bot${telegramInfo.token}/sendDocument`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {}
    }
  };

  const sendTelegramAdminWithFiles = async (msg, item) => {
    await sendTelegramAdmin(msg);
    if (!telegramInfo.token || !(item.archivos || []).length) return;
    const rawAdmins = (telegramInfo.adminChatId || "").trim();
    const targets = rawAdmins
      ? rawAdmins.split(",").map(s => s.trim()).filter(Boolean)
      : (telegramInfo.chatId ? [telegramInfo.chatId.trim()] : []);
    for (const chatId of targets) {
      await sendTelegramDocuments(item, chatId, !rawAdmins);
    }
  };

  const sendTelegramGroupWithFiles = async (msg, item) => {
    await sendTelegram(msg);
    if (telegramInfo.token && telegramInfo.chatId && (item.archivos || []).length > 0) {
      await sendTelegramDocuments(item, telegramInfo.chatId, true);
    }
  };

  // Verificar ocupación del bucket 'materiales' y ejecutar limpieza automática al llegar a 750 MB
  const checkAndCleanStorage = useCallback(async () => {
    try {
      const { data: listData, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .list("", { limit: 1000, sortBy: { column: "created_at", order: "asc" } });
      if (error || !listData) return;

      const validFiles = listData.filter(f => f.name && f.id && f.metadata?.size);
      let totalBytes = validFiles.reduce((acc, f) => acc + (f.metadata?.size || 0), 0);
      setStorageStats({ usedBytes: totalBytes, fileCount: validFiles.length });

      if (totalBytes >= STORAGE_MAX_BYTES) {
        // Priorizar borrar primero archivos vinculados a tareas ya "✅ Publicado", luego los más antiguos
        const publishedPaths = new Set();
        compromisos.forEach(c => {
          if (c.estatus === "✅ Publicado") {
            (c.archivos || []).forEach(a => { if (a.path) publishedPaths.add(a.path); });
          }
        });

        const sortedForPurge = [...validFiles].sort((a, b) => {
          const aPub = publishedPaths.has(a.name) ? 0 : 1;
          const bPub = publishedPaths.has(b.name) ? 0 : 1;
          if (aPub !== bPub) return aPub - bPub;
          return new Date(a.created_at || 0) - new Date(b.created_at || 0);
        });

        const toRemove = [];
        for (const f of sortedForPurge) {
          if (totalBytes <= STORAGE_TARGET_BYTES) break;
          toRemove.push(f.name);
          totalBytes -= (f.metadata?.size || 0);
        }

        if (toRemove.length > 0) {
          await supabase.storage.from(STORAGE_BUCKET).remove(toRemove);
          setStorageStats({ usedBytes: Math.max(0, totalBytes), fileCount: validFiles.length - toRemove.length });
          showToast(`🧹 Auto-limpieza: se depuraron ${toRemove.length} archivo(s) antiguos para mantener espacio libre`);
        }
      }
    } catch {}
  }, [compromisos]);

  // Subir archivos JPG, PNG o PDF a Supabase Storage
  const uploadFilesToBucket = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return [];

    const valid = [];
    for (const file of files) {
      const lower = file.name.toLowerCase();
      const hasValidExt = ALLOWED_EXTS.some(ext => lower.endsWith(ext));
      const hasValidMime = ALLOWED_MIME_TYPES.includes(file.type);
      if (!hasValidExt && !hasValidMime) {
        showToast(`Formato no permitido (${file.name}). Solo JPG, PNG o PDF.`, "error");
        continue;
      }
      if (file.size > 25 * 1024 * 1024) {
        showToast(`${file.name} supera los 25 MB recomendados.`, "error");
        continue;
      }
      valid.push(file);
    }

    if (valid.length === 0) return [];
    setUploadingFiles(true);
    const uploaded = [];

    for (const file of valid) {
      try {
        const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${cleanName}`;
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, file, { contentType: file.type, upsert: false });

        if (upErr) {
          showToast(`Error subiendo ${file.name}: ${upErr.message}`, "error");
          continue;
        }

        const { data: pubData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        uploaded.push({
          id: Date.now() + Math.random(),
          name: file.name,
          path,
          url: pubData?.publicUrl || "",
          size: file.size,
          type: file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg"),
          uploadedAt: new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
        });
      } catch (err) {
        showToast(`Error subiendo ${file.name}`, "error");
      }
    }

    setUploadingFiles(false);
    if (uploaded.length > 0) {
      await checkAndCleanStorage();
      showToast(`${uploaded.length} archivo(s) cargado(s) ✓`);
    }
    return uploaded;
  };

  const formatBriefForTelegram = (item) => {
    const parts = [];
    if (item.briefObjetivo) parts.push(`🎯 <b>¿Qué se necesita?:</b> ${item.briefObjetivo}`);
    if (item.briefCopy) parts.push(`✍️ <b>Copy propuesto:</b> ${item.briefCopy}`);
    if (item.briefCtaTags) parts.push(`🔗 <b>CTA / Tags / Links:</b> ${item.briefCtaTags}`);
    if (item.notas) parts.push(`📝 <b>Notas extra:</b> ${item.notas}`);
    return parts.length ? "\n" + parts.join("\n") : "";
  };

  const formatTelegramNewTask = (item) => {
    const menciones = (item.cms || []).map(cm => CM_TELEGRAM[cm] || cm).join(" ");
    const prodLine = item.requiereProduccion
      ? `\n\n🎬 <b>Producción Branded Content</b>\n🎥 Tipo/Formato: ${item.prodTipo || "Video"} · ${item.prodFormato || "Vertical (9:16)"}${item.prodDuracion ? ` (${item.prodDuracion})` : ""}${item.prodTalentoLocacion ? `\n🏟️ Talento/Locación: ${item.prodTalentoLocacion}` : ""}\n👷 Produce: ${item.cmProduccion || "Por asignar"}\n📦 Entregar antes de: ${item.fechaEntregaProduccion || "—"}\n✍️ Autoriza: ${item.clienteAutoriza || "—"}${item.notasProduccion ? `\n📋 Detalles prod: ${item.notasProduccion}` : ""}`
      : "";
    const extempTag = item.esExtemporaneo ? " 🚨 <b>[EXTEMPORÁNEO]</b>" : "";
    const semLabel = item.semanaInicio ? formatWeekRange(item.semanaInicio) : "";
    const filesCount = (item.archivos || []).length;
    const filesLine = filesCount > 0 ? `\n📎 <b>Gráficos adjuntos:</b> ${filesCount} archivo(s) enviado(s) abajo` : "";
    return `🔴 <b>Nuevo compromiso aprobado</b>${extempTag}\n<b>${item.titulo}</b>\n\n🗓️ <b>Semana:</b> ${semLabel}\n🏢 <b>Área:</b> ${item.areaSolicitante || "Marketing"}${item.patrocinador ? ` (${item.patrocinador})` : ""}\n📱 <b>Cuenta(s):</b> ${(item.cuentas || []).join(", ")}\n📡 <b>Canal(es):</b> ${(item.canales || []).length ? item.canales.join(", ") : "Por definir"}\n📅 <b>Día:</b> ${item.dia || "Ver calendario"}${item.hora ? ` · ${item.hora}` : ""}\n🎯 <b>Formato:</b> ${item.tipo}\n👤 <b>CM(s):</b> ${(item.cms || []).join(", ")} ${menciones}${prodLine}${filesLine}${item.link ? `\n🔗 Carpeta externa: ${item.link}` : ""}${formatBriefForTelegram(item)}`;
  };

  const formatTelegramIntakeAlert = (item) => {
    const extempTag = item.esExtemporaneo ? " 🚨 <b>[EXTEMPORÁNEO]</b>" : "";
    const semLabel = item.semanaInicio ? formatWeekRange(item.semanaInicio) : "";
    const filesCount = (item.archivos || []).length;
    const prodTag = item.requiereProduccion
      ? `\n🎬 <b>Requiere producción:</b> ${item.prodTipo || "Video"} · ${item.prodFormato || "Vertical (9:16)"}${item.prodDuracion ? ` (${item.prodDuracion})` : ""}${item.prodTalentoLocacion ? ` · ${item.prodTalentoLocacion}` : ""}${item.fechaEntregaProduccion ? ` (Entrega ideal: ${item.fechaEntregaProduccion})` : ""}`
      : "";
    return `📥 <b>Nueva solicitud en Bandeja de Junta</b>${extempTag}\nPara: @ElRodri11\n\n📌 <b>Título:</b> ${item.titulo}\n🗓️ <b>Semana solicitada:</b> ${semLabel}\n🏢 <b>Área:</b> ${item.areaSolicitante || "Marketing"}${item.patrocinador ? ` (${item.patrocinador})` : ""}\n📱 <b>Cuenta(s):</b> ${(item.cuentas || []).join(", ")}\n📡 <b>Canal(es):</b> ${(item.canales || []).length ? item.canales.join(", ") : "Por definir en junta"}\n📅 <b>Día solicitado:</b> ${item.dia || "Ver calendario"}${item.hora ? ` · ${item.hora}` : ""}\n🎯 <b>Formato:</b> ${item.tipo}${prodTag}${filesCount > 0 ? `\n📎 <b>Gráficos adjuntos:</b> ${filesCount} archivo(s)` : ""}${item.link ? `\n🔗 Link externo: ${item.link}` : ""}${formatBriefForTelegram(item)}\n\n👉 <i>Revisa y aprueba en la app para notificar al CM asignado.</i>`;
  };

  // Drag & Drop handler en Calendario Semanal (mueve la tarea de día en Supabase)
  const handleDropOnDay = async (targetDia) => {
    setDragOverDia(null);
    if (!draggedId || isCM) return;
    const item = compromisos.find(c => c.id === draggedId);
    setDraggedId(null);
    if (!item || item.dia === targetDia) return;

    // Si tiene una semana seleccionada concreta, calcular también la nueva fecha ISO exacta de ese día
    let nuevasFechas = item.fechasEspecificas || [];
    const targetDayIdx = DIAS.indexOf(targetDia);
    if (targetDayIdx !== -1 && item.semanaInicio && item.semanaInicio !== "ALL") {
      const nuevaFechaISO = addDaysISO(item.semanaInicio, targetDayIdx);
      if (nuevasFechas.length <= 1) {
        nuevasFechas = [nuevaFechaISO];
      }
    }

    const updatedItem = {
      ...item,
      dia: targetDia,
      recurrencia: item.recurrencia === "Diario" ? "Una vez" : item.recurrencia,
      fechasEspecificas: nuevasFechas,
    };

    // Actualización optimista inmediata en pantalla
    setCompromisos(prev => prev.map(c => c.id === item.id ? updatedItem : c));

    const { error } = await supabase.from("compromisos").update(toDB(updatedItem)).eq("id", item.id);
    if (error) {
      showToast("No se pudo mover la fecha: " + error.message, "error");
      fetchAll();
    } else {
      showToast(`"${item.titulo}" movido a ${targetDia} ✓`);
    }
  };

  const handleSubmit = async () => {
    if (isCM) return;

    let diaFinal = form.dia;
    let semanaFinal = form.semanaInicio || selectedWeek || currentMonday;
    if (semanaFinal === "ALL") semanaFinal = currentMonday;

    if (form.fechasEspecificas?.length > 0) {
      const sorted = [...form.fechasEspecificas].sort();
      const dt = new Date(sorted[0] + "T12:00:00");
      const diasMap = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      if (!diaFinal) diaFinal = diasMap[dt.getDay()];
      semanaFinal = getMondayISO(dt);
    } else if (!diaFinal && form.recurrencia === "Personalizado" && form.diasPersonalizados?.length > 0) {
      diaFinal = form.diasPersonalizados[0];
    } else if (!diaFinal && form.recurrencia === "Diario") {
      diaFinal = "Lunes";
    }

    const tieneFecha =
      diaFinal ||
      form.fechasEspecificas?.length > 0 ||
      form.recurrencia === "Diario" ||
      (form.recurrencia === "Personalizado" && form.diasPersonalizados?.length > 0);

    if (!form.titulo || !form.cuentas?.length || !tieneFecha || !form.tipo) {
      showToast("Completa: título, cuenta(s), fecha exacta y formato", "error");
      return;
    }

    if (isAdmin && !form.cms?.length) {
      showToast("Asigna al menos un CM responsable", "error");
      return;
    }

    const payloadObj = {
      ...form,
      dia: diaFinal,
      semanaInicio: semanaFinal,
      estatus: isAdmin ? form.estatus : "📥 Por revisar en junta",
    };

    if (editId !== null) {
      const prevItem = compromisos.find(c => c.id === editId);
      const { error } = await supabase.from("compromisos").update(toDB(payloadObj)).eq("id", editId);
      if (error) {
        showToast("Error al actualizar: " + error.message, "error");
        return;
      }
      if (prevItem?.estatus === "📥 Por revisar en junta" && payloadObj.estatus === "⏳ Pendiente" && payloadObj.cms?.length) {
        sendTelegramGroupWithFiles(formatTelegramNewTask(payloadObj), payloadObj);
        showToast("Aprobado en junta y enviado a Telegram ✓");
      } else {
        showToast("Compromiso actualizado ✓");
      }
    } else {
      const { error } = await supabase.from("compromisos").insert([toDB(payloadObj)]);
      if (error) {
        showToast("Error al guardar: " + error.message, "error");
        return;
      }
      if (isAdmin && payloadObj.estatus !== "📥 Por revisar en junta" && payloadObj.cms?.length) {
        sendTelegramGroupWithFiles(formatTelegramNewTask(payloadObj), payloadObj);
        showToast("Compromiso agregado y notificado en Telegram ✓");
      } else {
        sendTelegramAdminWithFiles(formatTelegramIntakeAlert(payloadObj), payloadObj);
        showToast("Solicitud enviada a Junta y notificada a Branded Content ✓");
      }
    }

    if (selectedWeek !== "ALL") setSelectedWeek(semanaFinal);
    await fetchAll();
    setForm({ ...emptyForm, semanaInicio: semanaFinal });
    setEditId(null);
    setView("tabla");
  };

  const handleEdit = (c) => {
    if (isCM) return;
    setForm({ ...c });
    setEditId(c.id);
    setView("form");
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    const { error } = await supabase.from("compromisos").delete().eq("id", id);
    if (error) {
      showToast("Error al eliminar", "error");
    } else {
      setCompromisos(prev => prev.filter(c => c.id !== id));
      if (detailItemId === id) setDetailItemId(null);
      showToast("Eliminado");
    }
    setConfirmDelete(null);
  };

  const updateEstatus = async (id, nuevoEstatus) => {
    if (!isAdmin && !isCM) return;
    const item = compromisos.find(c => c.id === id);
    const { error } = await supabase.from("compromisos").update({ estatus: nuevoEstatus }).eq("id", id);
    if (error) {
      showToast("Error actualizando estatus", "error");
      return;
    }
    setCompromisos(prev => prev.map(c => c.id === id ? { ...c, estatus: nuevoEstatus } : c));

    if (isAdmin && item && item.estatus === "📥 Por revisar en junta" && nuevoEstatus === "⏳ Pendiente") {
      if (item.cms?.length) {
        sendTelegramGroupWithFiles(formatTelegramNewTask({ ...item, estatus: nuevoEstatus }), item);
        showToast("Aprobado y enviado a Telegram ✓");
      } else {
        showToast("Aprobado (asigna un CM en Editar para notificar en Telegram)");
      }
    } else if (nuevoEstatus === "✅ Publicado") {
      showToast("¡Marcado como publicado! Recuerda subir el link testigo 🔗");
    } else {
      showToast("Estatus actualizado");
    }
  };

  const handleAddTestigo = async () => {
    if (!detailItem) return;
    const cleanUrl = nuevoTestigoUrl.trim();
    if (!cleanUrl) {
      showToast("Pega el link de la publicación realizada", "error");
      return;
    }
    setGuardandoTestigo(true);
    const nuevoEntry = {
      id: Date.now(),
      url: cleanUrl.startsWith("http") ? cleanUrl : `https://${cleanUrl}`,
      canal: nuevoTestigoCanal || (detailItem.canales?.[0] || "General"),
      nota: nuevoTestigoNota.trim(),
      autor: isAdmin ? "Branded Content" : isCM ? "CM" : (detailItem.areaSolicitante || "Solicitante"),
      fecha: new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    };

    const updatedItem = {
      ...detailItem,
      testigos: [...(detailItem.testigos || []), nuevoEntry],
    };

    const { error } = await supabase.from("compromisos").update(toDB(updatedItem)).eq("id", detailItem.id);
    setGuardandoTestigo(false);
    if (error) {
      showToast("Error guardando testigo: " + error.message, "error");
      return;
    }
    setCompromisos(prev => prev.map(c => c.id === detailItem.id ? updatedItem : c));
    setNuevoTestigoUrl("");
    setNuevoTestigoNota("");
    showToast("Link testigo agregado ✓");
  };

  const handleRemoveTestigo = async (testigoId) => {
    if (!detailItem || (!isAdmin && !isCM)) return;
    const updatedItem = {
      ...detailItem,
      testigos: (detailItem.testigos || []).filter(t => t.id !== testigoId),
    };
    const { error } = await supabase.from("compromisos").update(toDB(updatedItem)).eq("id", detailItem.id);
    if (!error) {
      setCompromisos(prev => prev.map(c => c.id === detailItem.id ? updatedItem : c));
      showToast("Testigo eliminado");
    }
  };

  const alertasSemaforoForm = useMemo(() => {
    if (!form.cuentas?.length || !form.dia) return [];
    const alertas = [];

    // 1. Verificar si hay partido/evento ese día para alguna de las cuentas seleccionadas (incluye vínculo automático con Estadio AKRON)
    const partidosDia = eventosSemanaActiva.filter(ev =>
      ev.dia === form.dia &&
      form.cuentas.some(cu => eventAppliesToAccount(ev, cu))
    );
    partidosDia.forEach(p => {
      const rivalTxt = /^vs\.?\s/i.test(p.rivalOTitulo.trim()) ? p.rivalOTitulo : `vs ${p.rivalOTitulo}`;
      const viaAkron = form.cuentas.includes("Estadio AKRON") && p.equipo !== "Estadio AKRON" ? " · Vinculado a Estadio AKRON" : "";
      alertas.push({
        tipo: "partido",
        msg: `⚽ DÍA DE PARTIDO / EVENTO (${p.equipo} ${rivalTxt}${p.hora ? ` · ${p.hora}` : ""}${viaAkron}): Aplican los cupos especiales configurados para día de partido.`
      });
    });

    // 2. Verificar cupos por canal (si seleccionaron canales)
    if (form.canales?.length) {
      form.cuentas.forEach(cu => {
        const validos = CANALES_POR_CUENTA[cu] || [];
        form.canales.forEach(ca => {
          if (!validos.includes(ca)) {
            alertas.push({ tipo: "invalido", msg: `⚠️ ${cu} no opera en ${ca}.` });
            return;
          }
          const { usados, max, estadoSem } = getOcupacion(cu, ca, form.dia);
          const descontandoEdicion = editId ? 1 : 0;
          const efectivos = Math.max(0, usados - descontandoEdicion);
          if (max === 0) {
            alertas.push({
              tipo: "bloqueado",
              msg: `🔴 ${cu} está en Semáforo ROJO: ${ca} está bloqueado (0 cupos). Sugerencia: migrar a IG Stories o WhatsApp según disponibilidad.`
            });
          } else if (efectivos >= max) {
            alertas.push({
              tipo: "lleno",
              msg: `🟡 Cupo lleno en ${cu} · ${ca} para el ${form.dia} (${efectivos}/${max} usados en Semáforo ${estadoSem.toUpperCase()}).`
            });
          }
        });
      });
    }
    return alertas;
  }, [form.cuentas, form.canales, form.dia, getOcupacion, editId, eventosSemanaActiva]);

  const filtered = useMemo(() => compromisosSemana.filter(c => {
    if (ocultarCompletados && !filtros.estatus && c.estatus === "✅ Publicado") {
      return false;
    }
    return (
      (!filtros.cuenta || c.cuentas?.includes(filtros.cuenta)) &&
      (!filtros.canal || c.canales?.includes(filtros.canal)) &&
      (!filtros.cm || c.cms?.includes(filtros.cm)) &&
      (!filtros.area || c.areaSolicitante === filtros.area) &&
      (!filtros.estatus || c.estatus === filtros.estatus)
    );
  }), [compromisosSemana, filtros, ocultarCompletados]);

  const porRevisar = compromisosSemana.filter(c => c.estatus === "📥 Por revisar en junta");
  const pendientes = compromisosSemana.filter(c => c.estatus === "⏳ Pendiente" || c.estatus === "🔄 En proceso");
  const realizadosSemana = compromisosSemana.filter(c => c.estatus === "✅ Publicado");

  const exportCSV = () => {
    const header = ["Semana", "Título", "Área Solicitante", "Extemporáneo", "Cuentas", "Canales", "Día", "Hora", "Tipo", "Patrocinador", "CMs", "Recursos", "Testigos Publicación", "Notas", "Estatus"];
    const rows = compromisosSemana.map(c =>
      [
        c.semanaInicio ? formatWeekRange(c.semanaInicio) : "",
        c.titulo,
        c.areaSolicitante,
        c.esExtemporaneo ? "Sí" : "No",
        (c.cuentas || []).join("|"),
        (c.canales || []).join("|"),
        c.dia,
        c.hora,
        c.tipo,
        c.patrocinador,
        (c.cms || []).join("|"),
        c.link,
        (c.testigos || []).map(t => `${t.canal}: ${t.url}`).join(" | "),
        c.notas,
        c.estatus
      ].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    navigator.clipboard.writeText(csv).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast("CSV copiado — pégalo en Google Sheets ✓");
    });
  };

  const sendWeeklyReminder = () => {
    const aprobados = compromisosSemana.filter(c => c.estatus !== "📥 Por revisar en junta" && c.estatus !== "⏸️ Reprogramado / Rechazado");
    const semTxt = selectedWeek === "ALL" ? "Todas las tareas registradas" : `Semana ${formatWeekRange(selectedWeek)}`;
    const lines = aprobados.map(c => {
      const menciones = (c.cms || []).map(cm => CM_TELEGRAM[cm] || cm).join(" ");
      return `• [${c.dia}${c.hora ? ` ${c.hora}` : ""}] ${(c.cuentas || []).join(", ")} (${(c.canales || []).join("/")}) — ${c.titulo} → ${(c.cms || []).join(", ")} ${menciones} ${c.estatus}`;
    }).join("\n");
    const msg = `📋 <b>Parrilla Comercial</b>\n<i>${semTxt}</i>\n\n${lines || "Sin compromisos aprobados en esta vista."}`;
    sendTelegram(msg);
    showToast("Resumen enviado a Telegram ✓");
  };

  const saveTelegramConfig = async () => {
    const { error } = await supabase.from("app_config").upsert({ clave: "telegram", valor: telegramInfo });
    if (error) {
      showToast("Error guardando configuración de Telegram", "error");
    } else {
      setShowTelegramModal(false);
      showToast("Telegram guardado en la nube ✓");
    }
  };

  const statsAuditoria = useMemo(() => {
    const base = compromisosSemana;
    const porArea = {};
    AREAS_SOLICITANTES.forEach(a => { porArea[a] = 0; });
    base.forEach(c => {
      const a = c.areaSolicitante || "Marketing";
      porArea[a] = (porArea[a] || 0) + 1;
    });
    const extemporaneos = base.filter(c => c.esExtemporaneo).length;
    const conProduccion = base.filter(c => c.requiereProduccion).length;
    const conTestigo = base.filter(c => (c.testigos || []).length > 0).length;

    const porCanal = {};
    CANALES.forEach(ca => { porCanal[ca] = 0; });
    base.forEach(c => {
      (c.canales || []).forEach(ca => { porCanal[ca] = (porCanal[ca] || 0) + 1; });
    });

    const resumenCM = {};
    CMS.forEach(cm => {
      const mine = base.filter(c => c.cms?.includes(cm));
      if (mine.length === 0) return;
      resumenCM[cm] = {
        total: mine.length,
        publicados: mine.filter(c => c.estatus === "✅ Publicado").length,
        pendientes: mine.filter(c => c.estatus === "⏳ Pendiente").length,
        sinMaterial: mine.filter(c => c.estatus === "❌ Sin material").length,
      };
    });

    return { porArea, extemporaneos, conProduccion, conTestigo, porCanal, resumenCM };
  }, [compromisosSemana]);

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  if (!role) {
    return (
      <LoginScreen
        onLogin={(r) => {
          sessionStorage.setItem("cc-role", r);
          setRole(r);
        }}
      />
    );
  }

  const estatusOptionsParaRol = isCM
    ? ["⏳ Pendiente", "🔄 En proceso", "✅ Publicado", "❌ Sin material"]
    : ESTATUS;

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FB", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#0F172A" }}>
      {/* TOAST */}
      {toast && (
        <div style={{
          position: "fixed", top: 16, right: 16, zIndex: 9999,
          background: toast.type === "error" ? "#CE1126" : "#002B5C",
          color: "#fff", padding: "10px 18px", borderRadius: 10,
          fontSize: 14, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,43,92,0.3)",
        }}>{toast.msg}</div>
      )}

      {/* CONFIRM DELETE */}
      {confirmDelete && isAdmin && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0, 27, 58, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998 }}>
          <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 32, maxWidth: 360, textAlign: "center", border: "1px solid #CBD5E1", boxShadow: "0 20px 40px rgba(0,43,92,0.2)" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>¿Eliminar registro?</div>
            <div style={{ color: "#475569", fontSize: 14, marginBottom: 24 }}>Se borrará de la base de datos compartida.</div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmDelete(null)} style={{ padding: "10px 24px", borderRadius: 8, border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#334155", cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
              <button onClick={() => handleDelete(confirmDelete)} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#CE1126", color: "#fff", cursor: "pointer", fontWeight: 700 }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DE SOLICITUD + TESTIGOS DE PUBLICACIÓN */}
      {detailItem && (
        <div onClick={() => setDetailItemId(null)} style={{ position: "fixed", inset: 0, background: "rgba(0, 27, 58, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9997, padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#FFFFFF", borderRadius: 16, maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto", border: "1px solid #CBD5E1", boxShadow: "0 24px 48px rgba(0,27,58,0.28)" }}>
            <div style={{ background: "#002B5C", color: "#FFFFFF", padding: "18px 24px", borderBottom: "3px solid #CE1126", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#FFFFFF", color: "#002B5C" }}>
                    {detailItem.areaSolicitante || "Marketing"}
                  </span>
                  {detailItem.semanaInicio && (
                    <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: "rgba(255,255,255,0.16)", color: "#E2E8F0" }}>
                      🗓️ Semana {formatWeekRange(detailItem.semanaInicio)}
                    </span>
                  )}
                  {detailItem.esExtemporaneo && (
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#CE1126", color: "#FFFFFF" }}>
                      🚨 Extemporáneo
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.25 }}>{detailItem.titulo}</div>
              </div>
              <button onClick={() => setDetailItemId(null)} style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#FFFFFF", width: 32, height: 32, borderRadius: 8, fontSize: 16, cursor: "pointer", flexShrink: 0 }}>✕</button>
            </div>

            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F8FAFC", padding: "12px 16px", borderRadius: 10, border: "1px solid #E2E8F0", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Estatus operativo</div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                    {isCM ? "Puedes actualizar el avance y subir links testigo abajo." : "Estado actual de ejecución."}
                  </div>
                </div>
                {(isAdmin || isCM) ? (
                  <select value={detailItem.estatus} onChange={e => updateEstatus(detailItem.id, e.target.value)}
                    style={{ background: "#FFFFFF", border: "1px solid #002B5C", color: "#002B5C", borderRadius: 8, padding: "7px 12px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                    {estatusOptionsParaRol.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                ) : (
                  <span style={{ background: "#E0E7FF", color: "#002B5C", padding: "6px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700 }}>
                    {detailItem.estatus}
                  </span>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 10, border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 4 }}>CUENTA(S)</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#002B5C" }}>{(detailItem.cuentas || []).join(" · ") || "—"}</div>
                </div>
                <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 10, border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 4 }}>CANAL(ES)</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{(detailItem.canales || []).join(" · ") || "—"}</div>
                </div>
                <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 10, border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 4 }}>DÍA / HORA / FORMATO</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    {detailItem.dia}{detailItem.hora ? ` · ${detailItem.hora}` : ""} · {detailItem.tipo}
                  </div>
                  {detailItem.fechasEspecificas?.length > 0 && (
                    <div style={{ fontSize: 11, color: "#002B5C", marginTop: 4 }}>
                      📅 {detailItem.fechasEspecificas.join(", ")}
                    </div>
                  )}
                </div>
                <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 10, border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 4 }}>MARCA / CM(S) ASIGNADOS</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{detailItem.patrocinador || "Interno"}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#CE1126", marginTop: 2 }}>
                    {(detailItem.cms || []).length > 0 ? detailItem.cms.join(" · ") : "Sin CM asignado"}
                  </div>
                </div>
              </div>

              {/* Brief estructurado */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#002B5C", textTransform: "uppercase" }}>📝 Brief y Copy de la Publicación</div>
                <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10, fontSize: 13, color: "#1E293B" }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C" }}>¿Qué se necesita?</div>
                    <div style={{ marginTop: 2, whiteSpace: "pre-wrap" }}>{detailItem.briefObjetivo || detailItem.notas || "Sin descripción especificada."}</div>
                  </div>
                  {detailItem.briefCopy && (
                    <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C" }}>Copy propuesto para el post:</div>
                      <div style={{ marginTop: 3, background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 6, padding: "8px 10px", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
                        {detailItem.briefCopy}
                      </div>
                    </div>
                  )}
                  {detailItem.briefCtaTags && (
                    <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C" }}>CTA / Menciones / Hashtags:</div>
                      <div style={{ marginTop: 2, fontWeight: 600 }}>{detailItem.briefCtaTags}</div>
                    </div>
                  )}
                  {detailItem.briefObjetivo && detailItem.notas && (
                    <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>Notas adicionales:</div>
                      <div style={{ marginTop: 2 }}>{detailItem.notas}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Gráficos alojados en la app (JPG/PNG/PDF) + Link externo */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#002B5C", textTransform: "uppercase" }}>
                    📎 Gráficos y Materiales ({(detailItem.archivos || []).length})
                  </div>
                  {!isCM && (
                    <label style={{ background: "#EFF6FF", border: "1px solid #93C5FD", color: "#002B5C", borderRadius: 6, padding: "4px 10px", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>
                      {uploadingFiles ? "Subiendo..." : "+ Adjuntar JPG/PNG/PDF"}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                        multiple
                        disabled={uploadingFiles}
                        onChange={async (e) => {
                          const uploaded = await uploadFilesToBucket(e.target.files);
                          if (uploaded.length > 0) {
                            const updated = { ...detailItem, archivos: [...(detailItem.archivos || []), ...uploaded] };
                            const { error } = await supabase.from("compromisos").update(toDB(updated)).eq("id", detailItem.id);
                            if (!error) {
                              setCompromisos(prev => prev.map(c => c.id === detailItem.id ? updated : c));
                            }
                          }
                          e.target.value = "";
                        }}
                        style={{ display: "none" }}
                      />
                    </label>
                  )}
                </div>

                {(detailItem.archivos || []).length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: 10, marginBottom: 10 }}>
                    {detailItem.archivos.map(file => {
                      const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
                      return (
                        <div key={file.id} style={{ border: "1px solid #CBD5E1", borderRadius: 10, padding: 8, background: "#F8FAFC", display: "flex", flexDirection: "column", gap: 6 }}>
                          {isPdf ? (
                            <div style={{ height: 96, background: "#FEE2E2", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>📄</div>
                          ) : (
                            <a href={file.url} target="_blank" rel="noreferrer">
                              <img src={file.url} alt={file.name} style={{ width: "100%", height: 96, objectFit: "cover", borderRadius: 6, background: "#E2E8F0" }} />
                            </a>
                          )}
                          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={file.name}>
                            {file.name}
                          </div>
                          <a
                            href={`${file.url}?download=${encodeURIComponent(file.name)}`}
                            target="_blank"
                            rel="noreferrer"
                            download={file.name}
                            style={{ background: "#002B5C", color: "#FFFFFF", textAlign: "center", borderRadius: 6, padding: "5px 8px", fontSize: 11.5, fontWeight: 700, textDecoration: "none" }}
                          >
                            ⬇️ Descargar / Ver
                          </a>
                        </div>
                      );
                    })}
                  </div>
                )}

                {detailItem.link ? (
                  <a href={detailItem.link} target="_blank" rel="noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#EFF6FF", border: "1px solid #93C5FD", color: "#002B5C", padding: "9px 14px", borderRadius: 8, fontSize: 12.5, fontWeight: 700, textDecoration: "none", wordBreak: "break-all" }}>
                    🔗 Carpeta externa: {detailItem.link}
                  </a>
                ) : (
                  (detailItem.archivos || []).length === 0 && (
                    <div style={{ fontSize: 13, color: "#64748B" }}>No se adjuntaron gráficos ni enlaces todavía.</div>
                  )
                )}
              </div>

              {detailItem.requiereProduccion && (
                <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#B45309", marginBottom: 8 }}>🎬 DETALLES DE PRODUCCIÓN BRANDED CONTENT</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12, color: "#334155" }}>
                    <div><b>Tipo:</b> {detailItem.prodTipo || "Video"}</div>
                    <div><b>Orientación:</b> {detailItem.prodFormato || "Vertical (9:16)"}</div>
                    <div><b>Duración/Cant:</b> {detailItem.prodDuracion || "—"}</div>
                    <div><b>Talento/Locación:</b> {detailItem.prodTalentoLocacion || "—"}</div>
                    <div><b>Entrega ideal:</b> {detailItem.fechaEntregaProduccion || "—"}</div>
                    <div><b>Autoriza:</b> {detailItem.clienteAutoriza || "—"}</div>
                    <div><b>Produce:</b> {detailItem.cmProduccion || "Por asignar"}</div>
                    <div><b>Estatus prod:</b> {detailItem.estatusProduccion || "—"}</div>
                  </div>
                  {detailItem.notasProduccion && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #FDE68A", fontSize: 12, color: "#78350F" }}>
                      <b>Notas producción:</b> {detailItem.notasProduccion}
                    </div>
                  )}
                </div>
              )}

              {/* TESTIGOS DE PUBLICACIÓN */}
              <div style={{ borderTop: "2px solid #E2E8F0", paddingTop: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#002B5C" }}>
                    ✅ Links Testigos de Publicación ({(detailItem.testigos || []).length})
                  </div>
                  <span style={{ fontSize: 11, color: "#64748B" }}>Disponible para CMs, Branded Content y Áreas</span>
                </div>

                {(detailItem.testigos || []).length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                    {detailItem.testigos.map(t => (
                      <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: 8, padding: "9px 12px", gap: 10 }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                            <span style={{ fontSize: 11, fontWeight: 700, background: "#166534", color: "#FFFFFF", padding: "1px 7px", borderRadius: 4 }}>
                              {t.canal}
                            </span>
                            <span style={{ fontSize: 11, color: "#475569" }}>Subido por {t.autor} · {t.fecha}</span>
                          </div>
                          <a href={t.url} target="_blank" rel="noreferrer" style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#002B5C", textDecoration: "underline", marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {t.url}
                          </a>
                          {t.nota && <div style={{ fontSize: 12, color: "#334155", marginTop: 2 }}>{t.nota}</div>}
                        </div>
                        {(isAdmin || isCM) && (
                          <button onClick={() => handleRemoveTestigo(t.id)} title="Quitar testigo" style={{ background: "none", border: "none", color: "#CE1126", cursor: "pointer", fontSize: 14, padding: 4 }}>✕</button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: "#64748B", background: "#F8FAFC", padding: "10px 12px", borderRadius: 8, border: "1px dashed #CBD5E1", marginBottom: 12 }}>
                    Aún no hay links testigos cargados para esta solicitud.
                  </div>
                )}

                <div style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C" }}>➕ AGREGAR LINK TESTIGO DE PUBLICACIÓN</div>
                  <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8 }}>
                    <select value={nuevoTestigoCanal} onChange={e => setNuevoTestigoCanal(e.target.value)}
                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 7, padding: "8px 10px", fontSize: 12, color: "#0F172A" }}>
                      <option value="">Canal...</option>
                      {(detailItem.canales?.length ? detailItem.canales : CANALES).map(ca => (
                        <option key={ca} value={ca}>{ca}</option>
                      ))}
                    </select>
                    <input value={nuevoTestigoUrl} onChange={e => setNuevoTestigoUrl(e.target.value)}
                      placeholder="https://x.com/Chivas/status/... o link de IG/FB/TikTok"
                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 7, padding: "8px 10px", fontSize: 12, color: "#0F172A" }} />
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input value={nuevoTestigoNota} onChange={e => setNuevoTestigoNota(e.target.value)}
                      placeholder="Comentario opcional (ej. Story 2 de 3, enlace de pauta...)"
                      style={{ flex: 1, background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 7, padding: "8px 10px", fontSize: 12, color: "#0F172A" }} />
                    <button onClick={handleAddTestigo} disabled={guardandoTestigo}
                      style={{ background: "#002B5C", border: "none", color: "#FFFFFF", borderRadius: 7, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                      {guardandoTestigo ? "Guardando..." : "Guardar testigo"}
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid #E2E8F0" }}>
                <div>
                  {(isAdmin || (isMKT && detailItem.estatus === "📥 Por revisar en junta")) && (
                    <button onClick={() => { const item = detailItem; setDetailItemId(null); handleEdit(item); }}
                      style={{ background: "#FFFFFF", border: "1px solid #002B5C", color: "#002B5C", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                      ✏️ Editar solicitud
                    </button>
                  )}
                </div>
                <button onClick={() => setDetailItemId(null)}
                  style={{ background: "#CE1126", border: "none", color: "#FFFFFF", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TELEGRAM MODAL */}
      {showTelegramModal && isAdmin && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0, 27, 58, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998 }}>
          <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 32, maxWidth: 440, width: "90%", border: "1px solid #CBD5E1", boxShadow: "0 20px 40px rgba(0,43,92,0.2)" }}>
            <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 6 }}>⚙️ Configurar Bot de Telegram</div>
            <div style={{ color: "#475569", fontSize: 13, marginBottom: 20, lineHeight: 1.5 }}>
              Se guarda en la nube para que funcione desde cualquier computadora.
            </div>
            {[
              ["Bot Token", "token", "1234567890:AAF..."],
              ["Chat ID del grupo de CMs", "chatId", "-100123456789"],
              ["Thread ID del tema en grupo (opcional)", "threadId", "Ej. 5 — si usas Temas en el grupo"],
              ["Chat IDs de Admins (DM de Rodrigo y Rick separados por coma)", "adminChatId", "Ej. 987654321, 123456789 — opcional"],
            ].map(([label, key, ph]) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "#002B5C", fontWeight: 600, marginBottom: 6 }}>{label}</div>
                <input value={telegramInfo[key] || ""} onChange={e => setTelegramInfo(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={ph} style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "10px 12px", color: "#0F172A", fontSize: 14, boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button onClick={() => setShowTelegramModal(false)} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#334155", cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
              <button onClick={saveTelegramConfig} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", background: "#CE1126", color: "#fff", cursor: "pointer", fontWeight: 700 }}>Guardar en nube</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AGREGAR PARTIDO O EFEMÉRIDE DE LA SEMANA */}
      {showEventoModal && isAdmin && (
        <div onClick={() => setShowEventoModal(false)} style={{ position: "fixed", inset: 0, background: "rgba(0, 27, 58, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998, padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#FFFFFF", borderRadius: 16, padding: 28, maxWidth: 440, width: "100%", border: "1px solid #CBD5E1", boxShadow: "0 20px 40px rgba(0,43,92,0.2)" }}>
            <div style={{ fontWeight: 800, fontSize: 19, color: "#002B5C", marginBottom: 4 }}>⚽ Partido / Efeméride de la Semana</div>
            <div style={{ color: "#475569", fontSize: 12.5, marginBottom: 18 }}>
              Semana activa: <b>{selectedWeek === "ALL" ? formatWeekRange(currentMonday) : formatWeekRange(selectedWeek)}</b>. Se mostrará fijado en el calendario para contextualizar ventanas y contratos en vivo.
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>TIPO DE EVENTO</div>
                  <select value={eventoForm.tipoEvento} onChange={e => setEventoForm(p => ({ ...p, tipoEvento: e.target.value }))}
                    style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A", fontWeight: 700 }}>
                    <option value="Partido">⚽ Partido oficial / amistoso</option>
                    <option value="Efeméride">🎂 Efeméride / Fecha clave</option>
                  </select>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>DÍA DE LA SEMANA</div>
                  <select value={eventoForm.dia} onChange={e => setEventoForm(p => ({ ...p, dia: e.target.value }))}
                    style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A", fontWeight: 700 }}>
                    {DIAS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {eventoForm.tipoEvento === "Partido" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>CUENTA / EQUIPO</div>
                    <select value={eventoForm.equipo} onChange={e => {
                      const val = e.target.value;
                      setEventoForm(p => ({
                        ...p,
                        equipo: val,
                        sede: val === "Estadio AKRON" ? "Estadio AKRON" : p.sede
                      }));
                    }}
                      style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A", fontWeight: 700 }}>
                      <option value="Chivas">Chivas (Varonil)</option>
                      <option value="Chivas Femenil">Chivas Femenil</option>
                      <option value="Tapatío">Tapatío</option>
                      <option value="Estadio AKRON">Estadio AKRON (Partido / Evento)</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>SEDE</div>
                    <select value={eventoForm.sede} onChange={e => setEventoForm(p => ({ ...p, sede: e.target.value }))}
                      style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A" }}>
                      <option value="Local (AKRON)">Local (Estadio AKRON)</option>
                      <option value="Visita">Visita</option>
                      <option value="Estadio AKRON">Estadio AKRON (Concierto / Evento)</option>
                      <option value="Sede alterna">Sede alterna</option>
                    </select>
                  </div>
                  {(eventoForm.sede || "").includes("AKRON") && eventoForm.equipo !== "Estadio AKRON" && (
                    <div style={{ gridColumn: "1/-1", fontSize: 11.5, color: "#002B5C", background: "#EFF6FF", padding: "6px 10px", borderRadius: 6, border: "1px solid #BFDBFE" }}>
                      🏟️ Al ser en el <b>Estadio AKRON</b>, se vinculará automáticamente también con la cuenta <b>Estadio AKRON</b>.
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: eventoForm.tipoEvento === "Partido" ? "1fr 115px" : "1fr", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>
                    {eventoForm.tipoEvento === "Partido"
                      ? (eventoForm.equipo === "Estadio AKRON" ? "PARTIDO O EVENTO EN ESTADIO *" : "RIVAL / TORNEO *")
                      : "TÍTULO DE LA EFEMÉRIDE *"}
                  </div>
                  <input
                    value={eventoForm.rivalOTitulo}
                    onChange={e => setEventoForm(p => ({ ...p, rivalOTitulo: e.target.value }))}
                    placeholder={
                      eventoForm.tipoEvento === "Partido"
                        ? (eventoForm.equipo === "Estadio AKRON" ? "Ej. Concierto Shakira / Selección Mexicana" : "Ej. Rayadas (Semifinal Ida)")
                        : "Ej. Aniversario Estadio AKRON / Cumpleaños jugador"
                    }
                    style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A" }}
                  />
                </div>
                {eventoForm.tipoEvento === "Partido" && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", marginBottom: 5 }}>HORA</div>
                    <input
                      type="time"
                      value={eventoForm.hora}
                      onChange={e => setEventoForm(p => ({ ...p, hora: e.target.value }))}
                      style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 10px", fontSize: 13, color: "#0F172A" }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
              <button onClick={() => setShowEventoModal(false)} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "1px solid #CBD5E1", background: "#F8FAFC", color: "#334155", cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
              <button onClick={handleAddEvento} disabled={savingEvento} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", background: "#CE1126", color: "#FFFFFF", cursor: "pointer", fontWeight: 800 }}>
                {savingEvento ? "Guardando..." : "Fijar en calendario"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={{ background: "#002B5C", borderBottom: "3px solid #CE1126", padding: "0 24px" }}>
        <div style={{ maxWidth: 1260, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 64, flexWrap: "wrap", gap: 10, padding: "8px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#CE1126", border: "2px solid #FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>⚽</div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.3px", color: "#FFFFFF" }}>Branded Content · Chivas</span>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: isAdmin ? "#CE1126" : "#FFFFFF", color: isAdmin ? "#FFFFFF" : "#002B5C", textTransform: "uppercase" }}>
                  {isAdmin ? "Admin BC" : isCM ? "Vista CM" : "Solicitante"}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#CBD5E1" }}>
                {selectedWeek === "ALL" ? `Todas las tareas (${compromisos.length})` : `Semana ${formatWeekRange(selectedWeek)}`} · En vivo
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {porRevisar.length > 0 && (
              <button onClick={() => { setView("tabla"); setOcultarCompletados(false); setFiltros(p => ({ ...p, estatus: "📥 Por revisar en junta" })); }}
                style={{ background: "#FFFFFF", border: "1px solid #FFFFFF", color: "#002B5C", fontSize: 12, fontWeight: 700, padding: "5px 11px", borderRadius: 20, cursor: "pointer" }}>
                📥 {porRevisar.length} para junta
              </button>
            )}
            {pendientes.length > 0 && (
              <div style={{ background: "#CE1126", color: "#FFFFFF", fontSize: 12, fontWeight: 700, padding: "5px 11px", borderRadius: 20 }}>
                ⏳ {pendientes.length} activo{pendientes.length > 1 ? "s" : ""}
              </div>
            )}
            {isAdmin && (
              <>
                <button onClick={() => setShowTelegramModal(true)} style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.28)", color: "#FFFFFF", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>
                  📨 Bot TG
                </button>
                <button onClick={sendWeeklyReminder} style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.28)", color: "#FFFFFF", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>
                  📢 Resumen TG
                </button>
              </>
            )}
            {isAdmin && (
              <button onClick={exportCSV} style={{ background: copied ? "#16A34A" : "rgba(255,255,255,0.12)", border: `1px solid ${copied ? "#16A34A" : "rgba(255,255,255,0.28)"}`, color: "#FFFFFF", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>
                {copied ? "✓ Copiado" : "📋 CSV"}
              </button>
            )}
            <button onClick={() => { sessionStorage.removeItem("cc-role"); setRole(null); }}
              style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.25)", color: "#CBD5E1", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 12 }}>
              Salir
            </button>
          </div>
        </div>
      </div>

      {/* BARRA RÁPIDA DE SEMÁFORO DE LA SEMANA */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1260, margin: "0 auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#002B5C", textTransform: "uppercase", letterSpacing: 0.5, marginRight: 4 }}>
            🚦 Semáforo activo:
          </span>
          {CUENTAS.map(cu => {
            const st = semaforo[cu] || "verde";
            const meta = SEMAFORO_META[st];
            return (
              <div key={cu} style={{ display: "flex", alignItems: "center", gap: 6, background: "#F8FAFC", border: `1px solid ${meta.border}`, borderRadius: 8, padding: "4px 10px" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#0F172A" }}>{cu}</span>
                {isAdmin ? (
                  <select
                    value={st}
                    onChange={e => updateSemaforo(cu, e.target.value)}
                    style={{ background: meta.bg, color: meta.text, border: "none", borderRadius: 6, padding: "2px 6px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                  >
                    <option value="verde">🟢 Verde</option>
                    <option value="amarillo">🟡 Amarillo</option>
                    <option value="rojo">🔴 Rojo</option>
                  </select>
                ) : (
                  <span style={{ background: meta.bg, color: meta.text, borderRadius: 6, padding: "2px 7px", fontSize: 11, fontWeight: 700 }}>
                    {meta.short}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* NAV + SELECTOR GLOBAL DE SEMANA + BOTÓN VER TODAS LAS TAREAS */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", padding: "0 24px", boxShadow: "0 2px 6px rgba(0,43,92,0.04)" }}>
        <div style={{ maxWidth: 1260, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", gap: 2, overflowX: "auto" }}>
            {[
              ["calendario", "🗓️ Calendario (Drag & Drop)"],
              ["tabla", "📋 Lista & Junta"],
              ["semaforo", "🚦 Cupos & Reglas"],
              ...(!isCM ? [["form", editId ? "✏️ Editar Solicitud" : (isAdmin ? "➕ Nuevo Compromiso" : "➕ Solicitar Espacio")]] : []),
              ...(isAdmin ? [["resumen", "📊 Auditoría & Métricas"]] : [])
            ].map(([v, label]) => (
              <button key={v} onClick={() => { setView(v); if (v !== "form") { setForm({ ...emptyForm, semanaInicio: selectedWeek === "ALL" ? currentMonday : selectedWeek }); setEditId(null); } }}
                style={{ padding: "14px 16px", background: "transparent", border: "none", color: view === v ? "#CE1126" : "#475569", fontWeight: view === v ? 800 : 600, fontSize: 13.5, cursor: "pointer", borderBottom: view === v ? "3px solid #CE1126" : "3px solid transparent", whiteSpace: "nowrap" }}>
                {label}
              </button>
            ))}
          </div>

          {/* Selector de Semana + Botón directo "Ver todas las tareas" */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", flexWrap: "wrap" }}>
            <button
              onClick={() => setSelectedWeek(selectedWeek === "ALL" ? currentMonday : "ALL")}
              style={{
                background: selectedWeek === "ALL" ? "#002B5C" : "#FFFFFF",
                border: "1px solid #002B5C",
                color: selectedWeek === "ALL" ? "#FFFFFF" : "#002B5C",
                borderRadius: 8, padding: "6px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer"
              }}
            >
              {selectedWeek === "ALL" ? `✓ Viendo todas (${compromisos.length})` : `📚 Ver todas (${compromisos.length})`}
            </button>

            <select
              value={selectedWeek}
              onChange={e => setSelectedWeek(e.target.value)}
              style={{ background: "#EFF6FF", border: "1px solid #93C5FD", color: "#002B5C", fontWeight: 700, borderRadius: 8, padding: "6px 10px", fontSize: 12, cursor: "pointer" }}
            >
              {weekOptions.map(w => (
                <option key={w.mondayISO} value={w.mondayISO}>{w.label}</option>
              ))}
              <option value="ALL">📚 Todas las semanas (Histórico completo)</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1260, margin: "0 auto", padding: 24 }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#64748B" }}>Cargando base de datos en vivo...</div>
        ) : (
          <>
            {/* BARRA DE FILTROS COMPARTIDA PARA LISTA Y CALENDARIO */}
            {(view === "tabla" || view === "calendario") && (
              <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
                {[
                  ["cuenta", "Cuenta", CUENTAS],
                  ["canal", "Canal", CANALES],
                  ["area", "Área", AREAS_SOLICITANTES],
                  ...(!isMKT ? [["cm", "CM", CMS]] : []),
                  ["estatus", "Estatus", ESTATUS]
                ].map(([k, label, opts]) => (
                  <select key={k} value={filtros[k]} onChange={e => setFiltros(p => ({ ...p, [k]: e.target.value }))}
                    style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: filtros[k] ? "#002B5C" : "#475569", fontWeight: filtros[k] ? 700 : 500, borderRadius: 8, padding: "8px 12px", fontSize: 13, cursor: "pointer" }}>
                    <option value="">{label}: Todos</option>
                    {opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ))}

                <button
                  onClick={() => setOcultarCompletados(v => !v)}
                  style={{
                    background: ocultarCompletados ? "#EFF6FF" : "#F0FDF4",
                    border: `1px solid ${ocultarCompletados ? "#93C5FD" : "#86EFAC"}`,
                    color: ocultarCompletados ? "#002B5C" : "#166534",
                    borderRadius: 8, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer"
                  }}
                >
                  {ocultarCompletados
                    ? `👁️ Ocultando publicados (${realizadosSemana.length})`
                    : `✅ Mostrando publicados (${realizadosSemana.length})`}
                </button>

                {(filtros.cuenta || filtros.canal || filtros.area || filtros.cm || filtros.estatus) && (
                  <button onClick={() => setFiltros({ cuenta: "", canal: "", cm: "", area: "", estatus: "" })}
                    style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#475569", borderRadius: 8, padding: "8px 12px", fontSize: 13, cursor: "pointer" }}>
                    ✕ Limpiar
                  </button>
                )}

                {!isCM && (
                  <button onClick={() => { setForm({ ...emptyForm, semanaInicio: selectedWeek === "ALL" ? currentMonday : selectedWeek }); setEditId(null); setView("form"); }}
                    style={{ marginLeft: "auto", background: "#CE1126", border: "none", color: "#fff", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                    {isAdmin ? "+ Agregar compromiso" : "+ Nueva solicitud"}
                  </button>
                )}
              </div>
            )}

            {/* ─── VISTA 1: LISTA & JUNTA ─── */}
            {view === "tabla" && (
              <div>
                {filtered.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "70px 20px", background: "#FFFFFF", borderRadius: 14, border: "1px solid #E2E8F0", color: "#64748B" }}>
                    <div style={{ fontSize: 44, marginBottom: 10 }}>📭</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#002B5C" }}>
                      Sin pendientes visibles en esta vista
                    </div>
                    <div style={{ fontSize: 13, marginTop: 6 }}>
                      {realizadosSemana.length > 0 && ocultarCompletados
                        ? `Hay ${realizadosSemana.length} publicación(es) ya cumplida(s) oculta(s). Haz clic en "Ocultando publicados" arriba para verlas.`
                        : "Cambia la semana arriba, haz clic en 'Ver todas' o registra una nueva solicitud."}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {DIAS.map((dia, idx) => {
                      const diaCompromisos = filtered.filter(c => {
                        const diasDeFechas = (c.fechasEspecificas || []).map(fd => {
                          const dt = new Date(fd + "T12:00:00");
                          return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][dt.getDay()];
                        });
                        return (
                          c.dia === dia ||
                          diasDeFechas.includes(dia) ||
                          c.recurrencia === "Diario" ||
                          (c.recurrencia === "Personalizado" && c.diasPersonalizados?.includes(dia))
                        );
                      });
                      if (diaCompromisos.length === 0) return null;
                      const fechaCol = formatDayColumnDate(selectedWeek, idx);
                      return (
                        <div key={dia}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8, paddingLeft: 4 }}>
                            <span style={{ fontSize: 12, fontWeight: 800, color: "#002B5C", textTransform: "uppercase", letterSpacing: 1 }}>
                              {dia} {fechaCol ? `· ${fechaCol}` : ""}
                            </span>
                            {eventosSemanaActiva.filter(ev => ev.dia === dia).map(ev => (
                              <span key={ev.id} style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "2px 9px",
                                borderRadius: 20,
                                background: ev.tipoEvento === "Partido" ? "#FEE2E2" : "#DBEAFE",
                                color: ev.tipoEvento === "Partido" ? "#CE1126" : "#002B5C",
                                border: `1px solid ${ev.tipoEvento === "Partido" ? "#FCA5A5" : "#93C5FD"}`
                              }}>
                                {ev.tipoEvento === "Partido"
                                  ? `⚽ ${ev.equipo} ${/^vs\.?\s/i.test(ev.rivalOTitulo.trim()) ? ev.rivalOTitulo : `vs ${ev.rivalOTitulo}`}${ev.hora ? ` (${ev.hora})` : ""}${ev.sede ? ` · ${ev.sede}` : ""}`
                                  : `🎂 Efeméride: ${ev.rivalOTitulo}${ev.sede ? ` · ${ev.sede}` : ""}`}
                              </span>
                            ))}
                          </div>
                          {diaCompromisos.map(c => {
                            const firstCuenta = c.cuentas?.[0] || "";
                            const col = COLORES_CUENTA[firstCuenta] || { bg: "#FFFFFF", accent: "#002B5C", light: "#F8FAFC" };
                            const isJunta = c.estatus === "📥 Por revisar en junta";
                            const numTestigos = (c.testigos || []).length;
                              const numArchivos = (c.archivos || []).length;
                            return (
                              <div
                                key={c.id}
                                onClick={() => setDetailItemId(c.id)}
                                style={{ background: isJunta ? "#EFF6FF" : "#FFFFFF", border: `1px solid ${isJunta ? "#93C5FD" : "#E2E8F0"}`, boxShadow: "0 2px 8px rgba(0,43,92,0.05)", borderRadius: 12, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 16, cursor: "pointer" }}
                              >
                                <div style={{ width: 4, height: 56, borderRadius: 4, background: isJunta ? "#002B5C" : col.accent, flexShrink: 0 }} />
                                <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px 16px", alignItems: "center" }}>
                                  <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                    <span style={{ fontWeight: 800, fontSize: 15, color: "#0F172A" }}>{c.titulo}</span>
                                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#E0E7FF", color: "#002B5C" }}>
                                      {c.areaSolicitante || "Marketing"}
                                    </span>
                                    {selectedWeek === "ALL" && c.semanaInicio && (
                                      <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: "#F1F5F9", color: "#475569" }}>
                                        🗓️ {formatWeekRange(c.semanaInicio)}
                                      </span>
                                    )}
                                    {c.esExtemporaneo && (
                                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#CE1126", color: "#FFFFFF" }}>
                                        🚨 Extemporáneo
                                      </span>
                                    )}
                                    {numArchivos > 0 && (
                                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#EFF6FF", color: "#002B5C", border: "1px solid #93C5FD" }}>
                                        📎 {numArchivos} gráfico{numArchivos > 1 ? "s" : ""}
                                      </span>
                                    )}
                                    {numTestigos > 0 && (
                                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#DCFCE7", color: "#166534", border: "1px solid #86EFAC" }}>
                                        ✅ {numTestigos} testigo{numTestigos > 1 ? "s" : ""}
                                      </span>
                                    )}
                                  </div>

                                  <div>
                                    <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 2 }}>CUENTA(S)</div>
                                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                                      {(c.cuentas || []).map((cu, i) => (
                                        <span key={cu} style={{ color: COLORES_CUENTA[cu]?.accent || col.accent }}>
                                          {cu}{i < c.cuentas.length - 1 ? <span style={{ color: "#CBD5E1" }}> · </span> : ""}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 2 }}>CANAL(ES)</div>
                                    <div style={{ fontSize: 12, fontWeight: 600, color: "#1E293B" }}>
                                      {(c.canales || []).length > 0 ? c.canales.join(" · ") : <span style={{ color: "#94A3B8" }}>Sin especificar</span>}
                                    </div>
                                  </div>

                                  <div>
                                    <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 2 }}>FORMATO / HORA</div>
                                    <div style={{ fontWeight: 600, fontSize: 13 }}>{c.hora ? `${c.hora} · ` : ""}{c.tipo}</div>
                                    {recurrenciaLabel(c) && <div style={{ marginTop: 2, fontSize: 11, color: "#002B5C", fontWeight: 600 }}>{recurrenciaLabel(c)}</div>}
                                  </div>

                                  <div>
                                    <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 2 }}>MARCA / CM(S)</div>
                                    <div style={{ fontSize: 12, color: "#475569" }}>{c.patrocinador || "Interno"}</div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: "#002B5C" }}>
                                      {(c.cms || []).length > 0 ? c.cms.join(" · ") : <span style={{ color: "#D97706" }}>Sin CM asignado</span>}
                                    </div>
                                  </div>

                                  <div style={{ gridColumn: "1/-1", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", paddingTop: 2 }}>
                                    <span style={{ fontSize: 12, color: "#002B5C", fontWeight: 700 }}>
                                      🔍 Ver detalle y testigos →
                                    </span>
                                    {c.link && (
                                      <a href={c.link} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ fontSize: 12, color: "#CE1126", fontWeight: 700, textDecoration: "underline" }}>
                                        📂 Abrir recursos
                                      </a>
                                    )}
                                  </div>

                                  {c.requiereProduccion && (
                                    <div style={{ gridColumn: "1/-1", background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 8, padding: "8px 12px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                                      <span style={{ fontSize: 11, fontWeight: 700, color: "#B45309" }}>🎬 PRODUCCIÓN: {c.prodTipo || "Video"} · {c.prodFormato || "Vertical (9:16)"}{c.prodDuracion ? ` (${c.prodDuracion})` : ""}</span>
                                      {c.prodTalentoLocacion && <span style={{ fontSize: 11, color: "#334155" }}>🏟️ {c.prodTalentoLocacion}</span>}
                                      {c.cmProduccion && <span style={{ fontSize: 11, color: "#334155" }}>👷 {c.cmProduccion}</span>}
                                      {c.estatusProduccion && <span style={{ fontSize: 11, fontWeight: 700, color: "#B45309" }}>{c.estatusProduccion}</span>}
                                    </div>
                                  )}
                                </div>

                                <div onClick={e => e.stopPropagation()} style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
                                  {(isAdmin || isCM) ? (
                                    <select value={c.estatus} onChange={e => updateEstatus(c.id, e.target.value)}
                                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: c.estatus === "✅ Publicado" ? "#166534" : c.estatus === "📥 Por revisar en junta" ? "#002B5C" : "#B45309", borderRadius: 6, padding: "5px 8px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>
                                      {estatusOptionsParaRol.map(e => <option key={e} value={e}>{e}</option>)}
                                    </select>
                                  ) : (
                                    <span style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#002B5C", borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 600 }}>
                                      {c.estatus}
                                    </span>
                                  )}

                                  <div style={{ display: "flex", gap: 6 }}>
                                    <button onClick={() => setDetailItemId(c.id)} title="Ver detalle y subir testigos"
                                      style={{ background: "#EFF6FF", border: "1px solid #93C5FD", color: "#002B5C", borderRadius: 6, padding: "4px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                                      🔗 {numTestigos}
                                    </button>
                                    {(isAdmin || (isMKT && c.estatus === "📥 Por revisar en junta")) && (
                                      <button onClick={() => handleEdit(c)} title="Editar" style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#002B5C", borderRadius: 6, padding: "4px 9px", fontSize: 12, cursor: "pointer" }}>✏️</button>
                                    )}
                                    {isAdmin && (
                                      <button onClick={() => setConfirmDelete(c.id)} title="Eliminar" style={{ background: "#FFF5F5", border: "1px solid #FECACA", color: "#CE1126", borderRadius: 6, padding: "4px 9px", fontSize: 12, cursor: "pointer" }}>🗑️</button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ─── VISTA 2: CALENDARIO SEMANAL ESTILO CLICKUP CON DRAG & DROP ─── */}
            {view === "calendario" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 18, color: "#002B5C" }}>
                      🗓️ Tablero Semanal · {selectedWeek === "ALL" ? "Todas las semanas" : formatWeekRange(selectedWeek)}
                    </div>
                    <div style={{ fontSize: 12, color: "#475569" }}>
                      {isCM
                        ? "Haz clic en cualquier tarjeta para ver el brief, abrir recursos o subir links testigo."
                        : "Arrastra y suelta (Drag & Drop) cualquier tarjeta entre columnas para reacomodar días en la junta del lunes."}
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => setShowEventoModal(true)}
                      style={{ background: "#002B5C", border: "none", color: "#FFFFFF", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                    >
                      ⚽ + Partido / Efeméride
                    </button>
                  )}
                </div>

                {/* Grid horizontal de 7 columnas (Lunes a Domingo) */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(175px, 1fr))", gap: 10, overflowX: "auto", paddingBottom: 12, alignItems: "start" }}>
                  {DIAS.map((dia, idx) => {
                    const colItems = filtered.filter(c => {
                      const diasDeFechas = (c.fechasEspecificas || []).map(fd => {
                        const dt = new Date(fd + "T12:00:00");
                        return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][dt.getDay()];
                      });
                      return (
                        c.dia === dia ||
                        diasDeFechas.includes(dia) ||
                        c.recurrencia === "Diario" ||
                        (c.recurrencia === "Personalizado" && c.diasPersonalizados?.includes(dia))
                      );
                    });
                    const fechaStr = formatDayColumnDate(selectedWeek, idx);
                    const isOver = dragOverDia === dia;

                    return (
                      <div
                        key={dia}
                        onDragOver={e => {
                          if (isCM) return;
                          e.preventDefault();
                          if (dragOverDia !== dia) setDragOverDia(dia);
                        }}
                        onDragLeave={() => {
                          if (dragOverDia === dia) setDragOverDia(null);
                        }}
                        onDrop={e => {
                          e.preventDefault();
                          handleDropOnDay(dia);
                        }}
                        style={{
                          background: isOver ? "#EFF6FF" : "#FFFFFF",
                          border: isOver ? "2px dashed #CE1126" : "1px solid #CBD5E1",
                          borderRadius: 12,
                          minHeight: 460,
                          display: "flex",
                          flexDirection: "column",
                          boxShadow: "0 2px 6px rgba(0,43,92,0.04)",
                          transition: "all 0.15s"
                        }}
                      >
                        {/* Cabecera de columna */}
                        <div style={{ background: "#002B5C", color: "#FFFFFF", padding: "10px 12px", borderRadius: "11px 11px 0 0", borderBottom: "2px solid #CE1126", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13 }}>{dia}</div>
                            {fechaStr && <div style={{ fontSize: 10, color: "#CBD5E1" }}>{fechaStr}</div>}
                          </div>
                          <span style={{ background: "rgba(255,255,255,0.18)", color: "#FFFFFF", fontSize: 11, fontWeight: 800, padding: "2px 7px", borderRadius: 12 }}>
                            {colItems.length}
                          </span>
                        </div>

                        {/* Contexto del día: Partidos (Varonil/Femenil/Tapatío) y Efemérides */}
                        {(() => {
                          const dayEvents = eventosSemanaActiva.filter(ev => ev.dia === dia);
                          if (dayEvents.length === 0) return null;
                          return (
                            <div style={{ padding: "8px 8px 0 8px", display: "flex", flexDirection: "column", gap: 5 }}>
                              {dayEvents.map(ev => {
                                const isMatch = ev.tipoEvento === "Partido";
                                return (
                                  <div key={ev.id} style={{
                                    background: isMatch ? "#FEF2F2" : "#EFF6FF",
                                    border: `1px solid ${isMatch ? "#FCA5A5" : "#93C5FD"}`,
                                    borderRadius: 8,
                                    padding: "6px 8px",
                                    fontSize: 11,
                                    position: "relative"
                                  }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 4 }}>
                                      <span style={{ fontWeight: 800, color: isMatch ? "#CE1126" : "#002B5C" }}>
                                        {isMatch ? `⚽ ${ev.equipo}` : "🎂 Efeméride"}
                                      </span>
                                      {isAdmin && (
                                        <button onClick={() => handleDeleteEvento(ev.id)} title="Quitar evento" style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: 11, lineHeight: 1 }}>✕</button>
                                      )}
                                    </div>
                                    <div style={{ fontWeight: 700, color: "#0F172A", marginTop: 1 }}>
                                      {isMatch
                                        ? (/^vs\.?\s/i.test(ev.rivalOTitulo.trim()) ? ev.rivalOTitulo : `vs ${ev.rivalOTitulo}`)
                                        : ev.rivalOTitulo}
                                    </div>
                                    {(ev.hora || ev.sede) && (
                                      <div style={{ fontSize: 10, color: isMatch ? "#7F1D1D" : "#1E3A8A", marginTop: 2 }}>
                                        {ev.hora ? `🕒 ${ev.hora}` : ""}{ev.hora && ev.sede ? " · " : ""}{ev.sede || ""}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}

                        {/* Tarjetas dentro del día */}
                        <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                          {colItems.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "32px 8px", color: "#94A3B8", fontSize: 11, border: "1px dashed #E2E8F0", borderRadius: 8 }}>
                              {isOver ? "Soltar aquí" : "Sin publicaciones"}
                            </div>
                          ) : (
                            colItems.map(c => {
                              const firstCuenta = c.cuentas?.[0] || "";
                              const col = COLORES_CUENTA[firstCuenta] || { accent: "#002B5C", light: "#F8FAFC" };
                              const isJunta = c.estatus === "📥 Por revisar en junta";
                              const numTestigos = (c.testigos || []).length;
                              const numArchivos = (c.archivos || []).length;

                              return (
                                <div
                                  key={`${dia}-${c.id}`}
                                  draggable={!isCM}
                                  onDragStart={() => setDraggedId(c.id)}
                                  onDragEnd={() => { setDraggedId(null); setDragOverDia(null); }}
                                  onClick={() => setDetailItemId(c.id)}
                                  style={{
                                    background: isJunta ? "#EFF6FF" : "#F8FAFC",
                                    border: `1px solid ${isJunta ? "#93C5FD" : "#E2E8F0"}`,
                                    borderLeft: `4px solid ${isJunta ? "#002B5C" : col.accent}`,
                                    borderRadius: 9,
                                    padding: "9px 10px",
                                    cursor: isCM ? "pointer" : "grab",
                                    opacity: draggedId === c.id ? 0.45 : 1,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                                  }}
                                >
                                  {/* Badges superiores */}
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, marginBottom: 4, flexWrap: "wrap" }}>
                                    <span style={{ fontSize: 10, fontWeight: 800, color: col.accent }}>
                                      {(c.cuentas || []).join(" · ")}
                                    </span>
                                    {c.esExtemporaneo && (
                                      <span style={{ fontSize: 9, fontWeight: 800, background: "#CE1126", color: "#FFFFFF", padding: "1px 5px", borderRadius: 4 }}>
                                        URGENTE
                                      </span>
                                    )}
                                  </div>

                                  {/* Título */}
                                  <div style={{ fontWeight: 800, fontSize: 12.5, color: "#0F172A", lineHeight: 1.3, marginBottom: 5 }}>
                                    {c.titulo}
                                  </div>

                                  {/* Canales y hora */}
                                  <div style={{ fontSize: 10.5, color: "#475569", marginBottom: 5 }}>
                                    {c.hora ? `🕒 ${c.hora} · ` : ""}{(c.canales || []).join(", ")}
                                  </div>

                                  {/* Área y Producción */}
                                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, background: "#E0E7FF", color: "#002B5C", padding: "1px 6px", borderRadius: 4 }}>
                                      {c.areaSolicitante || "MKT"}
                                    </span>
                                    {c.requiereProduccion && (
                                      <span style={{ fontSize: 10, fontWeight: 700, background: "#FEF3C7", color: "#B45309", padding: "1px 6px", borderRadius: 4 }}>
                                        🎬 Prod
                                      </span>
                                    )}
                                    {numArchivos > 0 && (
                                      <span style={{ fontSize: 10, fontWeight: 700, background: "#EFF6FF", color: "#002B5C", padding: "1px 6px", borderRadius: 4 }}>
                                        📎 {numArchivos}
                                      </span>
                                    )}
                                    {numTestigos > 0 && (
                                      <span style={{ fontSize: 10, fontWeight: 700, background: "#DCFCE7", color: "#166534", padding: "1px 6px", borderRadius: 4 }}>
                                        🔗 {numTestigos}
                                      </span>
                                    )}
                                  </div>

                                  {/* Pie de tarjeta: CM + Estatus */}
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 5, borderTop: "1px solid #E2E8F0", fontSize: 10.5 }}>
                                    <span style={{ fontWeight: 700, color: "#002B5C" }}>
                                      {(c.cms || []).length > 0 ? c.cms.join(", ") : "Sin CM"}
                                    </span>
                                    <span style={{ color: c.estatus === "✅ Publicado" ? "#166534" : isJunta ? "#002B5C" : "#B45309", fontWeight: 700 }}>
                                      {c.estatus.split(" ")[0]}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ─── VISTA 3: TABLERO DE CUPOS Y CONFIGURADOR DE REGLAS (ADMIN) ─── */}
            {view === "semaforo" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 20, color: "#002B5C" }}>
                      Tablero de Ventanas Disponibles · {selectedWeek === "ALL" ? "Global" : formatWeekRange(selectedWeek)}
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                      Visualiza cuántos espacios quedan libres por cuenta y canal según el semáforo activo.
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {DIAS.map(d => (
                      <button key={d} onClick={() => setCuposDia(d)}
                        style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${cuposDia === d ? "#CE1126" : "#CBD5E1"}`, background: cuposDia === d ? "#CE1126" : "#FFFFFF", color: cuposDia === d ? "#FFFFFF" : "#334155", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: 16 }}>
                  {CUENTAS.map(cu => {
                    const st = semaforo[cu] || "verde";
                    const meta = SEMAFORO_META[st];
                    const canalesCuenta = CANALES_POR_CUENTA[cu] || [];
                    const col = COLORES_CUENTA[cu] || { accent: "#CE1126" };
                    return (
                      <div key={cu} style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 14, padding: 18, boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #E2E8F0", gap: 6, flexWrap: "wrap" }}>
                          <div style={{ fontWeight: 800, fontSize: 15, color: col.accent }}>{cu}</div>
                          {eventosSemanaActiva.some(ev => ev.dia === cuposDia && eventAppliesToAccount(ev, cu)) ? (
                            <span style={{ background: "#FEE2E2", border: "1px solid #FCA5A5", color: "#CE1126", fontSize: 11, fontWeight: 800, padding: "3px 9px", borderRadius: 20 }}>
                              ⚽ Regla Día de Partido
                            </span>
                          ) : (
                            <span style={{ background: meta.bg, border: `1px solid ${meta.border}`, color: meta.text, fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20 }}>
                              {meta.label}
                            </span>
                          )}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {canalesCuenta.map(ca => {
                            const { usados, max } = getOcupacion(cu, ca, cuposDia);
                            const bloqueado = max === 0;
                            const lleno = !bloqueado && usados >= max;
                            return (
                              <div key={ca} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F8FAFC", padding: "8px 12px", borderRadius: 8, border: `1px solid ${bloqueado ? "#FECACA" : lleno ? "#FDE68A" : "#E2E8F0"}` }}>
                                <span style={{ fontSize: 13, color: bloqueado ? "#94A3B8" : "#0F172A", textDecoration: bloqueado ? "line-through" : "none" }}>{ca}</span>
                                {bloqueado ? (
                                  <span style={{ fontSize: 11, fontWeight: 700, color: "#CE1126" }}>⛔ Bloqueado (0)</span>
                                ) : (
                                  <span style={{ fontSize: 12, fontWeight: 700, color: lleno ? "#D97706" : "#16A34A" }}>
                                    {usados} / {max} {lleno ? "(Lleno)" : "libres"}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* PANEL DE CONFIGURACIÓN DE CUPOS MÁXIMOS (SOLO ADMIN) */}
                {isAdmin && (
                  <div style={{ marginTop: 32, background: "#FFFFFF", border: "1px solid #93C5FD", borderRadius: 16, padding: 24, boxShadow: "0 4px 16px rgba(0,43,92,0.06)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 18, color: "#002B5C" }}>
                          ⚙️ Configurar Máximo de Publicaciones por Cuenta y Semáforo (Admin)
                        </div>
                        <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                          Ajusta aquí cuántas publicaciones diarias permite cada canal en Verde, Amarillo o Rojo sin editar código. Pon <b>0</b> para bloquear el canal.
                        </div>
                        <div style={{ fontSize: 11.5, color: "#002B5C", background: "#EFF6FF", padding: "5px 10px", borderRadius: 6, marginTop: 6, display: "inline-block" }}>
                          🕒 <b>Próxima fase (Mediano plazo):</b> Bloqueo por franjas horarias / Prime Time según métricas de rendimiento.
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <select
                          value={editQuotaAccount}
                          onChange={e => setEditQuotaAccount(e.target.value)}
                          style={{ background: "#EFF6FF", border: "1px solid #002B5C", color: "#002B5C", fontWeight: 800, borderRadius: 8, padding: "8px 14px", fontSize: 13 }}
                        >
                          {CUENTAS.map(cu => <option key={cu} value={cu}>{cu}</option>)}
                        </select>
                        <button onClick={resetQuotasDefault} disabled={savingQuotas}
                          style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#475569", borderRadius: 8, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                          Restaurar base
                        </button>
                        <button onClick={saveQuotasToSupabase} disabled={savingQuotas}
                          style={{ background: "#CE1126", border: "none", color: "#FFFFFF", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
                          {savingQuotas ? "Guardando..." : "💾 Guardar reglas en nube"}
                        </button>
                      </div>
                    </div>

                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                        <thead>
                          <tr style={{ background: "#002B5C", color: "#FFFFFF", textAlign: "left" }}>
                            <th style={{ padding: "10px 14px", borderRadius: "8px 0 0 0" }}>Canal de {editQuotaAccount}</th>
                            <th style={{ padding: "10px 14px", textAlign: "center" }}>🟢 Semáforo Verde</th>
                            <th style={{ padding: "10px 14px", textAlign: "center" }}>🟡 Semáforo Amarillo</th>
                            <th style={{ padding: "10px 14px", textAlign: "center" }}>🔴 Semáforo Rojo</th>
                            <th style={{ padding: "10px 14px", textAlign: "center", background: "#CE1126", borderRadius: "0 8px 0 0" }}>⚽ Día de Partido / Evento</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(CANALES_POR_CUENTA[editQuotaAccount] || []).map((ca, idx) => (
                            <tr key={ca} style={{ background: idx % 2 === 0 ? "#F8FAFC" : "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
                              <td style={{ padding: "10px 14px", fontWeight: 700, color: "#0F172A" }}>{ca}</td>
                              {["verde", "amarillo", "rojo", "partido"].map(st => {
                                const val = cuotasSemaforo[editQuotaAccount]?.[st]?.[ca] ?? 0;
                                return (
                                  <td key={st} style={{ padding: "8px 14px", textAlign: "center" }}>
                                    <input
                                      type="number"
                                      min={0}
                                      max={20}
                                      value={val}
                                      onChange={e => handleQuotaChange(editQuotaAccount, st, ca, e.target.value)}
                                      style={{
                                        width: 72,
                                        textAlign: "center",
                                        background: val === 0 ? "#FEE2E2" : "#FFFFFF",
                                        border: `1px solid ${val === 0 ? "#FCA5A5" : "#CBD5E1"}`,
                                        color: val === 0 ? "#991B1B" : "#002B5C",
                                        fontWeight: 800,
                                        borderRadius: 6,
                                        padding: "6px 8px",
                                        fontSize: 14
                                      }}
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─── VISTA 4: FORMULARIO DE SOLICITUD / COMPROMISO (BLOQUEADO PARA CMs) ─── */}
            {view === "form" && !isCM && (
              <div style={{ maxWidth: 720, margin: "0 auto" }}>
                <div style={{ fontWeight: 800, fontSize: 22, color: "#002B5C", marginBottom: 4 }}>
                  {editId ? "Editar registro" : (isAdmin ? "Nuevo compromiso comercial" : "Nueva solicitud para Junta de Lunes")}
                </div>
                <div style={{ color: "#475569", fontSize: 13, marginBottom: 24 }}>
                  {isAdmin
                    ? "Al guardar en estatus Pendiente/Proceso se notificará automáticamente al CM en Telegram."
                    : "Selecciona la semana objetivo; tu solicitud entrará a la Bandeja de Junta."}
                </div>

                {alertasSemaforoForm.length > 0 && (
                  <div style={{ background: "#FFFBEB", border: "1px solid #F59E0B", borderRadius: 12, padding: 14, marginBottom: 20, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#B45309" }}>🚦 VALIDACIÓN DE SEMÁFORO Y CUPOS ({form.dia.toUpperCase()})</div>
                    {alertasSemaforoForm.map((a, idx) => (
                      <div key={idx} style={{ fontSize: 13, color: "#92400E" }}>{a.msg}</div>
                    ))}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div style={{ gridColumn: "1/-1", background: "#EFF6FF", border: "1px solid #93C5FD", borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 800, textTransform: "uppercase" }}>🗓️ Semana objetivo de publicación *</div>
                    <select value={form.semanaInicio || currentMonday} onChange={e => f("semanaInicio", e.target.value)}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #93C5FD", color: "#002B5C", fontWeight: 700, borderRadius: 8, padding: "10px 12px", fontSize: 14 }}>
                      {weekOptions.map(w => (
                        <option key={w.mondayISO} value={w.mondayISO}>{w.label}</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Título de la necesidad / campaña *</div>
                    <input value={form.titulo} onChange={e => f("titulo", e.target.value)} placeholder="Ej. Venta boletos vs América, Activación Caliente, Copa Chivas..."
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Área Solicitante *</div>
                    <select value={form.areaSolicitante} onChange={e => f("areaSolicitante", e.target.value)}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }}>
                      {AREAS_SOLICITANTES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Marca / Producto Interno</div>
                    <input value={form.patrocinador} onChange={e => f("patrocinador", e.target.value)} placeholder="Ej. Taquilla, Chivabono, Caliente, Puma..."
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Formato / Tipo de contenido *</div>
                    <select value={form.tipo} onChange={e => f("tipo", e.target.value)}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: form.tipo ? "#0F172A" : "#64748B", borderRadius: 8, padding: "11px 12px", fontSize: 14 }}>
                      <option value="">Selecciona formato...</option>
                      {TIPOS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Hora ideal (opcional)</div>
                    <input type="time" value={form.hora} onChange={e => f("hora", e.target.value)}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 10, background: "#FFF5F5", padding: "10px 14px", borderRadius: 8, border: "1px solid #FECACA" }}>
                    <input type="checkbox" id="extemp" checked={form.esExtemporaneo} onChange={e => f("esExtemporaneo", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#CE1126" }} />
                    <label htmlFor="extemp" style={{ fontSize: 13, color: "#0F172A", cursor: "pointer" }}>
                      🚨 <b>Solicitud extemporánea / urgente</b> (ingresada fuera del corte de la junta de lunes)
                    </label>
                  </div>

                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>Propiedad(es) / Cuenta(s) *</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {CUENTAS.map(cu => {
                        const sel = form.cuentas?.includes(cu);
                        const col = COLORES_CUENTA[cu] || { accent: "#002B5C", light: "#EFF6FF" };
                        const st = semaforo[cu] || "verde";
                        return (
                          <button type="button" key={cu} onClick={() => {
                            const curr = form.cuentas || [];
                            f("cuentas", sel ? curr.filter(x => x !== cu) : [...curr, cu]);
                          }}
                            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${sel ? col.accent : "#CBD5E1"}`, background: sel ? col.light : "#FFFFFF", color: sel ? col.accent : "#475569", fontSize: 13, cursor: "pointer", fontWeight: sel ? 700 : 500 }}>
                            {st === "verde" ? "🟢" : st === "amarillo" ? "🟡" : "🔴"} {cu}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>
                      Canal(es) / Red(es) Social(es) <span style={{ fontWeight: 500, color: "#64748B", textTransform: "none" }}>(Opcional — si lo dejas vacío se asigna en junta)</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {CANALES.map(ca => {
                        const sel = form.canales?.includes(ca);
                        return (
                          <button type="button" key={ca} onClick={() => {
                            const curr = form.canales || [];
                            f("canales", sel ? curr.filter(x => x !== ca) : [...curr, ca]);
                          }}
                            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${sel ? "#002B5C" : "#CBD5E1"}`, background: sel ? "#002B5C" : "#FFFFFF", color: sel ? "#FFFFFF" : "#475569", fontSize: 13, cursor: "pointer", fontWeight: sel ? 700 : 500 }}>
                            {sel ? "☑ " : "☐ "}{ca}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {isAdmin && (
                    <div style={{ gridColumn: "1/-1" }}>
                      <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>CM(s) Responsable(s) *</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {CMS.map(cm => {
                          const sel = form.cms?.includes(cm);
                          return (
                            <button type="button" key={cm} onClick={() => {
                              const curr = form.cms || [];
                              f("cms", sel ? curr.filter(x => x !== cm) : [...curr, cm]);
                            }}
                              style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${sel ? "#CE1126" : "#CBD5E1"}`, background: sel ? "#CE1126" : "#FFFFFF", color: sel ? "#FFFFFF" : "#475569", fontSize: 13, cursor: "pointer", fontWeight: sel ? 700 : 500 }}>
                              {cm}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* FECHAS EXACTAS + AVISO DE RECURRENCIA */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
                      <div style={{ fontSize: 12, color: "#002B5C", fontWeight: 800, textTransform: "uppercase" }}>
                        📅 Fecha(s) exacta(s) de publicación *
                      </div>
                      {(form.fechasEspecificas || []).length > 0 && (
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: "#002B5C", background: "#EFF6FF", padding: "3px 9px", borderRadius: 6, border: "1px solid #93C5FD" }}>
                          {[...form.fechasEspecificas].sort().map(fd => {
                            const dt = new Date(fd + "T12:00:00");
                            const diasMap = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
                            return `${diasMap[dt.getDay()]} ${dt.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}`;
                          }).join(" · ")}
                        </span>
                      )}
                    </div>

                    <MiniCalendar
                      selected={form.fechasEspecificas || []}
                      onChange={fechas => {
                        f("fechasEspecificas", fechas);
                        if (fechas.length > 0) {
                          const sorted = [...fechas].sort();
                          const dt = new Date(sorted[0] + "T12:00:00");
                          const diasMap = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
                          f("dia", diasMap[dt.getDay()]);
                          f("semanaInicio", getMondayISO(dt));
                        } else {
                          f("dia", "");
                        }
                      }}
                    />

                    {/* Toggle de publicación recurrente */}
                    <div style={{ marginTop: 12, background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 10, padding: "10px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <input
                          type="checkbox"
                          id="isRecurrente"
                          checked={form.recurrencia && form.recurrencia !== "Una vez"}
                          onChange={e => {
                            if (e.target.checked) {
                              f("recurrencia", "Semanal");
                            } else {
                              f("recurrencia", "Una vez");
                              f("diasPersonalizados", []);
                            }
                          }}
                          style={{ width: 16, height: 16, accentColor: "#002B5C" }}
                        />
                        <label htmlFor="isRecurrente" style={{ fontSize: 13, color: "#0F172A", cursor: "pointer", fontWeight: 600 }}>
                          🔁 Esta publicación es recurrente (se repite varias semanas o días)
                        </label>
                      </div>

                      {form.recurrencia && form.recurrencia !== "Una vez" && (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #E2E8F0", display: "flex", flexDirection: "column", gap: 10 }}>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {["Semanal", "Diario", "Personalizado"].map(r => (
                              <button
                                type="button"
                                key={r}
                                onClick={() => f("recurrencia", r)}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: 7,
                                  border: `1px solid ${form.recurrencia === r ? "#002B5C" : "#CBD5E1"}`,
                                  background: form.recurrencia === r ? "#002B5C" : "#FFFFFF",
                                  color: form.recurrencia === r ? "#FFFFFF" : "#475569",
                                  fontSize: 12,
                                  cursor: "pointer",
                                  fontWeight: 700
                                }}
                              >
                                {r === "Semanal" ? "Cada semana (mismo día)" : r === "Diario" ? "Todos los días" : "Días específicos de la semana"}
                              </button>
                            ))}
                          </div>

                          {form.recurrencia === "Personalizado" && (
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {DIAS.map(d => {
                                const sel = form.diasPersonalizados?.includes(d);
                                return (
                                  <button
                                    type="button"
                                    key={d}
                                    onClick={() => {
                                      const curr = form.diasPersonalizados || [];
                                      f("diasPersonalizados", sel ? curr.filter(x => x !== d) : [...curr, d]);
                                    }}
                                    style={{
                                      padding: "6px 12px",
                                      borderRadius: 7,
                                      border: `1px solid ${sel ? "#CE1126" : "#CBD5E1"}`,
                                      background: sel ? "#CE1126" : "#FFFFFF",
                                      color: sel ? "#FFFFFF" : "#475569",
                                      fontSize: 12,
                                      cursor: "pointer",
                                      fontWeight: 700
                                    }}
                                  >
                                    {d}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SUBIDA DIRECTA DE GRÁFICOS (JPG, PNG, PDF) + RESPALDO TELEGRAM */}
                  <div style={{ gridColumn: "1/-1", background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 12, padding: 16 }}>
                    <div style={{ marginBottom: 8 }}>
                      <div style={{ fontSize: 12, color: "#002B5C", fontWeight: 800, textTransform: "uppercase" }}>
                        📎 Gráficos y Artes Finales (Solo JPG, PNG o PDF)
                      </div>
                    </div>

                    <label style={{
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      border: "2px dashed #93C5FD", borderRadius: 10, padding: "18px 14px",
                      background: uploadingFiles ? "#EFF6FF" : "#F8FAFC", cursor: uploadingFiles ? "wait" : "pointer",
                      textAlign: "center"
                    }}>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                        multiple
                        disabled={uploadingFiles}
                        onChange={async (e) => {
                          const uploaded = await uploadFilesToBucket(e.target.files);
                          if (uploaded.length > 0) {
                            f("archivos", [...(form.archivos || []), ...uploaded]);
                          }
                          e.target.value = "";
                        }}
                        style={{ display: "none" }}
                      />
                      <div style={{ fontSize: 22, marginBottom: 4 }}>{uploadingFiles ? "⏳" : "🖼️"}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#002B5C" }}>
                        {uploadingFiles ? "Subiendo archivo(s)..." : "Haz clic para seleccionar JPG, PNG o PDF"}
                      </div>
                      <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                        Máximo 25 MB por archivo · Ideal para artes de Feed, Stories o PDF de brief
                      </div>
                    </label>

                    {(form.archivos || []).length > 0 && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10, marginTop: 12 }}>
                        {form.archivos.map(file => {
                          const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
                          return (
                            <div key={file.id} style={{ border: "1px solid #CBD5E1", borderRadius: 8, padding: 8, background: "#FFFFFF", display: "flex", flexDirection: "column", gap: 6, position: "relative" }}>
                              <button
                                type="button"
                                onClick={() => f("archivos", (form.archivos || []).filter(x => x.id !== file.id))}
                                style={{ position: "absolute", top: 6, right: 6, background: "#CE1126", color: "#FFFFFF", border: "none", borderRadius: 6, width: 22, height: 22, fontSize: 11, fontWeight: 800, cursor: "pointer" }}
                              >✕</button>
                              {isPdf ? (
                                <div style={{ height: 76, background: "#FEE2E2", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>📄</div>
                              ) : (
                                <img src={file.url} alt={file.name} style={{ width: "100%", height: 76, objectFit: "cover", borderRadius: 6, background: "#F1F5F9" }} />
                              )}
                              <div style={{ fontSize: 11, fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {file.name}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, color: "#475569", marginBottom: 4, fontWeight: 700 }}>
                        🔗 Link externo opcional (solo si tienes carpeta en Box / Drive / ClickUp)
                      </div>
                      <input value={form.link} onChange={e => f("link", e.target.value)} placeholder="https://chivas.box.com/... o link de Drive"
                        style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "9px 12px", fontSize: 13 }} />
                    </div>
                  </div>

                  {/* BRIEF GUIADO CON PREGUNTAS CLARAS */}
                  <div style={{ gridColumn: "1/-1", background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ fontSize: 12, color: "#002B5C", fontWeight: 800, textTransform: "uppercase" }}>
                      📝 Brief de la Solicitud
                    </div>

                    <div>
                      <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 5, fontWeight: 700 }}>
                        1. ¿Qué se necesita? (Objetivo comercial / contexto de la campaña)
                      </div>
                      <textarea value={form.briefObjetivo} onChange={e => f("briefObjetivo", e.target.value)}
                        placeholder="Ej. Comunicar la preventa exclusiva de boletos vs América para abonados y generar tráfico a Boletomóvil..."
                        rows={2}
                        style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13.5, resize: "vertical", fontFamily: "inherit" }} />
                    </div>

                    <div>
                      <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 5, fontWeight: 700 }}>
                        2. ¿Hay copy para el post? (Pega el texto sugerido o indica si lo redacta Comunicación)
                      </div>
                      <textarea value={form.briefCopy} onChange={e => f("briefCopy", e.target.value)}
                        placeholder="Ej. '¡ChivaHermanos! Asegura tu lugar en el AKRON...' o 'Sin copy cerrado, favor de proponer'"
                        rows={2}
                        style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13.5, resize: "vertical", fontFamily: "inherit" }} />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 5, fontWeight: 700 }}>
                          3. ¿Lleva link de destino, @menciones o #hashtags?
                        </div>
                        <input value={form.briefCtaTags} onChange={e => f("briefCtaTags", e.target.value)}
                          placeholder="Ej. boletomovil.com/chivas · @CalienteSports · #SomosChivas"
                          style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 5, fontWeight: 700 }}>
                          4. Restricciones o notas adicionales
                        </div>
                        <input value={form.notas} onChange={e => f("notas", e.target.value)}
                          placeholder="Ej. No publicar antes de las 12:00 PM, validar logo..."
                          style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                      </div>
                    </div>
                  </div>

                  {isAdmin && (
                    <div style={{ gridColumn: "1/-1" }}>
                      <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Estatus</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {ESTATUS.map(e => (
                          <button type="button" key={e} onClick={() => f("estatus", e)}
                            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${form.estatus === e ? "#002B5C" : "#CBD5E1"}`, background: form.estatus === e ? "#002B5C" : "#FFFFFF", color: form.estatus === e ? "#FFFFFF" : "#475569", fontSize: 12, cursor: "pointer", fontWeight: form.estatus === e ? 700 : 400 }}>
                            {e}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ gridColumn: "1/-1", marginTop: 8 }}>
                    <div style={{ borderTop: "1px solid #CBD5E1", paddingTop: 18, marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>🎬 ¿Requiere producción de Branded Content?</div>
                        <button type="button" onClick={() => f("requiereProduccion", !form.requiereProduccion)}
                          style={{ padding: "5px 14px", borderRadius: 20, border: "none", background: form.requiereProduccion ? "#CE1126" : "#CBD5E1", color: form.requiereProduccion ? "#FFFFFF" : "#334155", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                          {form.requiereProduccion ? "Sí ✓" : "No"}
                        </button>
                      </div>
                      <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Actívalo si implica grabar con jugadores, foto de producto o levantar video en estadio/Verde Valle.</div>
                    </div>

                    {form.requiereProduccion && (
                      <div style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 12, padding: 18, boxShadow: "0 4px 12px rgba(0,43,92,0.06)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                        <div style={{ gridColumn: "1/-1", fontSize: 11, fontWeight: 800, color: "#CE1126", letterSpacing: 0.5 }}>
                          🎥 ESPECIFICACIONES DE PRODUCCIÓN
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>TIPO DE LEVANTAMIENTO *</div>
                          <select value={form.prodTipo} onChange={e => f("prodTipo", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                            {PROD_TIPOS.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>ORIENTACIÓN / FORMATO *</div>
                          <select value={form.prodFormato} onChange={e => f("prodFormato", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                            {PROD_FORMATOS.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>DURACIÓN ESTIMADA / CANTIDAD</div>
                          <input type="text" value={form.prodDuracion} onChange={e => f("prodDuracion", e.target.value)} placeholder="Ej. 30-45 seg, 10 fotos, 3 cápsulas..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>TALENTO / LOCACIÓN REQUERIDA</div>
                          <input type="text" value={form.prodTalentoLocacion} onChange={e => f("prodTalentoLocacion", e.target.value)} placeholder="Ej. 2 jugadores Varonil, Estadio AKRON..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>FECHA IDEAL DE ENTREGA</div>
                          <input type="date" value={form.fechaEntregaProduccion} onChange={e => f("fechaEntregaProduccion", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13, colorScheme: "light" }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>¿QUIÉN AUTORIZA EL CORTE FINAL?</div>
                          <input type="text" value={form.clienteAutoriza} onChange={e => f("clienteAutoriza", e.target.value)} placeholder="Ej. MKT, Caliente, Comercial..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div style={{ gridColumn: "1/-1" }}>
                          <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>DETALLES / REFERENCIAS DE PRODUCCIÓN</div>
                          <textarea value={form.notasProduccion} onChange={e => f("notasProduccion", e.target.value)} placeholder="Guion, menciones obligatorias de marca, vestuario, referencias..." rows={2}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13, resize: "vertical", fontFamily: "inherit" }} />
                        </div>

                        {isAdmin && (
                          <>
                            <div style={{ gridColumn: "1/-1", borderTop: "1px solid #E2E8F0", paddingTop: 12, marginTop: 2, fontSize: 11, fontWeight: 800, color: "#002B5C" }}>
                              🔒 ASIGNACIÓN INTERNA (SOLO BRANDED CONTENT)
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>RESPONSABLE DE PRODUCCIÓN</div>
                              <select value={form.cmProduccion} onChange={e => f("cmProduccion", e.target.value)}
                                style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                                <option value="">Por asignar...</option>
                                {CMS.map(o => <option key={o} value={o}>{o}</option>)}
                              </select>
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: "#002B5C", marginBottom: 6, fontWeight: 700 }}>ESTATUS PRODUCCIÓN</div>
                              <select value={form.estatusProduccion} onChange={e => f("estatusProduccion", e.target.value)}
                                style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#002B5C", borderRadius: 8, padding: "10px 12px", fontSize: 13, fontWeight: 700 }}>
                                {ESTATUS_PROD.map(e => <option key={e} value={e}>{e}</option>)}
                              </select>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
                  <button type="button" onClick={() => { setView("tabla"); setForm(emptyForm); setEditId(null); }}
                    style={{ flex: 1, padding: "13px 0", borderRadius: 10, border: "1px solid #CBD5E1", background: "#FFFFFF", color: "#475569", fontSize: 15, cursor: "pointer", fontWeight: 600 }}>
                    Cancelar
                  </button>
                  <button type="button" onClick={handleSubmit}
                    style={{ flex: 2, padding: "13px 0", borderRadius: 10, border: "none", background: "#CE1126", color: "#fff", fontSize: 15, cursor: "pointer", fontWeight: 800 }}>
                    {editId ? "Guardar cambios" : (isAdmin ? "Guardar y notificar" : "Enviar a Junta de Lunes")}
                  </button>
                </div>
              </div>
            )}

            {/* ─── VISTA 5: AUDITORÍA Y MÉTRICAS (PARA CRECIMIENTO DE ÁREA) ─── */}
            {view === "resumen" && isAdmin && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8, fontSize: 13, color: "#475569" }}>
                  <div>
                    Mostrando métricas correspondientes a: <b style={{ color: "#002B5C" }}>{selectedWeek === "ALL" ? "Todas las tareas (histórico completo)" : `Semana ${formatWeekRange(selectedWeek)}`}</b>
                  </div>
                  <div style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", borderRadius: 8, padding: "5px 12px", fontSize: 12, color: "#002B5C", fontWeight: 700 }}>
                    💾 Almacenamiento gráficos: {(storageStats.usedBytes / (1024 * 1024)).toFixed(1)} MB / 750 MB ({storageStats.fileCount} archivos)
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 24 }}>
                  {[
                    ["Total Solicitudes", compromisosSemana.length, "#002B5C", "#FFFFFF"],
                    ["✅ Publicados", realizadosSemana.length, "#166534", "#FFFFFF"],
                    ["🔗 Con Testigo", statsAuditoria.conTestigo, "#EFF6FF", "#002B5C"],
                    ["🎬 Con Producción BC", statsAuditoria.conProduccion, "#FFFFFF", "#002B5C"],
                    ["🚨 Extemporáneos", statsAuditoria.extemporaneos, "#CE1126", "#FFFFFF"],
                  ].map(([label, val, bg, color]) => (
                    <div key={label} style={{ background: bg, border: "1px solid #E2E8F0", borderRadius: 12, padding: "20px 16px", textAlign: "center" }}>
                      <div style={{ fontSize: 30, fontWeight: 800, color }}>{val}</div>
                      <div style={{ fontSize: 12, color, opacity: 0.9, marginTop: 4, fontWeight: 700 }}>{label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14, color: "#002B5C" }}>🏢 Demanda por Área Solicitante</div>
                    {Object.entries(statsAuditoria.porArea).map(([area, count]) => (
                      <div key={area} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "#1E293B" }}>{area}</span>
                          <span style={{ fontWeight: 700, color: "#002B5C" }}>{count}</span>
                        </div>
                        <div style={{ height: 5, background: "#E2E8F0", borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${compromisosSemana.length ? (count / compromisosSemana.length) * 100 : 0}%`, background: "#002B5C", borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14, color: "#002B5C" }}>📡 Impactos por Canal</div>
                    {Object.entries(statsAuditoria.porCanal).map(([canal, count]) => (
                      <div key={canal} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "#1E293B" }}>{canal}</span>
                          <span style={{ fontWeight: 700, color: "#002B5C" }}>{count}</span>
                        </div>
                        <div style={{ height: 5, background: "#E2E8F0", borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${compromisosSemana.length ? Math.min(100, (count / compromisosSemana.length) * 100) : 0}%`, background: "#16A34A", borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14, color: "#002B5C" }}>👤 Carga y Cumplimiento por CM</div>
                    {Object.entries(statsAuditoria.resumenCM).length === 0 ? (
                      <div style={{ color: "#64748B", fontSize: 13 }}>Sin datos asignados aún</div>
                    ) : (
                      Object.entries(statsAuditoria.resumenCM).map(([cm, d]) => (
                        <div key={cm} style={{ marginBottom: 14 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, fontSize: 13 }}>{cm}</span>
                            <span style={{ fontSize: 12, color: "#475569" }}>{d.publicados}/{d.total} publicados</span>
                          </div>
                          <div style={{ height: 6, background: "#E2E8F0", borderRadius: 3 }}>
                            <div style={{ height: "100%", width: `${d.total ? (d.publicados / d.total) * 100 : 0}%`, background: "#CE1126", borderRadius: 3 }} />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        * { box-sizing: border-box; }
        select option { background: #FFFFFF; color: #0F172A; }
        input[type="time"]::-webkit-calendar-picker-indicator { opacity: 0.6; }
        ::-webkit-scrollbar { width: 6px; height: 6px; } ::-webkit-scrollbar-track { background: #F4F7FB; } ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 3px; }
        button:hover { opacity: 0.9; } select:focus, input:focus, textarea:focus { outline: 1.5px solid #002B5C; }
      `}</style>
    </div>
  );
}
