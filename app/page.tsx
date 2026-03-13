"use client";

import { useState, useEffect } from "react";
import {
  ShoppingBasket,
  Package,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ShoppingCart,
  Loader2,
  Smile,
  Trash2,
  Plus,
  Minus,
  X,
} from "lucide-react";

/* ── Types ─────────────────────────────────────────────────────────── */
type Tab = "todos" | "por_acabar" | "agotados";

interface GroceryItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  emoji: string;
  color: string;
}

type FormState = {
  name: string; category: string; quantity: number;
  minQuantity: number; unit: string; emoji: string; color: string;
};

type Counts = { todos: number; por_acabar: number; agotados: number };

/* ── Constants ─────────────────────────────────────────────────────── */
const EMOJIS = ["🍚","🫙","🍬","🥛","🥚","🫘","🧅","🧄","🥕","🍅","🧀","🍞","🥩","🐟","🫒","🌽","🧂","🍋","🥦","🧁"];
const COLORS = ["bg-yellow-100","bg-orange-100","bg-pink-100","bg-blue-100","bg-green-100","bg-amber-100","bg-purple-100","bg-red-100","bg-gray-100"];
const EMPTY_FORM: FormState = { name: "", category: "", quantity: 1, minQuantity: 2, unit: "kg", emoji: "🍚", color: "bg-yellow-100" };

const STATUS_STYLES = {
  disponible: { label: "Disponible", badge: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200" },
  por_acabar: { label: "Por acabar", badge: "bg-amber-100 text-amber-700 ring-1 ring-amber-200" },
  agotado:    { label: "Agotado",    badge: "bg-red-100 text-red-600 ring-1 ring-red-200" },
};

/* ── Helpers ───────────────────────────────────────────────────────── */
function getStatus(item: GroceryItem) {
  if (item.quantity === 0) return "agotado" as const;
  if (item.quantity <= item.minQuantity) return "por_acabar" as const;
  return "disponible" as const;
}

/* ══════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════════════════════════════════ */

function ItemCard({ item, onUpdateQty, onDelete }: {
  item: GroceryItem;
  onUpdateQty: (id: number, delta: number) => void;
  onDelete: (id: number) => void;
}) {
  const status = getStatus(item);
  const s = STATUS_STYLES[status];
  const barColor = { disponible: "bg-emerald-400", por_acabar: "bg-amber-400", agotado: "bg-red-400" }[status];

  return (
    <div className="group relative flex items-center gap-4 bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-sm hover:shadow-lg border border-white transition-all duration-200 hover:-translate-y-0.5 overflow-hidden">
      {/* Status bar */}
      <div className={`absolute left-0 top-3 bottom-3 w-1 ${barColor} rounded-full`} />

      {/* Emoji icon */}
      <div className={`${item.color} w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm ml-2`}>
        {item.emoji}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-bold text-gray-900 text-sm leading-tight">{item.name}</p>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{s.label}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">
          Mín: {item.minQuantity} · {item.unit}
        </p>

        {/* Controls */}
        <div className="mt-2.5 flex items-center gap-2">
          <button
            onClick={() => onUpdateQty(item.id, -1)}
            aria-label="Disminuir"
            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-90"
          ><Minus size={12} /></button>
          <span className="text-lg font-black text-gray-900 min-w-[1.75rem] text-center tabular-nums">
            {item.quantity}
          </span>
          <button
            onClick={() => onUpdateQty(item.id, 1)}
            aria-label="Aumentar"
            className="w-7 h-7 rounded-full flex items-center justify-center text-white transition-all active:scale-90"
            style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)" }}
          ><Plus size={12} /></button>
        </div>
      </div>

      {/* Delete — visible on hover */}
      <button
        onClick={() => onDelete(item.id)}
        aria-label="Eliminar"
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function Tabs({ activeTab, setActiveTab, counts }: {
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
  counts: Counts;
}) {
  const tabs: { key: Tab; label: string; short: string; dot: string }[] = [
    { key: "todos",      label: "Todos",      short: "Todos",    dot: "bg-gray-400"  },
    { key: "por_acabar", label: "Por acabar", short: "Acabando", dot: "bg-amber-400" },
    { key: "agotados",   label: "Agotados",   short: "Agotados", dot: "bg-red-400"   },
  ];

  return (
    <div className="flex gap-1 bg-black/5 p-1 rounded-2xl w-full">
      {tabs.map(({ key, label, short, dot }) => {
        const active = activeTab === key;
        return (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-semibold transition-all duration-200 min-w-0
              ${active ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${dot}`} />
            <span className="text-[10px] sm:text-xs truncate">
              <span className="sm:hidden">{short}</span>
              <span className="hidden sm:inline">{label}</span>
            </span>
            <span
              className={`shrink-0 text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded-full transition-all
                ${active ? "text-white" : "bg-gray-200/80 text-gray-500"}`}
              style={active ? { background: "linear-gradient(135deg,#FF6B35,#FF8E53)" } : {}}
            >
              {counts[key]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({ loading, activeTab }: { loading: boolean; activeTab: Tab }) {
  const map: Record<Tab | "loading", { icon: React.ReactNode; title: string; desc: string }> = {
    loading:    { icon: <Loader2 size={32} className="animate-spin text-gray-400" />,      title: "Cargando...",     desc: "" },
    agotados:   { icon: <CheckCircle2 size={32} className="text-emerald-400" />,            title: "Sin agotados",   desc: "Todo tu inventario está abastecido." },
    por_acabar: { icon: <Smile size={32} className="text-amber-400" />,                     title: "Todo en orden",  desc: "Tus víveres están bien abastecidos." },
    todos:      { icon: <ShoppingCart size={32} className="text-gray-400" />,               title: "Despensa vacía", desc: "Agrega tu primer vívere para empezar." },
  };
  const m = loading ? map.loading : map[activeTab];

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-3xl bg-white shadow-inner flex items-center justify-center mb-4">
        {m.icon}
      </div>
      <p className="text-gray-800 font-bold text-lg">{m.title}</p>
      {m.desc && <p className="text-gray-400 text-sm mt-1 max-w-xs">{m.desc}</p>}
    </div>
  );
}

function Modal({ form, setForm, onClose, onSave, saving }: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  const inputCls = "mt-2 w-full rounded-2xl border-2 border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium focus:outline-none focus:border-orange-300 focus:bg-white transition-all placeholder:text-gray-300";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full sm:max-w-md bg-white sm:rounded-3xl rounded-t-3xl shadow-2xl z-10 max-h-[94vh] overflow-y-auto">
        {/* Gradient header */}
        <div
          className="px-6 pt-6 pb-5 rounded-t-3xl"
          style={{ background: "linear-gradient(135deg,#FF6B35 0%,#FF8E53 100%)" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white">Nuevo vívere</h2>
              <p className="text-white/70 text-xs mt-0.5">Registra un producto en tu despensa</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-2xl bg-white/20 hover:bg-white/30 transition text-white"
            ><X size={18} /></button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Name */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nombre *</label>
            <input
              type="text"
              placeholder="ej. Arroz blanco"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className={inputCls}
            />
          </div>

          {/* Quantities */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cantidad</label>
              <input
                type="number" min={0} value={form.quantity}
                onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))}
                className={inputCls}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mínimo</label>
              <input
                type="number" min={1} value={form.minQuantity}
                onChange={e => setForm(f => ({ ...f, minQuantity: Number(e.target.value) }))}
                className={inputCls}
              />
            </div>
          </div>

          {/* Emoji picker */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Icono</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {EMOJIS.map(em => (
                <button
                  key={em} type="button"
                  onClick={() => setForm(f => ({ ...f, emoji: em }))}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all active:scale-90
                    ${form.emoji === em ? "ring-2 ring-orange-400 scale-110 shadow-md" : "bg-gray-100 hover:bg-gray-200"}`}
                  style={form.emoji === em ? { background: "linear-gradient(135deg,#FFF0E8,#FFE0CC)" } : {}}
                >{em}</button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Color de tarjeta</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button
                  key={c} type="button"
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-9 h-9 rounded-xl ${c} transition-all
                    ${form.color === c ? "ring-2 ring-orange-400 scale-110 shadow-md" : "ring-1 ring-gray-200 hover:scale-105"}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 pb-8 sm:pb-6">
          <button
            onClick={onSave}
            disabled={!form.name.trim() || saving}
            className="w-full py-4 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed transition-all text-white font-black text-base active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)", boxShadow: "0 8px 24px rgba(255,107,53,.35)" }}
          >
            {saving ? "Guardando..." : "Guardar vívere ✓"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════ */
export default function InventarioPage() {
  const [items, setItems]         = useState<GroceryItem[]>([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("todos");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [form, setForm]           = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    fetch("/api/items")
      .then(r => r.json())
      .then(data => { setItems(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const updateQty = async (id: number, delta: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const newQty = Math.max(0, item.quantity + delta);
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: newQty } : i));
    try {
      await fetch(`/api/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });
    } catch {
      setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: item.quantity } : i));
    }
  };

  const deleteItem = async (id: number) => {
    setItems(prev => prev.filter(i => i.id !== id));
    try {
      await fetch(`/api/items/${id}`, { method: "DELETE" });
    } catch {
      const res = await fetch("/api/items");
      setItems(await res.json());
    }
  };

  const addItem = async () => {
    if (!form.name.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      if (res.ok) {
        setItems(prev => [...prev, created]);
        setForm(EMPTY_FORM);
        setShowModal(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter(item => {
    const s = getStatus(item);
    if (activeTab === "por_acabar") return s === "por_acabar";
    if (activeTab === "agotados")   return s === "agotado";
    return true;
  });

  const counts: Counts = {
    todos:      items.length,
    por_acabar: items.filter(i => getStatus(i) === "por_acabar").length,
    agotados:   items.filter(i => getStatus(i) === "agotado").length,
  };

  const bgStyle = { background: "linear-gradient(160deg,#FFF8F5 0%,#F5F3FF 100%)" };

  return (
    <>
      {showModal && (
        <Modal form={form} setForm={setForm} onClose={() => setShowModal(false)} onSave={addItem} saving={saving} />
      )}

      {/* ═══ MOBILE ══════════════════════════════════════════════════ */}
      <div className="flex flex-col min-h-screen sm:hidden" style={bgStyle}>

        <header className="px-5 pt-12 pb-5">
          {/* Title row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md shrink-0"
                style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)" }}
              ><ShoppingBasket size={22} className="text-white" /></div>
              <div>
                <h1 className="text-xl font-black text-gray-900 leading-tight">Mi Despensa</h1>
                <p className="text-xs text-gray-400 font-medium">{items.length} productos</p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all"
              style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)", boxShadow: "0 6px 20px rgba(255,107,53,.4)" }}
            ><Plus size={22} /></button>
          </div>

          {/* Stats row */}
          {!loading && items.length > 0 && (
            <div className="flex gap-2 mb-4">
              <div className="flex-1 rounded-2xl p-3 bg-white/80 backdrop-blur border border-white/80 shadow-sm text-center">
                <p className="text-xl font-black text-gray-900">{counts.todos}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">Total</p>
              </div>
              <div className="flex-1 rounded-2xl p-3 bg-amber-50/80 backdrop-blur border border-amber-100 shadow-sm text-center">
                <p className="text-xl font-black text-amber-600">{counts.por_acabar}</p>
                <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wide mt-0.5">Acabando</p>
              </div>
              <div className="flex-1 rounded-2xl p-3 bg-red-50/80 backdrop-blur border border-red-100 shadow-sm text-center">
                <p className="text-xl font-black text-red-500">{counts.agotados}</p>
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-wide mt-0.5">Agotados</p>
              </div>
            </div>
          )}

          <Tabs activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />
        </header>

        <section className="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
          {filtered.length === 0 || loading
            ? <EmptyState loading={loading} activeTab={activeTab} />
            : filtered.map(item => (
                <ItemCard key={item.id} item={item} onUpdateQty={updateQty} onDelete={deleteItem} />
              ))}
        </section>

        <div className="px-5 pb-8 pt-3">
          <button
            onClick={() => setShowModal(true)}
            className="w-full py-4 rounded-2xl text-white font-black text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)", boxShadow: "0 8px 24px rgba(255,107,53,.3)" }}
          >
            <Plus size={18} /> Registrar vívere
          </button>
        </div>
      </div>

      {/* ═══ DESKTOP ════════════════════════════════════════════════ */}
      <div className="hidden sm:flex flex-col min-h-screen" style={bgStyle}>

        <header className="px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md"
              style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)" }}
            ><ShoppingBasket size={24} className="text-white" /></div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 leading-tight">Mi Despensa</h1>
              <p className="text-sm text-gray-400">{items.length} productos registrados</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {counts.agotados > 0 && (
              <span className="bg-red-100 text-red-600 text-sm font-bold px-3 py-2 rounded-2xl border border-red-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                {counts.agotados} agotado{counts.agotados > 1 ? "s" : ""}
              </span>
            )}
            {counts.por_acabar > 0 && (
              <span className="bg-amber-100 text-amber-700 text-sm font-bold px-3 py-2 rounded-2xl border border-amber-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {counts.por_acabar} por acabar
              </span>
            )}
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-white font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
              style={{ background: "linear-gradient(135deg,#FF6B35,#FF8E53)", boxShadow: "0 6px 20px rgba(255,107,53,.35)" }}
            >
              <Plus size={16} /> Registrar vívere
            </button>
          </div>
        </header>

        <div className="px-10 pb-6 max-w-7xl w-full mx-auto">
          {/* Stats */}
          {!loading && items.length > 0 && (
            <div className="flex gap-4 mb-6">
              <div className="rounded-2xl px-5 py-4 bg-white/80 backdrop-blur border border-white shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center"><Package size={20} className="text-gray-500" /></div>
                <div>
                  <p className="text-2xl font-black text-gray-900 leading-none">{counts.todos}</p>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mt-0.5">Total</p>
                </div>
              </div>
              <div className="rounded-2xl px-5 py-4 bg-amber-50/80 backdrop-blur border border-amber-100 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><AlertTriangle size={20} className="text-amber-500" /></div>
                <div>
                  <p className="text-2xl font-black text-amber-600 leading-none">{counts.por_acabar}</p>
                  <p className="text-xs font-bold text-amber-400 uppercase tracking-wide mt-0.5">Por acabar</p>
                </div>
              </div>
              <div className="rounded-2xl px-5 py-4 bg-red-50/80 backdrop-blur border border-red-100 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center"><AlertCircle size={20} className="text-red-500" /></div>
                <div>
                  <p className="text-2xl font-black text-red-500 leading-none">{counts.agotados}</p>
                  <p className="text-xs font-bold text-red-400 uppercase tracking-wide mt-0.5">Agotados</p>
                </div>
              </div>
            </div>
          )}

          <div className="max-w-sm">
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />
          </div>
        </div>

        <div className="flex-1 px-10 pb-10 max-w-7xl w-full mx-auto">
          {filtered.length === 0 || loading ? (
            <EmptyState loading={loading} activeTab={activeTab} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(item => (
                <ItemCard key={item.id} item={item} onUpdateQty={updateQty} onDelete={deleteItem} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
