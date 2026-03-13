"use client";

import { useState, useEffect } from "react";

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
  disponible: { label: "Disponible", badge: "bg-green-100 text-green-700" },
  por_acabar: { label: "Por acabar", badge: "bg-orange-100 text-orange-700" },
  agotado:    { label: "Agotado",    badge: "bg-red-100 text-red-700" },
};

/* ── Helpers ───────────────────────────────────────────────────────── */
function getStatus(item: GroceryItem) {
  if (item.quantity === 0) return "agotado" as const;
  if (item.quantity <= item.minQuantity) return "por_acabar" as const;
  return "disponible" as const;
}

/* ══════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS  (defined at module level — no remount bug)
══════════════════════════════════════════════════════════════════════ */

function ItemCard({ item, onUpdateQty, onDelete }: {
  item: GroceryItem;
  onUpdateQty: (id: number, delta: number) => void;
  onDelete: (id: number) => void;
}) {
  const s = STATUS_STYLES[getStatus(item)];
  return (
    <div className="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className={`${item.color} w-16 h-16 rounded-xl flex items-center justify-center text-2xl shrink-0`}>
        {item.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-gray-900 text-sm leading-tight">{item.name}</p>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{s.label}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">Mín: {item.minQuantity}</p>
        <p className="text-[15px] font-bold text-gray-900 mt-1">{item.quantity}</p>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={() => onUpdateQty(item.id, -1)} aria-label="Disminuir"
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition font-bold text-lg leading-none">−</button>
          <span className="w-5 text-center text-sm font-semibold text-gray-800">{item.quantity}</span>
          <button onClick={() => onUpdateQty(item.id, 1)} aria-label="Aumentar"
            className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-white hover:bg-orange-500 transition font-bold text-lg leading-none">+</button>
        </div>
        <button onClick={() => onDelete(item.id)} aria-label="Eliminar"
          className="text-[10px] text-gray-300 hover:text-red-400 transition font-medium">
          Eliminar
        </button>
      </div>
    </div>
  );
}

function Tabs({ activeTab, setActiveTab, counts }: {
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
  counts: Counts;
}) {
  const labels: Record<Tab, string>      = { todos: "Todos", por_acabar: "Por acabar", agotados: "Agotados" };
  const shortLabels: Record<Tab, string> = { todos: "Todos", por_acabar: "Acabando",   agotados: "Agotados" };
  const dotColors: Record<Tab, string>   = { todos: "bg-gray-400", por_acabar: "bg-orange-400", agotados: "bg-red-400" };
  return (
    <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-full">
      {(["todos", "por_acabar", "agotados"] as Tab[]).map(tab => {
        const active = activeTab === tab;
        return (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 flex items-center justify-center gap-1 py-2.5 px-1 rounded-xl font-semibold transition-all min-w-0
              ${active ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${dotColors[tab]}`} />
            <span className="text-[10px] sm:text-xs truncate">
              <span className="sm:hidden">{shortLabels[tab]}</span>
              <span className="hidden sm:inline">{labels[tab]}</span>
            </span>
            <span className={`shrink-0 text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded-full
              ${active ? "bg-orange-400 text-white" : "bg-gray-200 text-gray-500"}`}>
              {counts[tab]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({ loading, activeTab }: { loading: boolean; activeTab: Tab }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="text-5xl mb-3">{loading ? "⏳" : "🛒"}</span>
      <p className="text-gray-500 font-medium">{loading ? "Cargando..." : "Sin resultados"}</p>
      {!loading && (
        <p className="text-gray-400 text-sm mt-1">
          {activeTab === "agotados" ? "No tienes víveres agotados." :
           activeTab === "por_acabar" ? "Todos tus víveres están bien abastecidos." :
           "Agrega tu primer vívere."}
        </p>
      )}
    </div>
  );
}

function AddButton({ onClick, full }: { onClick: () => void; full?: boolean }) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-2 bg-orange-400 hover:bg-orange-500 active:scale-95 transition-all text-white font-bold rounded-2xl shadow-md
        ${full ? "w-full justify-center py-4 text-base" : "px-4 py-2.5 text-sm"}`}>
      <span className="text-xl leading-none">+</span>
      Registrar vívere
    </button>
  );
}

function Modal({ form, setForm, onClose, onSave, saving }: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-md bg-white sm:rounded-3xl rounded-t-3xl px-6 pt-6 pb-10 sm:pb-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Nuevo vívere</h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition text-gray-500 font-bold text-lg">×</button>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre *</label>
            <input
              type="text"
              placeholder="ej. Arroz"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
          </div>

          {/* Quantities */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Cantidad actual</label>
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Mínimo (alerta)</label>
              <input
                type="number"
                min={1}
                value={form.minQuantity}
                onChange={e => setForm(f => ({ ...f, minQuantity: Number(e.target.value) }))}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>
          </div>

          {/* Emoji picker */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Icono</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {EMOJIS.map(em => (
                <button key={em} type="button" onClick={() => setForm(f => ({ ...f, emoji: em }))}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition
                    ${form.emoji === em ? "bg-orange-100 ring-2 ring-orange-400" : "bg-gray-100 hover:bg-gray-200"}`}>
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Color de tarjeta</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-8 h-8 rounded-xl ${c} transition
                    ${form.color === c ? "ring-2 ring-orange-400 scale-110" : "ring-1 ring-gray-200"}`} />
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onSave}
          disabled={!form.name.trim() || saving}
          className="mt-6 w-full py-4 rounded-2xl bg-orange-400 hover:bg-orange-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-white font-bold text-base shadow-md">
          {saving ? "Guardando..." : "Guardar vívere"}
        </button>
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

  return (
    <>
      {showModal && (
        <Modal
          form={form}
          setForm={setForm}
          onClose={() => setShowModal(false)}
          onSave={addItem}
          saving={saving}
        />
      )}

      {/* ═══ MOBILE (hidden on sm+) ══════════════════════════════════ */}
      <div className="flex flex-col min-h-screen bg-gray-50 sm:hidden">
        <header className="bg-white px-5 pt-12 pb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Mi Despensa</h1>
              <p className="text-xs text-gray-400 mt-0.5">{items.length} víveres registrados</p>
            </div>
            <div className="flex items-center gap-2">
              {counts.agotados > 0 && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">
                  {counts.agotados} agotado{counts.agotados > 1 ? "s" : ""}
                </span>
              )}
              {counts.por_acabar > 0 && (
                <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-full">
                  {counts.por_acabar} por acabar
                </span>
              )}
            </div>
          </div>
          <Tabs activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />
        </header>

        <section className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {filtered.length === 0 || loading
            ? <EmptyState loading={loading} activeTab={activeTab} />
            : filtered.map(item => (
                <ItemCard key={item.id} item={item} onUpdateQty={updateQty} onDelete={deleteItem} />
              ))}
        </section>

        <div className="px-5 pb-8 pt-3 bg-white border-t border-gray-100">
          <AddButton onClick={() => setShowModal(true)} full />
        </div>
      </div>

      {/* ═══ DESKTOP (hidden on mobile) ══════════════════════════════ */}
      <div className="hidden sm:flex flex-col min-h-screen bg-gray-100">
        <header className="bg-white border-b border-gray-200 px-10 py-4 flex items-center justify-between shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mi Despensa</h1>
            <p className="text-sm text-gray-400">{items.length} víveres registrados</p>
          </div>
          <div className="flex items-center gap-3">
            {counts.agotados > 0 && (
              <span className="bg-red-100 text-red-600 text-sm font-bold px-3 py-1.5 rounded-full">
                {counts.agotados} agotado{counts.agotados > 1 ? "s" : ""}
              </span>
            )}
            {counts.por_acabar > 0 && (
              <span className="bg-orange-100 text-orange-600 text-sm font-bold px-3 py-1.5 rounded-full">
                {counts.por_acabar} por acabar
              </span>
            )}
            <AddButton onClick={() => setShowModal(true)} />
          </div>
        </header>

        <div className="px-10 py-4 max-w-7xl w-full mx-auto">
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
