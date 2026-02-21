import { useState, useEffect, useCallback } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const MONTHS = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre",
];
const WD_SHORT = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const WD_FULL  = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

const YEARS = Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i);
const CYCLE_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// ─── CSS (injected once) ──────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap');

  .cl-root *, .cl-root *::before, .cl-root *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .cl-root {
    --bg: #f2f2ee;
    --surface: #ffffff;
    --surface-2: #efefea;
    --border: #d8d8d4;
    --border-strong: #b8b8b4;
    --text: #111110;
    --text-2: #555553;
    --text-3: #999997;
    --T-bg: #1a3356;
    --T-border: #122540;
    --T-text: #ffffff;
    --T-num: rgba(255,255,255,0.45);
    --D-bg: #e4f2ea;
    --D-border: #9ecfb0;
    --D-text: #1a5c35;
    --D-num: #3d9960;
    --D-accent: #2d8a52;
    --radius: 8px;
    --sh1: 0 1px 3px rgba(0,0,0,0.07);
    --sh2: 0 4px 12px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06);
    --sh3: 0 8px 24px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.06);
    --ease: cubic-bezier(0.4,0,0.2,1);

    font-family: 'Geist', system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    padding: 2rem 1.5rem 4rem;
  }

  .cl-page { max-width: 900px; margin: 0 auto; }

  /* TOPBAR */
  .cl-topbar {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.75rem; padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--border); gap: 1rem; flex-wrap: wrap;
  }
  .cl-brand { display: flex; align-items: center; gap: 0.6rem; }
  .cl-brand-icon {
    width: 28px; height: 28px; background: var(--text); border-radius: 6px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .cl-brand-icon svg { width: 14px; height: 14px; stroke: #fff; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .cl-brand-name { font-size: 0.9rem; font-weight: 600; letter-spacing: -0.01em; }
  .cl-btn-print {
    font-family: 'Geist', sans-serif; font-size: 0.78rem; font-weight: 500;
    background: var(--surface); color: var(--text-2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 0.4rem 0.85rem; cursor: pointer;
    display: flex; align-items: center; gap: 0.4rem; box-shadow: var(--sh1);
    transition: border-color 0.15s, color 0.15s, box-shadow 0.15s;
  }
  .cl-btn-print:hover { border-color: var(--border-strong); color: var(--text); box-shadow: var(--sh2); }
  .cl-btn-print svg { width: 13px; height: 13px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

  /* CONTROLS */
  .cl-controls-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 1rem 1.25rem; margin-bottom: 1rem;
    display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end;
    box-shadow: var(--sh1);
  }
  .cl-field { display: flex; flex-direction: column; gap: 0.3rem; }
  .cl-field-label { font-size: 0.65rem; font-weight: 600; color: var(--text-3); letter-spacing: 0.06em; text-transform: uppercase; }
  .cl-select {
    font-family: 'Geist', sans-serif; font-size: 0.82rem; font-weight: 500;
    background: var(--surface-2); color: var(--text); border: 1px solid var(--border);
    border-radius: 6px; padding: 0.38rem 2rem 0.38rem 0.65rem;
    cursor: pointer; outline: none; appearance: none; -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23888'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 0.6rem center;
    transition: border-color 0.15s;
  }
  .cl-select:hover, .cl-select:focus { border-color: var(--border-strong); }

  /* Segmented */
  .cl-seg {
    display: flex; background: var(--surface-2); border: 1px solid var(--border);
    border-radius: 6px; padding: 2px; gap: 2px;
  }
  .cl-seg-btn {
    font-family: 'Geist', sans-serif; font-size: 0.78rem; font-weight: 500;
    background: transparent; color: var(--text-2); border: none;
    padding: 0.28rem 0.8rem; border-radius: 4px; cursor: pointer; white-space: nowrap;
    transition: color 0.15s, background 0.15s, box-shadow 0.15s;
  }
  .cl-seg-btn:hover { color: var(--text); }
  .cl-seg-btn.active { background: var(--surface); color: var(--text); box-shadow: var(--sh1); font-weight: 600; }

  /* EXTRA CONFIG */
  .cl-extra-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 0.9rem 1.25rem; margin-bottom: 1rem;
    display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end;
    box-shadow: var(--sh1);
  }
  .cl-config-tag {
    display: inline-flex; align-items: center; gap: 0.35rem;
    background: var(--surface-2); border: 1px solid var(--border);
    border-radius: 20px; padding: 0.25rem 0.75rem;
    font-size: 0.7rem; font-weight: 500; color: var(--text-3); align-self: flex-end;
  }
  .cl-config-tag-dot { width: 6px; height: 6px; background: var(--text-3); border-radius: 50%; display: inline-block; }

  /* STATS */
  .cl-stats-row { display: flex; gap: 0.6rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
  .cl-stat-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
    padding: 0.85rem 1.1rem; flex: 1; min-width: 120px;
    box-shadow: var(--sh1); display: flex; flex-direction: column; gap: 0.15rem;
  }
  .cl-stat-card.sc-T { border-left: 3px solid var(--T-bg); }
  .cl-stat-card.sc-D { border-left: 3px solid var(--D-accent); }
  .cl-stat-card.sc-F { border-left: 3px solid var(--border-strong); }
  .cl-stat-num { font-family: 'Geist Mono', monospace; font-size: 1.8rem; font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
  .cl-stat-lbl { font-size: 0.67rem; font-weight: 500; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.05em; }

  /* NAV */
  .cl-cal-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.6rem; }
  .cl-cal-month { font-size: 1.05rem; font-weight: 600; letter-spacing: -0.02em; }
  .cl-nav-btns { display: flex; gap: 0.3rem; }
  .cl-nav-btn {
    width: 30px; height: 30px; background: var(--surface); border: 1px solid var(--border);
    border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    color: var(--text-2); font-size: 0.9rem; box-shadow: var(--sh1);
    transition: border-color 0.15s, color 0.15s, box-shadow 0.15s;
  }
  .cl-nav-btn:hover { border-color: var(--border-strong); color: var(--text); box-shadow: var(--sh2); }

  /* CALENDAR GRID */
  .cl-cal-wrap { border: 2px solid var(--border-strong); border-radius: 10px; overflow: hidden; }
  .cl-week-header {
    display: grid; grid-template-columns: repeat(7, 1fr);
    background: var(--surface-2); border-bottom: 2px solid var(--border-strong);
  }
  .cl-wh {
    font-size: 0.62rem; font-weight: 700; color: var(--text-2);
    text-align: center; padding: 0.5rem 0; letter-spacing: 0.08em; text-transform: uppercase;
    border-right: 1px solid var(--border);
  }
  .cl-wh:last-child { border-right: none; }
  .cl-days-grid { display: grid; grid-template-columns: repeat(7, 1fr); }

  /* DAY CELL */
  .cl-day {
    aspect-ratio: 1; min-height: 76px;
    display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between;
    padding: 0.5rem 0.55rem 0.45rem;
    cursor: pointer; user-select: none; position: relative;
    border-right: 2px solid var(--border-strong);
    border-bottom: 2px solid var(--border-strong);
    background: var(--surface);
    transition: filter 0.13s var(--ease);
  }
  .cl-day:nth-child(7n) { border-right: none; }
  .cl-day.empty {
    background: var(--bg);
    border-right-color: var(--border);
    border-bottom-color: var(--border);
    cursor: default; pointer-events: none;
  }
  .cl-day:not(.empty):hover { filter: brightness(0.93); z-index: 1; }

  /* T state */
  .cl-day.state-T { background: var(--T-bg); border-right-color: var(--T-border); border-bottom-color: var(--T-border); }
  .cl-day.state-T:hover { filter: brightness(1.12); }

  /* D state */
  .cl-day.state-D { background: var(--D-bg); border-right-color: var(--D-border); border-bottom-color: var(--D-border); }

  /* Today */
  .cl-day.is-today { box-shadow: inset 0 0 0 2px #333; }
  .cl-day.state-T.is-today { box-shadow: inset 0 0 0 2px rgba(255,255,255,0.5); }
  .cl-day.state-D.is-today { box-shadow: inset 0 0 0 2px var(--D-text); }

  /* Day number */
  .cl-day-num { font-family: 'Geist Mono', monospace; font-size: 0.68rem; font-weight: 600; line-height: 1; color: var(--text-3); }
  .cl-day.state-T .cl-day-num { color: var(--T-num); }
  .cl-day.state-D .cl-day-num { color: var(--D-num); }

  /* Badge */
  .cl-day-badge {
    align-self: flex-end; width: 30px; height: 30px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.9rem; font-weight: 900; line-height: 1;
    background: transparent; color: transparent;
  }
  .cl-day.state-T .cl-day-badge {
    background: rgba(255,255,255,0.18); color: #fff;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25);
  }
  .cl-day.state-D .cl-day-badge { background: var(--D-accent); color: #fff; }

  /* Note dot */
  .cl-note-dot { position: absolute; top: 5px; right: 5px; width: 4px; height: 4px; border-radius: 50%; background: var(--text-3); }
  .cl-day.state-T .cl-note-dot { background: rgba(255,255,255,0.45); }
  .cl-day.state-D .cl-note-dot { background: var(--D-text); opacity: 0.5; }

  /* LEGEND */
  .cl-legend {
    display: flex; gap: 1.25rem; margin-top: 1rem; padding: 0.65rem 1rem;
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    font-size: 0.73rem; font-weight: 500; color: var(--text-2); flex-wrap: wrap;
  }
  .cl-leg-item { display: flex; align-items: center; gap: 0.45rem; }
  .cl-leg-swatch { width: 20px; height: 20px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 800; }
  .cl-leg-T { background: var(--T-bg); color: var(--T-text); }
  .cl-leg-D { background: var(--D-bg); color: var(--D-text); border: 1px solid var(--D-border); }
  .cl-leg-hint { color: var(--text-3); font-style: italic; }

  /* MODAL */
  .cl-modal-overlay {
    position: fixed; inset: 0; background: rgba(10,10,10,0.38);
    backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
    display: flex; align-items: center; justify-content: center;
    z-index: 300; opacity: 0; pointer-events: none; transition: opacity 0.17s;
  }
  .cl-modal-overlay.open { opacity: 1; pointer-events: all; }
  .cl-modal {
    background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
    padding: 1.6rem; width: min(380px, 92vw); box-shadow: var(--sh3);
    transform: translateY(10px); opacity: 0;
    transition: transform 0.2s var(--ease), opacity 0.17s;
  }
  .cl-modal-overlay.open .cl-modal { transform: translateY(0); opacity: 1; }
  .cl-modal-title { font-size: 0.95rem; font-weight: 600; letter-spacing: -0.01em; margin-bottom: 0.15rem; }
  .cl-modal-sub { font-size: 0.76rem; color: var(--text-3); margin-bottom: 1.4rem; }

  .cl-state-opts { display: grid; grid-template-columns: repeat(3,1fr); gap: 0.5rem; margin-bottom: 1.1rem; }
  .cl-s-opt {
    border: 1px solid var(--border); border-radius: var(--radius);
    padding: 0.8rem 0.4rem 0.75rem; text-align: center; cursor: pointer;
    background: var(--surface-2); transition: border-color 0.13s, background 0.13s, box-shadow 0.13s;
  }
  .cl-s-opt:hover { border-color: var(--border-strong); background: var(--surface); box-shadow: var(--sh1); }
  .cl-s-opt.active { background: var(--text); border-color: var(--text); box-shadow: var(--sh2); }
  .cl-s-opt.active .cl-s-letter, .cl-s-opt.active .cl-s-lbl { color: #fff !important; }
  .cl-s-letter { font-size: 1.6rem; font-weight: 700; display: block; line-height: 1; margin-bottom: 0.18rem; color: var(--text); }
  .cl-s-lbl { font-size: 0.6rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.07em; color: var(--text-3); }
  .cl-s-opt.opt-free .cl-s-letter { color: var(--text-3); }

  .cl-note-lbl { font-size: 0.67rem; font-weight: 600; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.4rem; }
  .cl-note-ta {
    font-family: 'Geist', sans-serif; font-size: 0.82rem;
    width: 100%; background: var(--surface-2); color: var(--text);
    border: 1px solid var(--border); border-radius: 6px;
    padding: 0.5rem 0.65rem; resize: none; height: 60px; outline: none;
    transition: border-color 0.13s;
  }
  .cl-note-ta:focus { border-color: var(--border-strong); }
  .cl-note-ta::placeholder { color: var(--text-3); }

  .cl-modal-footer { display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1.1rem; }
  .cl-btn-ghost {
    font-family: 'Geist', sans-serif; font-size: 0.77rem; font-weight: 500;
    background: none; border: 1px solid var(--border); color: var(--text-2);
    padding: 0.43rem 0.95rem; border-radius: 6px; cursor: pointer;
    transition: border-color 0.13s, color 0.13s;
  }
  .cl-btn-ghost:hover { border-color: var(--border-strong); color: var(--text); }
  .cl-btn-primary {
    font-family: 'Geist', sans-serif; font-size: 0.77rem; font-weight: 600;
    background: var(--text); color: #fff; border: 1px solid var(--text);
    padding: 0.43rem 1.05rem; border-radius: 6px; cursor: pointer;
    transition: opacity 0.13s, box-shadow 0.13s;
  }
  .cl-btn-primary:hover { opacity: 0.82; box-shadow: var(--sh2); }

  /* RESPONSIVE */
  @media (max-width: 600px) {
    .cl-root { padding: 1rem 0.75rem 3rem; }
    .cl-day { min-height: 50px; padding: 0.35rem 0.35rem 0.3rem; }
    .cl-day-badge { width: 22px; height: 22px; font-size: 0.72rem; }
    .cl-day-num { font-size: 0.6rem; }
    .cl-stat-num { font-size: 1.5rem; }
  }
  @media (max-width: 400px) {
    .cl-day { min-height: 40px; padding: 0.25rem; }
    .cl-day-badge { width: 18px; height: 18px; font-size: 0.6rem; border-radius: 3px; }
  }

  /* PRINT */
  @media print {
    .cl-root { background: white; padding: 1cm; min-height: unset; }
    .cl-btn-print, .cl-controls-card, .cl-extra-card, .cl-stats-row,
    .cl-nav-btns, .cl-legend, .cl-modal-overlay { display: none !important; }
    .cl-cal-wrap { border: 2px solid #aaa; border-radius: 0; }
    .cl-week-header { background: #f0f0f0; border-bottom: 2px solid #aaa; }
    .cl-wh { color: #444; }
    .cl-day { border-right-color: #ccc; border-bottom-color: #ccc; min-height: 56px; }
    .cl-day.empty { background: #f9f9f9; }
    .cl-day.state-T { background: #cce0f5 !important; border-right-color: #88b8e0 !important; border-bottom-color: #88b8e0 !important; }
    .cl-day.state-T .cl-day-badge { background: rgba(0,0,0,0.1) !important; color: #0d2a4a !important; box-shadow: none !important; }
    .cl-day.state-T .cl-day-num { color: #1a3a60 !important; }
    .cl-day.state-D { background: #d0edda !important; border-right-color: #80c898 !important; border-bottom-color: #80c898 !important; }
    .cl-day.state-D .cl-day-badge { background: rgba(0,0,0,0.07) !important; color: #0d4020 !important; }
    .cl-day.state-D .cl-day-num { color: #1a5c35 !important; }
    .cl-day.is-today { box-shadow: inset 0 0 0 2px #555 !important; }
  }
`;

// ─── Helper: auto-compute state ───────────────────────────────────────────────
function computeAuto(d, dow, mode, startDay, dpw, cycleDay, cycleState, year, month) {
  if (mode === "weekly") {
    const days = Array.from({ length: dpw }, (_, i) => (startDay + i) % 7);
    return days.includes(dow) ? "T" : "D";
  }
  if (mode === "7x7") {
    const diff = Math.round(
      (new Date(year, month, d) - new Date(year, month, cycleDay)) / 86400000
    );
    const pos = ((diff % 14) + 14) % 14;
    return pos < 7
      ? cycleState === "T" ? "T" : "D"
      : cycleState === "T" ? "D" : "T";
  }
  return "free";
}

// ─── Modal component ──────────────────────────────────────────────────────────
function Modal({ open, day, month, year, state, note, onClose, onSave }) {
  const [selState, setSelState] = useState(state);
  const [noteVal, setNoteVal] = useState(note);

  useEffect(() => { setSelState(state); setNoteVal(note); }, [state, note, open]);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!day) return null;

  const opts = [
    { s: "T", label: "Trabajo" },
    { s: "D", label: "Descanso" },
    { s: "free", label: "Sin marcar", free: true },
  ];

  return (
    <div
      className={`cl-modal-overlay${open ? " open" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="cl-modal">
        <div className="cl-modal-title">
          {day.d} de {MONTHS[month]} {year}
        </div>
        <div className="cl-modal-sub">{WD_FULL[day.dow]}</div>

        <div className="cl-state-opts">
          {opts.map(({ s, label, free }) => (
            <div
              key={s}
              className={`cl-s-opt${free ? " opt-free" : ""}${selState === s ? " active" : ""}`}
              onClick={() => setSelState(s)}
            >
              <span className="cl-s-letter">{s === "free" ? "—" : s}</span>
              <span className="cl-s-lbl">{label}</span>
            </div>
          ))}
        </div>

        <div className="cl-note-lbl">Nota (opcional)</div>
        <textarea
          className="cl-note-ta"
          value={noteVal}
          onChange={(e) => setNoteVal(e.target.value)}
          placeholder="Festivo, guardia, turno especial…"
        />

        <div className="cl-modal-footer">
          <button className="cl-btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="cl-btn-primary" onClick={() => onSave(selState, noteVal.trim())}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function CalendarioLaboral() {
  const today = new Date();

  const [mode, setMode]           = useState("weekly");
  const [year, setYear]           = useState(today.getFullYear());
  const [month, setMonth]         = useState(today.getMonth());
  const [startDay, setStartDay]   = useState(1);
  const [dpw, setDpw]             = useState(5);
  const [cycleDay, setCycleDay]   = useState(1);
  const [cycleState, setCycleState] = useState("T");

  // db: { [y]: { [m]: { [d]: { state, note } } } }
  const [db, setDb] = useState({});

  // modal
  const [modal, setModal] = useState({ open: false, day: null, state: "free", note: "" });

  // Inject CSS once
  useEffect(() => {
    if (document.getElementById("cl-styles")) return;
    const style = document.createElement("style");
    style.id = "cl-styles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }, []);

  // ── DB helpers ──
  const getDay = useCallback((y, m, d) => {
    return db[y]?.[m]?.[d] ?? { state: "auto", note: "" };
  }, [db]);

  const setDay = useCallback((y, m, d, val) => {
    setDb(prev => ({
      ...prev,
      [y]: { ...prev[y], [m]: { ...prev[y]?.[m], [d]: val } },
    }));
  }, []);

  // ── Resolve state ──
  const resolve = useCallback((d, dow) => {
    const rec = getDay(year, month, d);
    if (!rec.state || rec.state === "auto") {
      return computeAuto(d, dow, mode, startDay, dpw, cycleDay, cycleState, year, month);
    }
    return rec.state;
  }, [getDay, year, month, mode, startDay, dpw, cycleDay, cycleState]);

  // ── Nav ──
  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // ── Open modal ──
  const openModal = (d, dow, st, rec) => {
    setModal({ open: true, day: { d, dow }, state: st, note: rec.note || "" });
  };

  // ── Save modal ──
  const saveModal = (selState, noteVal) => {
    if (!modal.day) return;
    const { d, dow } = modal.day;
    const a = computeAuto(d, dow, mode, startDay, dpw, cycleDay, cycleState, year, month);
    const store = (mode === "daily" || selState !== a) ? selState : "auto";
    setDay(year, month, d, { state: store, note: noteVal });
    setModal(m => ({ ...m, open: false }));
  };

  // ── Build calendar data ──
  const total = new Date(year, month + 1, 0).getDate();
  const firstDow = new Date(year, month, 1).getDay();

  let cT = 0, cD = 0, cF = 0;
  const cells = [];

  // empty lead cells
  for (let i = 0; i < firstDow; i++) {
    cells.push({ empty: true, key: `e${i}` });
  }

  for (let d = 1; d <= total; d++) {
    const dow = new Date(year, month, d).getDay();
    const st  = resolve(d, dow);
    const rec = getDay(year, month, d);
    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
    if (st === "T") cT++; else if (st === "D") cD++; else cF++;
    cells.push({ d, dow, st, rec, isToday, key: `d${d}` });
  }

  return (
    <div className="cl-root">
      <div className="cl-page">

        {/* TOPBAR */}
        <header className="cl-topbar">
          <div className="cl-brand">
            <div className="cl-brand-icon">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
              </svg>
            </div>
            <span className="cl-brand-name">Calendario Laboral</span>
          </div>
          <button className="cl-btn-print" onClick={() => window.print()}>
            <svg viewBox="0 0 24 24">
              <polyline points="6 9 6 2 18 2 18 9"/>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect x="6" y="14" width="12" height="8"/>
            </svg>
            Imprimir / PDF
          </button>
        </header>

        {/* CONTROLS */}
        <div className="cl-controls-card">
          <div className="cl-field">
            <span className="cl-field-label">Mes</span>
            <select className="cl-select" value={month} onChange={e => setMonth(+e.target.value)}>
              {MONTHS.map((n, i) => <option key={i} value={i}>{n}</option>)}
            </select>
          </div>
          <div className="cl-field">
            <span className="cl-field-label">Año</span>
            <select className="cl-select" value={year} onChange={e => setYear(+e.target.value)}>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="cl-field">
            <span className="cl-field-label">Modo</span>
            <div className="cl-seg">
              {[["weekly","Semanal"],["daily","Diario"],["7x7","7 × 7"]].map(([m, label]) => (
                <button
                  key={m}
                  className={`cl-seg-btn${mode === m ? " active" : ""}`}
                  onClick={() => setMode(m)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* EXTRA CONFIG */}
        {mode !== "daily" && (
          <div className="cl-extra-card">
            {mode === "weekly" && (
              <>
                <div className="cl-field">
                  <span className="cl-field-label">Inicio semana</span>
                  <select className="cl-select" value={startDay} onChange={e => setStartDay(+e.target.value)}>
                    <option value={1}>Lunes</option>
                    <option value={2}>Martes</option>
                    <option value={3}>Miércoles</option>
                    <option value={4}>Jueves</option>
                    <option value={5}>Viernes</option>
                  </select>
                </div>
                <div className="cl-field">
                  <span className="cl-field-label">Días por semana</span>
                  <select className="cl-select" value={dpw} onChange={e => setDpw(+e.target.value)}>
                    <option value={5}>5 días (Lun–Vie)</option>
                    <option value={4}>4 días</option>
                    <option value={6}>6 días</option>
                  </select>
                </div>
                <div className="cl-config-tag">
                  <span className="cl-config-tag-dot" /> calculado automáticamente
                </div>
              </>
            )}
            {mode === "7x7" && (
              <>
                <div className="cl-field">
                  <span className="cl-field-label">Día inicio del ciclo</span>
                  <select className="cl-select" value={cycleDay} onChange={e => setCycleDay(+e.target.value)}>
                    {CYCLE_DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="cl-field">
                  <span className="cl-field-label">Ese día es</span>
                  <select className="cl-select" value={cycleState} onChange={e => setCycleState(e.target.value)}>
                    <option value="T">Trabajo (T)</option>
                    <option value="D">Descanso (D)</option>
                  </select>
                </div>
                <div className="cl-config-tag">
                  <span className="cl-config-tag-dot" /> 7 días trabajo · 7 días descanso
                </div>
              </>
            )}
          </div>
        )}

        {/* STATS */}
        <div className="cl-stats-row">
          <div className="cl-stat-card sc-T">
            <span className="cl-stat-num">{cT}</span>
            <span className="cl-stat-lbl">Días de trabajo</span>
          </div>
          <div className="cl-stat-card sc-D">
            <span className="cl-stat-num">{cD}</span>
            <span className="cl-stat-lbl">Días de descanso</span>
          </div>
          <div className="cl-stat-card sc-F">
            <span className="cl-stat-num">{cF}</span>
            <span className="cl-stat-lbl">Sin marcar</span>
          </div>
        </div>

        {/* NAV */}
        <div className="cl-cal-nav">
          <span className="cl-cal-month">{MONTHS[month]} {year}</span>
          <div className="cl-nav-btns">
            <button className="cl-nav-btn" onClick={prevMonth}>←</button>
            <button className="cl-nav-btn" onClick={nextMonth}>→</button>
          </div>
        </div>

        {/* CALENDAR */}
        <div className="cl-cal-wrap">
          <div className="cl-week-header">
            {WD_SHORT.map(w => <div key={w} className="cl-wh">{w}</div>)}
          </div>
          <div className="cl-days-grid">
            {cells.map(cell => {
              if (cell.empty) return <div key={cell.key} className="cl-day empty" />;
              const { d, dow, st, rec, isToday, key } = cell;
              return (
                <div
                  key={key}
                  className={`cl-day state-${st}${isToday ? " is-today" : ""}`}
                  onClick={() => openModal(d, dow, st, rec)}
                >
                  <div className="cl-day-num">{String(d).padStart(2, "0")}</div>
                  <div className="cl-day-badge">
                    {st === "T" ? "T" : st === "D" ? "D" : ""}
                  </div>
                  {rec.note && <div className="cl-note-dot" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* LEGEND */}
        <div className="cl-legend">
          <div className="cl-leg-item">
            <span className="cl-leg-swatch cl-leg-T">T</span> Día de trabajo
          </div>
          <div className="cl-leg-item">
            <span className="cl-leg-swatch cl-leg-D">D</span> Día de descanso
          </div>
          <div className="cl-leg-item cl-leg-hint">Clic en cualquier día para editar</div>
        </div>

      </div>

      {/* MODAL */}
      <Modal
        open={modal.open}
        day={modal.day}
        month={month}
        year={year}
        state={modal.state}
        note={modal.note}
        onClose={() => setModal(m => ({ ...m, open: false }))}
        onSave={saveModal}
      />
    </div>
  );
}
