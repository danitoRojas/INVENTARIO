import { NextResponse } from "next/server";
import { query, initDB } from "@/lib/db";

/* Row type from Postgres */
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

/* ── GET /api/items ─── list all items ─────────────────────────── */
export async function GET() {
  try {
    await initDB();
    const result = await query<ItemRow>(
      "SELECT * FROM grocery_items ORDER BY created_at ASC"
    );
    return NextResponse.json(result.rows.map(toItem));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Error al obtener víveres" }, { status: 500 });
  }
}

/* ── POST /api/items ─── create a new item ─────────────────────── */
export async function POST(req: Request) {
  try {
    await initDB();
    const body = await req.json();
    const { name, category = "", quantity = 0, minQuantity = 2, unit = "kg", emoji = "🍚", color = "bg-yellow-100" } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }

    const result = await query<ItemRow>(
      `INSERT INTO grocery_items (name, category, quantity, min_quantity, unit, emoji, color)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name.trim(), category, Number(quantity), Number(minQuantity), unit, emoji, color]
    );

    return NextResponse.json(toItem(result.rows[0]), { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Error al crear vívere" }, { status: 500 });
  }
}
