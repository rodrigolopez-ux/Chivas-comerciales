import { useState, useEffect, useMemo, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── CONEXIÓN A SUPABASE ──────────────────────────────────────────────────
const SUPABASE_URL = "https://dtrpmwwegrukmpmknfad.supabase.co";
const SUPABASE_KEY = "sb_publishable_YNPhRDWgVKqsWooVzQiuJg_UcQgDud9";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
// ──────────────────────────────────────────────────────────────────────────

// ─── CONTRASEÑAS DE ACCESO POR ROL ────────────────────────────────────────
const PASSWORD_ADMIN = "C0m3rC1alChiIIvas.2026"; // Branded Content (Rodrigo, Rick, Christian, CMs)
const PASSWORD_MKT   = "ChivasMKT.2026";         // Solicitantes (MKT, Patrocinios, Experiencias, etc.)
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

// Canales habilitados por cada propiedad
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

// Cuotas máximas diarias por cuenta, semáforo y canal (0 = bloqueado, null = sin límite estricto)
const CUOTAS_SEMAFORO = {
  "Chivas": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 4, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 0, "IG Stories": 2, "Facebook": 1, "TikTok": 0, "WhatsApp Institucional": 0, "YouTube Institucional": 1 },
  },
  "Chivas Femenil": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 5, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "TikTok": 0, "WhatsApp Institucional": 1, "YouTube Institucional": 1 },
  },
  "Tapatío": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "YouTube Institucional": 1 },
  },
  "CHIVASTV": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 4, "Facebook": 3, "TikTok": 2, "WhatsApp Institucional": 2, "YouTube Institucional": 3 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1, "YouTube Institucional": 2 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 2, "Facebook": 1, "TikTok": 1, "WhatsApp Institucional": 0, "YouTube Institucional": 2 },
  },
  "Estadio AKRON": {
    verde:    { "X (Twitter)": 2, "Instagram Feed": 2, "IG Stories": 4, "Facebook": 2, "TikTok": 2, "WhatsApp Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 2, "TikTok": 1, "WhatsApp Institucional": 1 },
    rojo:     { "X (Twitter)": 1, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 1, "TikTok": 1, "WhatsApp Institucional": 0 },
  },
  "Chivas en Inglés": {
    verde:    { "X (Twitter)": 3 },
    amarillo: { "X (Twitter)": 2 },
    rojo:     { "X (Twitter)": 1 },
  },
  "Rebaño Chivas": {
    verde:    { "Facebook": 2 },
    amarillo: { "Facebook": 2 },
    rojo:     { "Facebook": 2 },
  },
  "Chivas Esports": {
    verde:    { "X (Twitter)": 3, "Instagram Feed": 2, "IG Stories": 4, "TikTok": 2, "Twitch": 2, "Discord": 3, "YouTube Institucional": 2 },
    amarillo: { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 3, "Facebook": 1, "TikTok": 2, "Twitch": 1, "Discord": 2, "YouTube Institucional": 1 },
    rojo:     { "X (Twitter)": 2, "Instagram Feed": 1, "IG Stories": 2, "TikTok": 1, "Twitch": 1, "Discord": 2, "YouTube Institucional": 1 },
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

function getWeekLabel() {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = (day === 0 ? -6 : 1 - day);
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d) => d.toLocaleDateString("es-MX", { day: "numeric", month: "long" });
  return `Semana ${fmt(monday)} – ${fmt(sunday)}, ${sunday.getFullYear()}`;
}

// Mapear fila de Supabase (snake_case) a objeto de UI (camelCase)
function fromDB(row) {
  return {
    id: row.id,
    createdAt: row.created_at,
    titulo: row.titulo || "",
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
    ...(() => {
      const raw = row.notas_produccion || "";
      if (raw.startsWith("__PROD_JSON__:")) {
        try {
          const parsed = JSON.parse(raw.replace("__PROD_JSON__:", ""));
          return {
            prodTipo: parsed.prodTipo || "Video",
            prodFormato: parsed.prodFormato || "Vertical (9:16)",
            prodDuracion: parsed.prodDuracion || "",
            prodTalentoLocacion: parsed.prodTalentoLocacion || "",
            notasProduccion: parsed.notasProduccion || "",
          };
        } catch {}
      }
      return {
        prodTipo: "Video",
        prodFormato: "Vertical (9:16)",
        prodDuracion: "",
        prodTalentoLocacion: "",
        notasProduccion: raw,
      };
    })(),
  };
}

// Mapear objeto de UI a fila de Supabase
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
  const today = new Date().toISOString().split("T")[0];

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
      <div style={{ width: 360, animation: shake ? "shake 0.4s ease" : "none" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#FFFFFF", boxShadow: "0 8px 24px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 16px" }}>⚽</div>
          <div style={{ fontWeight: 800, fontSize: 20, color: "#fff", letterSpacing: "-0.3px", color: "#FFFFFF" }}>Branded Content · Chivas</div>
          <div style={{ fontSize: 13, color: "#E2E8F0", marginTop: 4 }}>Gestión de Ventanas & Compromisos Comerciales</div>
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
            Acceso para equipo de Comunicación / CMs y áreas solicitantes (MKT · Patrocinios · Experiencias)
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
  const [role, setRole] = useState(() => sessionStorage.getItem("cc-role") || null); // "admin" | "mkt" | null
  const isAdmin = role === "admin";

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
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState("tabla"); // tabla | semaforo | form | resumen
  const [filtros, setFiltros] = useState({ cuenta: "", canal: "", cm: "", area: "", estatus: "" });
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [telegramInfo, setTelegramInfo] = useState({ token: "", chatId: "", threadId: "", adminChatId: "" });
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [cuposDia, setCuposDia] = useState("Lunes");

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Cargar datos iniciales desde Supabase
  const fetchAll = useCallback(async () => {
    try {
      const [{ data: compData, error: e1 }, { data: semData, error: e2 }, { data: cfgData }] = await Promise.all([
        supabase.from("compromisos").select("*").order("id", { ascending: true }),
        supabase.from("semaforo_semanal").select("*"),
        supabase.from("app_config").select("*").eq("clave", "telegram").maybeSingle()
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
    } catch (err) {
      showToast("Error conectando con Supabase: " + (err.message || "revisa conexión"), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!role) return;
    fetchAll();

    // Suscripción en tiempo real para que todos vean cambios al instante
    const channel = supabase
      .channel("chivas-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "compromisos" }, () => {
        fetchAll();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "semaforo_semanal" }, () => {
        fetchAll();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, fetchAll]);

  // Cambiar estado de semáforo de una cuenta en Supabase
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

  // Calcular ocupación por cuenta, canal y día
  const getOcupacion = useCallback((cuenta, canal, dia) => {
    const activos = compromisos.filter(c =>
      c.estatus !== "⏸️ Reprogramado / Rechazado" &&
      c.cuentas?.includes(cuenta) &&
      c.canales?.includes(canal) &&
      (
        c.dia === dia ||
        c.recurrencia === "Diario" ||
        (c.recurrencia === "Personalizado" && c.diasPersonalizados?.includes(dia))
      )
    );
    const estadoSem = semaforo[cuenta] || "verde";
    const maxCupo = CUOTAS_SEMAFORO[cuenta]?.[estadoSem]?.[canal] ?? 2;
    return { usados: activos.length, max: maxCupo, estadoSem };
  }, [compromisos, semaforo]);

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
        // Si no hay DMs configurados y cae al grupo general, respetar el threadId si existe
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

  const formatTelegramNewTask = (item) => {
    const menciones = (item.cms || []).map(cm => CM_TELEGRAM[cm] || cm).join(" ");
    const prodLine = item.requiereProduccion
      ? `\n\n🎬 <b>Producción Branded Content</b>\n🎥 Tipo/Formato: ${item.prodTipo || "Video"} · ${item.prodFormato || "Vertical (9:16)"}${item.prodDuracion ? ` (${item.prodDuracion})` : ""}${item.prodTalentoLocacion ? `\n🏟️ Talento/Locación: ${item.prodTalentoLocacion}` : ""}\n👷 Produce: ${item.cmProduccion || "Por asignar"}\n📦 Entregar antes de: ${item.fechaEntregaProduccion || "—"}\n✍️ Autoriza: ${item.clienteAutoriza || "—"}${item.notasProduccion ? `\n📋 Detalles prod: ${item.notasProduccion}` : ""}`
      : "";
    const extempTag = item.esExtemporaneo ? " 🚨 <b>[EXTEMPORÁNEO]</b>" : "";
    return `🔴 <b>Nuevo compromiso aprobado</b>${extempTag}\n<b>${item.titulo}</b>\n\n🏢 <b>Área:</b> ${item.areaSolicitante || "Marketing"}${item.patrocinador ? ` (${item.patrocinador})` : ""}\n📱 <b>Cuenta(s):</b> ${(item.cuentas || []).join(", ")}\n📡 <b>Canal(es):</b> ${(item.canales || []).join(", ")}\n📅 <b>Día:</b> ${item.dia || "Ver calendario"}${item.hora ? ` · ${item.hora}` : ""}\n🎯 <b>Formato:</b> ${item.tipo}\n👤 <b>CM(s):</b> ${(item.cms || []).join(", ")} ${menciones}${prodLine}\n${item.link ? `🔗 Recursos: ${item.link}\n` : ""}${item.notas ? `📝 Brief / Notas: ${item.notas}` : ""}`;
  };

  const formatTelegramIntakeAlert = (item) => {
    const extempTag = item.esExtemporaneo ? " 🚨 <b>[EXTEMPORÁNEO]</b>" : "";
    const prodTag = item.requiereProduccion
      ? `\n🎬 <b>Requiere producción:</b> ${item.prodTipo || "Video"} · ${item.prodFormato || "Vertical (9:16)"}${item.prodDuracion ? ` (${item.prodDuracion})` : ""}${item.prodTalentoLocacion ? ` · ${item.prodTalentoLocacion}` : ""}${item.fechaEntregaProduccion ? ` (Entrega ideal: ${item.fechaEntregaProduccion})` : ""}`
      : "";
    return `📥 <b>Nueva solicitud en Bandeja de Junta</b>${extempTag}\nPara: @ElRodri11\n\n📌 <b>Título:</b> ${item.titulo}\n🏢 <b>Área:</b> ${item.areaSolicitante || "Marketing"}${item.patrocinador ? ` (${item.patrocinador})` : ""}\n📱 <b>Cuenta(s):</b> ${(item.cuentas || []).join(", ")}\n📡 <b>Canal(es):</b> ${(item.canales || []).join(", ")}\n📅 <b>Día solicitado:</b> ${item.dia || "Ver calendario"}${item.hora ? ` · ${item.hora}` : ""}\n🎯 <b>Formato:</b> ${item.tipo}${prodTag}\n${item.link ? `🔗 Recursos: ${item.link}\n` : ""}${item.notas ? `📝 Brief: ${item.notas}` : ""}\n\n👉 <i>Revisa y aprueba en la app para notificar al CM asignado.</i>`;
  };

  const handleSubmit = async () => {
    let diaFinal = form.dia;
    if (!diaFinal && form.fechasEspecificas?.length > 0) {
      const sorted = [...form.fechasEspecificas].sort();
      const dt = new Date(sorted[0] + "T12:00:00");
      const diasMap = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      diaFinal = diasMap[dt.getDay()];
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

    if (!form.titulo || !form.cuentas?.length || !form.canales?.length || !tieneFecha || !form.tipo) {
      showToast("Completa: título, cuenta(s), canal(es), día/fecha y tipo", "error");
      return;
    }

    if (isAdmin && !form.cms?.length) {
      showToast("Asigna al menos un CM responsable", "error");
      return;
    }

    // Si entra un solicitante de MKT/Patrocinios, entra directo a bandeja de junta
    const payloadObj = {
      ...form,
      dia: diaFinal,
      estatus: isAdmin ? form.estatus : "📥 Por revisar en junta",
    };

    if (editId !== null) {
      const prevItem = compromisos.find(c => c.id === editId);
      const { error } = await supabase.from("compromisos").update(toDB(payloadObj)).eq("id", editId);
      if (error) {
        showToast("Error al actualizar: " + error.message, "error");
        return;
      }
      // Si pasó de "Por revisar en junta" a "Pendiente" (aprobado en junta), notificar a Telegram
      if (prevItem?.estatus === "📥 Por revisar en junta" && payloadObj.estatus === "⏳ Pendiente" && payloadObj.cms?.length) {
        sendTelegram(formatTelegramNewTask(payloadObj));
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
        sendTelegram(formatTelegramNewTask(payloadObj));
        showToast("Compromiso agregado y notificado en Telegram ✓");
      } else {
        sendTelegramAdmin(formatTelegramIntakeAlert(payloadObj));
        showToast("Solicitud enviada a Junta y notificada a Branded Content ✓");
      }
    }

    await fetchAll();
    setForm(emptyForm);
    setEditId(null);
    setView("tabla");
  };

  const handleEdit = (c) => {
    setForm({ ...c });
    setEditId(c.id);
    setView("form");
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("compromisos").delete().eq("id", id);
    if (error) {
      showToast("Error al eliminar", "error");
    } else {
      setCompromisos(prev => prev.filter(c => c.id !== id));
      showToast("Eliminado");
    }
    setConfirmDelete(null);
  };

  const updateEstatus = async (id, nuevoEstatus) => {
    const item = compromisos.find(c => c.id === id);
    const { error } = await supabase.from("compromisos").update({ estatus: nuevoEstatus }).eq("id", id);
    if (error) {
      showToast("Error actualizando estatus", "error");
      return;
    }
    setCompromisos(prev => prev.map(c => c.id === id ? { ...c, estatus: nuevoEstatus } : c));

    // Al aprobar una solicitud de la junta pasándola a "⏳ Pendiente", notificar al CM en Telegram
    if (item && item.estatus === "📥 Por revisar en junta" && nuevoEstatus === "⏳ Pendiente") {
      if (item.cms?.length) {
        sendTelegram(formatTelegramNewTask({ ...item, estatus: nuevoEstatus }));
        showToast("Aprobado y enviado a Telegram ✓");
      } else {
        showToast("Aprobado (asigna un CM en Editar para notificar en Telegram)");
      }
    } else if (nuevoEstatus === "✅ Publicado") {
      showToast("¡Marcado como publicado!");
    } else {
      showToast("Estatus actualizado");
    }
  };

  // Alertas en vivo dentro del formulario según el semáforo de la cuenta/canal/día
  const alertasSemaforoForm = useMemo(() => {
    if (!form.cuentas?.length || !form.canales?.length || !form.dia) return [];
    const alertas = [];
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
    return alertas;
  }, [form.cuentas, form.canales, form.dia, getOcupacion, editId]);

  const filtered = useMemo(() => compromisos.filter(c =>
    (!filtros.cuenta || c.cuentas?.includes(filtros.cuenta)) &&
    (!filtros.canal || c.canales?.includes(filtros.canal)) &&
    (!filtros.cm || c.cms?.includes(filtros.cm)) &&
    (!filtros.area || c.areaSolicitante === filtros.area) &&
    (!filtros.estatus || c.estatus === filtros.estatus)
  ), [compromisos, filtros]);

  const porRevisar = compromisos.filter(c => c.estatus === "📥 Por revisar en junta");
  const pendientes = compromisos.filter(c => c.estatus === "⏳ Pendiente");

  const exportCSV = () => {
    const header = ["Título", "Área Solicitante", "Extemporáneo", "Cuentas", "Canales", "Día", "Hora", "Tipo", "Patrocinador", "CMs", "Link", "Notas", "Estatus"];
    const rows = compromisos.map(c =>
      [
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
    const aprobados = compromisos.filter(c => c.estatus !== "📥 Por revisar en junta" && c.estatus !== "⏸️ Reprogramado / Rechazado");
    const lines = aprobados.map(c => {
      const menciones = (c.cms || []).map(cm => CM_TELEGRAM[cm] || cm).join(" ");
      return `• [${c.dia}${c.hora ? ` ${c.hora}` : ""}] ${(c.cuentas || []).join(", ")} (${(c.canales || []).join("/")}) — ${c.titulo} → ${(c.cms || []).join(", ")} ${menciones} ${c.estatus}`;
    }).join("\n");
    const msg = `📋 <b>Parrilla Comercial de la Semana</b>\n<i>${getWeekLabel()}</i>\n\n${lines || "Sin compromisos aprobados registrados."}`;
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

  // Estadísticas de auditoría
  const statsAuditoria = useMemo(() => {
    const porArea = {};
    AREAS_SOLICITANTES.forEach(a => { porArea[a] = 0; });
    compromisos.forEach(c => {
      const a = c.areaSolicitante || "Marketing";
      porArea[a] = (porArea[a] || 0) + 1;
    });
    const extemporaneos = compromisos.filter(c => c.esExtemporaneo).length;
    const conProduccion = compromisos.filter(c => c.requiereProduccion).length;

    const porCanal = {};
    CANALES.forEach(ca => { porCanal[ca] = 0; });
    compromisos.forEach(c => {
      (c.canales || []).forEach(ca => { porCanal[ca] = (porCanal[ca] || 0) + 1; });
    });

    const resumenCM = {};
    CMS.forEach(cm => {
      const mine = compromisos.filter(c => c.cms?.includes(cm));
      if (mine.length === 0) return;
      resumenCM[cm] = {
        total: mine.length,
        publicados: mine.filter(c => c.estatus === "✅ Publicado").length,
        pendientes: mine.filter(c => c.estatus === "⏳ Pendiente").length,
        sinMaterial: mine.filter(c => c.estatus === "❌ Sin material").length,
      };
    });

    return { porArea, extemporaneos, conProduccion, porCanal, resumenCM };
  }, [compromisos]);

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

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FB", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#0F172A" }}>
      {/* TOAST */}
      {toast && (
        <div style={{
          position: "fixed", top: 16, right: 16, zIndex: 9999,
          background: toast.type === "error" ? "#CE1126" : "#002B5C",
          color: "#fff", padding: "10px 18px", borderRadius: 10,
          fontSize: 14, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}>{toast.msg}</div>
      )}

      {/* CONFIRM DELETE */}
      {confirmDelete && (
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
              ["Chat IDs de Admins (DM de Rodrigo y Rick separados por coma)", "adminChatId", "Ej. 987654321, 123456789 — opcional, vacío avisa en el grupo"],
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

      {/* HEADER */}
      <div style={{ background: "#002B5C", borderBottom: "3px solid #CE1126", padding: "0 24px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 64, flexWrap: "wrap", gap: 10, padding: "8px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#CE1126", border: "2px solid #FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>⚽</div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.3px", color: "#FFFFFF" }}>Branded Content · Chivas</span>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: isAdmin ? "#CE1126" : "#FFFFFF", color: isAdmin ? "#FFFFFF" : "#002B5C", textTransform: "uppercase" }}>
                  {isAdmin ? "Admin / CM" : "Solicitante MKT"}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#CBD5E1" }}>{getWeekLabel()} · Sincronizado en vivo</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {porRevisar.length > 0 && (
              <button onClick={() => { setView("tabla"); setFiltros(p => ({ ...p, estatus: "📥 Por revisar en junta" })); }}
                style={{ background: "#FFFFFF", border: "1px solid #FFFFFF", color: "#002B5C", fontSize: 12, fontWeight: 700, padding: "5px 11px", borderRadius: 20, cursor: "pointer" }}>
                📥 {porRevisar.length} para junta
              </button>
            )}
            {pendientes.length > 0 && (
              <div style={{ background: "#CE1126", color: "#FFFFFF", fontSize: 12, fontWeight: 700, padding: "5px 11px", borderRadius: 20 }}>
                ⏳ {pendientes.length} pendiente{pendientes.length > 1 ? "s" : ""}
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
            <button onClick={exportCSV} style={{ background: copied ? "#16A34A" : "rgba(255,255,255,0.12)", border: `1px solid ${copied ? "#16A34A" : "rgba(255,255,255,0.28)"}`, color: "#FFFFFF", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>
              {copied ? "✓ Copiado" : "📋 CSV"}
            </button>
            <button onClick={() => { sessionStorage.removeItem("cc-role"); setRole(null); }}
              style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.25)", color: "#CBD5E1", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 12 }}>
              Salir
            </button>
          </div>
        </div>
      </div>

      {/* BARRA RÁPIDA DE SEMÁFORO DE LA SEMANA */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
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

      {/* NAV */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", padding: "0 24px", boxShadow: "0 2px 6px rgba(0,43,92,0.04)" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", gap: 4, overflowX: "auto" }}>
          {[
            ["tabla", "📋 Parrilla & Junta"],
            ["semaforo", "🚦 Cupos & Disponibilidad"],
            ["form", editId ? "✏️ Editar Solicitud" : (isAdmin ? "➕ Nuevo Compromiso" : "➕ Solicitar Espacio")],
            ["resumen", "📊 Auditoría & Métricas"]
          ].map(([v, label]) => (
            <button key={v} onClick={() => { setView(v); if (v !== "form") { setForm(emptyForm); setEditId(null); } }}
              style={{ padding: "14px 18px", background: "transparent", border: "none", color: view === v ? "#CE1126" : "#475569", fontWeight: view === v ? 800 : 600, fontSize: 14, cursor: "pointer", borderBottom: view === v ? "3px solid #CE1126" : "3px solid transparent", whiteSpace: "nowrap" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: 24 }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#666" }}>Cargando base de datos en vivo...</div>
        ) : (
          <>
            {/* ─── VISTA 1: TABLA / PARRILLA Y BANDEJA DE JUNTA ─── */}
            {view === "tabla" && (
              <div>
                <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
                  {[
                    ["cuenta", "Cuenta", CUENTAS],
                    ["canal", "Canal", CANALES],
                    ["area", "Área", AREAS_SOLICITANTES],
                    ["cm", "CM", CMS],
                    ["estatus", "Estatus", ESTATUS]
                  ].map(([k, label, opts]) => (
                    <select key={k} value={filtros[k]} onChange={e => setFiltros(p => ({ ...p, [k]: e.target.value }))}
                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: filtros[k] ? "#002B5C" : "#475569", fontWeight: filtros[k] ? 700 : 500, borderRadius: 8, padding: "8px 12px", fontSize: 13, cursor: "pointer" }}>
                      <option value="">{label}: Todos</option>
                      {opts.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ))}
                  {(filtros.cuenta || filtros.canal || filtros.area || filtros.cm || filtros.estatus) && (
                    <button onClick={() => setFiltros({ cuenta: "", canal: "", cm: "", area: "", estatus: "" })}
                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#475569", borderRadius: 8, padding: "8px 12px", fontSize: 13, cursor: "pointer" }}>
                      ✕ Limpiar
                    </button>
                  )}
                  <button onClick={() => setView("form")} style={{ marginLeft: "auto", background: "#CE1126", border: "none", color: "#fff", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                    {isAdmin ? "+ Agregar compromiso" : "+ Nueva solicitud"}
                  </button>
                </div>

                {filtered.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "80px 0", color: "#444" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>Sin registros con estos filtros</div>
                    <div style={{ fontSize: 13, marginTop: 6 }}>Crea una nueva solicitud o limpia los filtros</div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {DIAS.map(dia => {
                      const diaCompromisos = filtered.filter(c =>
                        c.dia === dia ||
                        c.recurrencia === "Diario" ||
                        (c.recurrencia === "Personalizado" && c.diasPersonalizados?.includes(dia))
                      );
                      if (diaCompromisos.length === 0) return null;
                      return (
                        <div key={dia}>
                          <div style={{ fontSize: 12, fontWeight: 800, color: "#002B5C", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, paddingLeft: 4 }}>{dia}</div>
                          {diaCompromisos.map(c => {
                            const firstCuenta = c.cuentas?.[0] || "";
                            const col = COLORES_CUENTA[firstCuenta] || { bg: "#111", accent: "#666", light: "#1a1a1a" };
                            const isJunta = c.estatus === "📥 Por revisar en junta";
                            return (
                              <div key={c.id} style={{ background: isJunta ? "#EFF6FF" : "#FFFFFF", border: `1px solid ${isJunta ? "#93C5FD" : "#E2E8F0"}`, boxShadow: "0 2px 8px rgba(0,43,92,0.05)", borderRadius: 12, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 16 }}>
                                <div style={{ width: 4, height: 56, borderRadius: 4, background: isJunta ? "#002B5C" : col.accent, flexShrink: 0 }} />
                                <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px 16px", alignItems: "center" }}>
                                  <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                    <span style={{ fontWeight: 800, fontSize: 15, color: "#0F172A" }}>{c.titulo}</span>
                                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#E0E7FF", color: "#002B5C" }}>
                                      {c.areaSolicitante || "Marketing"}
                                    </span>
                                    {c.esExtemporaneo && (
                                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "#CE1126", color: "#FFFFFF" }}>
                                        🚨 Extemporáneo
                                      </span>
                                    )}
                                  </div>

                                  <div>
                                    <div style={{ fontSize: 10, fontWeight: 700, color: "#64748B", marginBottom: 2 }}>CUENTA(S)</div>
                                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                                      {(c.cuentas || []).map((cu, i) => (
                                        <span key={cu} style={{ color: COLORES_CUENTA[cu]?.accent || col.accent }}>
                                          {cu}{i < c.cuentas.length - 1 ? <span style={{ color: "#444" }}> · </span> : ""}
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

                                  {c.notas && (
                                    <div style={{ gridColumn: "1/-1", fontSize: 12, color: "#475569" }}>
                                      📝 {c.notas}
                                    </div>
                                  )}

                                  {c.link && (
                                    <div style={{ gridColumn: "1/-1" }}>
                                      <a href={c.link} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "#002B5C", fontWeight: 700, textDecoration: "underline" }}>🔗 Ver materiales / brief</a>
                                    </div>
                                  )}

                                  {c.requiereProduccion && (
                                    <div style={{ gridColumn: "1/-1", background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 8, padding: "8px 12px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                                      <span style={{ fontSize: 11, fontWeight: 700, color: "#B45309" }}>🎬 PRODUCCIÓN: {c.prodTipo || "Video"} · {c.prodFormato || "Vertical (9:16)"}{c.prodDuracion ? ` (${c.prodDuracion})` : ""}</span>
                                      {c.prodTalentoLocacion && <span style={{ fontSize: 11, color: "#334155" }}>🏟️ {c.prodTalentoLocacion}</span>}
                                      {c.cmProduccion && <span style={{ fontSize: 11, color: "#334155" }}>👷 {c.cmProduccion}</span>}
                                      {c.fechaEntregaProduccion && <span style={{ fontSize: 11, color: "#334155" }}>📦 Entrega: {c.fechaEntregaProduccion}</span>}
                                      {c.clienteAutoriza && <span style={{ fontSize: 11, color: "#334155" }}>✍️ Autoriza: {c.clienteAutoriza}</span>}
                                      {c.estatusProduccion && <span style={{ fontSize: 11, fontWeight: 700, color: "#B45309" }}>{c.estatusProduccion}</span>}
                                    </div>
                                  )}
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
                                  {isAdmin ? (
                                    <select value={c.estatus} onChange={e => updateEstatus(c.id, e.target.value)}
                                      style={{ background: "#FFFFFF", border: "1px solid #CBD5E1", color: c.estatus === "✅ Publicado" ? "#166534" : c.estatus === "📥 Por revisar en junta" ? "#002B5C" : "#B45309", borderRadius: 6, padding: "5px 8px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                                      {ESTATUS.map(e => <option key={e} value={e}>{e}</option>)}
                                    </select>
                                  ) : (
                                    <span style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#002B5C", borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 600 }}>
                                      {c.estatus}
                                    </span>
                                  )}

                                  <div style={{ display: "flex", gap: 6 }}>
                                    {(isAdmin || c.estatus === "📥 Por revisar en junta") && (
                                      <button onClick={() => handleEdit(c)} title="Editar" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.28)", color: "#FFFFFF", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>✏️</button>
                                    )}
                                    {isAdmin && (
                                      <button onClick={() => setConfirmDelete(c.id)} title="Eliminar" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.28)", color: "#FFFFFF", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>🗑️</button>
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

            {/* ─── VISTA 2: TABLERO DE CUPOS Y DISPONIBILIDAD (JUNTA DE LUNES) ─── */}
            {view === "semaforo" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 20 }}>Tablero de Ventanas Disponibles (Junta de Lunes)</div>
                    <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                      Visualiza en vivo cuántos espacios quedan libres por cuenta y canal según el semáforo activo.
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {DIAS.map(d => (
                      <button key={d} onClick={() => setCuposDia(d)}
                        style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${cuposDia === d ? "#BD0000" : "#222"}`, background: cuposDia === d ? "#2d0000" : "#111", color: cuposDia === d ? "#fff" : "#777", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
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
                    const col = COLORES_CUENTA[cu] || { accent: "#BD0000" };
                    return (
                      <div key={cu} style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 14, padding: 18, boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #E2E8F0" }}>
                          <div style={{ fontWeight: 800, fontSize: 15, color: col.accent }}>{cu}</div>
                          <span style={{ background: meta.bg, border: `1px solid ${meta.border}`, color: meta.text, fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20 }}>
                            {meta.label}
                          </span>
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
              </div>
            )}

            {/* ─── VISTA 3: FORMULARIO DE SOLICITUD / COMPROMISO ─── */}
            {view === "form" && (
              <div style={{ maxWidth: 720, margin: "0 auto" }}>
                <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>
                  {editId ? "Editar registro" : (isAdmin ? "Nuevo compromiso comercial" : "Nueva solicitud para Junta de Lunes")}
                </div>
                <div style={{ color: "#475569", fontSize: 13, marginBottom: 24 }}>
                  {isAdmin
                    ? "Al guardar en estatus Pendiente/Proceso se notificará automáticamente al CM en Telegram."
                    : "Tu solicitud entrará a la Bandeja de Junta para revisión de disponibilidad con el semáforo."}
                </div>

                {/* ALERTAS DE SEMÁFORO EN VIVO */}
                {alertasSemaforoForm.length > 0 && (
                  <div style={{ background: "#FFFBEB", border: "1px solid #F59E0B", borderRadius: 12, padding: 14, marginBottom: 20, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#B45309" }}>🚦 VALIDACIÓN DE SEMÁFORO Y CUPOS ({form.dia.toUpperCase()})</div>
                    {alertasSemaforoForm.map((a, idx) => (
                      <div key={idx} style={{ fontSize: 13, color: "#92400E" }}>{a.msg}</div>
                    ))}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {/* TÍTULO */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Título de la necesidad / campaña *</div>
                    <input value={form.titulo} onChange={e => f("titulo", e.target.value)} placeholder="Ej. Venta boletos vs América, Activación Caliente, Copa Chivas..."
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  {/* ÁREA SOLICITANTE */}
                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Área Solicitante *</div>
                    <select value={form.areaSolicitante} onChange={e => f("areaSolicitante", e.target.value)}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }}>
                      {AREAS_SOLICITANTES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>

                  {/* MARCA / PATROCINADOR */}
                  <div>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Marca / Producto Interno</div>
                    <input value={form.patrocinador} onChange={e => f("patrocinador", e.target.value)} placeholder="Ej. Taquilla, Chivabono, Caliente, Puma..."
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  {/* FORMATO Y HORA */}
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

                  {/* EXTEMPORÁNEO */}
                  <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 10, background: "#FFF5F5", padding: "10px 14px", borderRadius: 8, border: "1px solid #FECACA" }}>
                    <input type="checkbox" id="extemp" checked={form.esExtemporaneo} onChange={e => f("esExtemporaneo", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#BD0000" }} />
                    <label htmlFor="extemp" style={{ fontSize: 13, color: "#0F172A", cursor: "pointer" }}>
                      🚨 <b>Solicitud extemporánea / urgente</b> (ingresada fuera del corte de la junta de lunes)
                    </label>
                  </div>

                  {/* CUENTAS MULTI-SELECT */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>Propiedad(es) / Cuenta(s) *</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {CUENTAS.map(cu => {
                        const sel = form.cuentas?.includes(cu);
                        const col = COLORES_CUENTA[cu] || { accent: "#666", light: "#1a1a1a" };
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

                  {/* CANALES MULTI-SELECT */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>Canal(es) / Red(es) Social(es) * (Multi-input)</div>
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

                  {/* CMs (Solo Admin o visible como informativo) */}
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
                              style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${sel ? "#BD0000" : "#252525"}`, background: sel ? "#2d0000" : "#111", color: sel ? "#fff" : "#777", fontSize: 13, cursor: "pointer", fontWeight: sel ? 700 : 500 }}>
                              {cm}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* RECURRENCIA Y DÍA */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>Frecuencia y Día de Publicación *</div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                      {RECURRENCIAS.map(r => (
                        <button type="button" key={r} onClick={() => f("recurrencia", r)}
                          style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${form.recurrencia === r ? "#BD0000" : "#252525"}`, background: form.recurrencia === r ? "#2d0000" : "#111", color: form.recurrencia === r ? "#fff" : "#777", fontSize: 13, cursor: "pointer", fontWeight: form.recurrencia === r ? 700 : 400 }}>
                          {r}
                        </button>
                      ))}
                    </div>

                    {(form.recurrencia === "Una vez" || form.recurrencia === "Semanal") && (
                      <select value={form.dia} onChange={e => f("dia", e.target.value)}
                        style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: form.dia ? "#0F172A" : "#64748B", borderRadius: 8, padding: "11px 12px", fontSize: 14 }}>
                        <option value="">Selecciona día de la semana...</option>
                        {DIAS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    )}

                    {form.recurrencia === "Personalizado" && (
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {DIAS.map(d => {
                          const sel = form.diasPersonalizados?.includes(d);
                          return (
                            <button type="button" key={d} onClick={() => {
                              const curr = form.diasPersonalizados || [];
                              f("diasPersonalizados", sel ? curr.filter(x => x !== d) : [...curr, d]);
                            }}
                              style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${sel ? "#002B5C" : "#CBD5E1"}`, background: sel ? "#002B5C" : "#FFFFFF", color: sel ? "#FFFFFF" : "#475569", fontSize: 13, cursor: "pointer", fontWeight: sel ? 700 : 400 }}>
                              {DIAS_CORTO[d]}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* FECHAS ESPECÍFICAS */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 8, fontWeight: 700, textTransform: "uppercase" }}>📅 Fechas exactas (opcional — calcula el día automáticamente)</div>
                    <MiniCalendar
                      selected={form.fechasEspecificas || []}
                      onChange={fechas => {
                        f("fechasEspecificas", fechas);
                        if (fechas.length > 0 && !form.dia) {
                          const sorted = [...fechas].sort();
                          const dt = new Date(sorted[0] + "T12:00:00");
                          const diasMap = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
                          f("dia", diasMap[dt.getDay()]);
                        }
                      }}
                    />
                  </div>

                  {/* LINK RECURSOS */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Link de materiales / Drive / ClickUp</div>
                    <input value={form.link} onChange={e => f("link", e.target.value)} placeholder="https://drive.google.com/... o link de ClickUp"
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14 }} />
                  </div>

                  {/* BRIEF / NOTAS */}
                  <div style={{ gridColumn: "1/-1" }}>
                    <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Brief / Copy / Instrucciones</div>
                    <textarea value={form.notas} onChange={e => f("notas", e.target.value)} placeholder="Objetivo comercial, copy sugerido, etiquetas, links de compra..." rows={3}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "11px 12px", fontSize: 14, resize: "vertical", fontFamily: "inherit" }} />
                  </div>

                  {/* ESTATUS (Solo Admin) */}
                  {isAdmin && (
                    <div style={{ gridColumn: "1/-1" }}>
                      <div style={{ fontSize: 12, color: "#002B5C", marginBottom: 6, fontWeight: 700, textTransform: "uppercase" }}>Estatus</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {ESTATUS.map(e => (
                          <button type="button" key={e} onClick={() => f("estatus", e)}
                            style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${form.estatus === e ? "#BD0000" : "#222"}`, background: form.estatus === e ? "#2d0000" : "#111", color: form.estatus === e ? "#fff" : "#666", fontSize: 12, cursor: "pointer", fontWeight: form.estatus === e ? 700 : 400 }}>
                            {e}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PRODUCCIÓN PREVIA */}
                  <div style={{ gridColumn: "1/-1", marginTop: 8 }}>
                    <div style={{ borderTop: "1px solid #CBD5E1", paddingTop: 18, marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>🎬 ¿Requiere producción de Branded Content?</div>
                        <button type="button" onClick={() => f("requiereProduccion", !form.requiereProduccion)}
                          style={{ padding: "5px 14px", borderRadius: 20, border: "none", background: form.requiereProduccion ? "#BD0000" : "#222", color: form.requiereProduccion ? "#fff" : "#888", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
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
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>TIPO DE LEVANTAMIENTO *</div>
                          <select value={form.prodTipo} onChange={e => f("prodTipo", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                            {PROD_TIPOS.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>ORIENTACIÓN / FORMATO *</div>
                          <select value={form.prodFormato} onChange={e => f("prodFormato", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                            {PROD_FORMATOS.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>DURACIÓN ESTIMADA / CANTIDAD</div>
                          <input type="text" value={form.prodDuracion} onChange={e => f("prodDuracion", e.target.value)} placeholder="Ej. 30-45 seg, 10 fotos, 3 cápsulas..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>TALENTO / LOCACIÓN REQUERIDA</div>
                          <input type="text" value={form.prodTalentoLocacion} onChange={e => f("prodTalentoLocacion", e.target.value)} placeholder="Ej. 2 jugadores Varonil, Estadio AKRON..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>FECHA IDEAL DE ENTREGA</div>
                          <input type="date" value={form.fechaEntregaProduccion} onChange={e => f("fechaEntregaProduccion", e.target.value)}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13, colorScheme: "light" }} />
                        </div>

                        <div>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>¿QUIÉN AUTORIZA EL CORTE FINAL?</div>
                          <input type="text" value={form.clienteAutoriza} onChange={e => f("clienteAutoriza", e.target.value)} placeholder="Ej. MKT, Caliente, Comercial..."
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }} />
                        </div>

                        <div style={{ gridColumn: "1/-1" }}>
                          <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>DETALLES / REFERENCIAS DE PRODUCCIÓN</div>
                          <textarea value={form.notasProduccion} onChange={e => f("notasProduccion", e.target.value)} placeholder="Guion, menciones obligatorias de marca, vestuario, referencias..." rows={2}
                            style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13, resize: "vertical", fontFamily: "inherit" }} />
                        </div>

                        {isAdmin && (
                          <>
                            <div style={{ gridColumn: "1/-1", borderTop: "1px solid #E2E8F0", paddingTop: 12, marginTop: 2, fontSize: 11, fontWeight: 800, color: "#002B5C" }}>
                              🔒 ASIGNACIÓN INTERNA (SOLO BRANDED CONTENT)
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>RESPONSABLE DE PRODUCCIÓN</div>
                              <select value={form.cmProduccion} onChange={e => f("cmProduccion", e.target.value)}
                                style={{ width: "100%", background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#0F172A", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                                <option value="">Por asignar...</option>
                                {CMS.map(o => <option key={o} value={o}>{o}</option>)}
                              </select>
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: "#777", marginBottom: 6, fontWeight: 700 }}>ESTATUS PRODUCCIÓN</div>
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

            {/* ─── VISTA 4: AUDITORÍA Y MÉTRICAS (PARA CRECIMIENTO DE ÁREA) ─── */}
            {view === "resumen" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 24 }}>
                  {[
                    ["Total Solicitudes", compromisos.length, "#002B5C", "#FFFFFF"],
                    ["✅ Publicados", compromisos.filter(c => c.estatus === "✅ Publicado").length, "#166534", "#FFFFFF"],
                    ["🎬 Con Producción BC", statsAuditoria.conProduccion, "#FFFFFF", "#002B5C"],
                    ["🚨 Extemporáneos", statsAuditoria.extemporaneos, "#CE1126", "#FFFFFF"],
                  ].map(([label, val, bg, color]) => (
                    <div key={label} style={{ background: bg, borderRadius: 12, padding: "20px 16px", textAlign: "center" }}>
                      <div style={{ fontSize: 32, fontWeight: 800, color }}>{val}</div>
                      <div style={{ fontSize: 12, color, opacity: 0.9, marginTop: 4, fontWeight: 600 }}>{label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                  {/* Por Área Solicitante */}
                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14 }}>🏢 Demanda por Área Solicitante</div>
                    {Object.entries(statsAuditoria.porArea).map(([area, count]) => (
                      <div key={area} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "#1E293B" }}>{area}</span>
                          <span style={{ fontWeight: 700, color: "#002B5C" }}>{count}</span>
                        </div>
                        <div style={{ height: 5, background: "#E2E8F0", borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${compromisos.length ? (count / compromisos.length) * 100 : 0}%`, background: "#002B5C", borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Por Canal */}
                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14 }}>📡 Impactos por Canal</div>
                    {Object.entries(statsAuditoria.porCanal).map(([canal, count]) => (
                      <div key={canal} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "#1E293B" }}>{canal}</span>
                          <span style={{ fontWeight: 700, color: "#002B5C" }}>{count}</span>
                        </div>
                        <div style={{ height: 5, background: "#E2E8F0", borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${compromisos.length ? Math.min(100, (count / compromisos.length) * 100) : 0}%`, background: "#16A34A", borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Carga por CM */}
                  <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,43,92,0.05)" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 14 }}>👤 Carga y Cumplimiento por CM</div>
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
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #F4F7FB; } ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 3px; }
        button:hover { opacity: 0.88; } select:focus, input:focus, textarea:focus { outline: 1px solid #BD0000; }
      `}</style>
    </div>
  );
}
