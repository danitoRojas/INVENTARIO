import { NextResponse } from "next/server";
import { query } from "@/lib/db";

interface ItemRow {
  id: number;
  name: string;
  category: string;
  quantity: string;
  min_quantity: string;
  unit: string;
  emoji: string;
  color: string;
}

function toItem(row: ItemRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    quantity: Number(row.quantity),
    minQuantity: Number(row.min_quantity),
    unit: row.unit,
    emoji: row.emoji,
    color: row.color,
  };
}

/* ── PATCH /api/items/[id] ─── update quantity ─────────────────── */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { quantity } = body;

    const result = await query<ItemRow>(
      `UPDATE grocery_items
       SET quantity = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [Number(quantity), Number(id)]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Vívere no encontrado" }, { status: 404 });
    }

    return NextResponse.json(toItem(result.rows[0]));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Error al actualizar vívere" }, { status: 500 });
  }
}

/* ── DELETE /api/items/[id] ─── remove an item ─────────────────── */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await query("DELETE FROM grocery_items WHERE id = $1", [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Error al eliminar vívere" }, { status: 500 });
  }
}
