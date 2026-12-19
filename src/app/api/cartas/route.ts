import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore();
    return NextResponse.json({ cartas });
  } catch (error) {
    console.error("Error al consultar cartas recientes en Firestore:", error);
    return NextResponse.json(
      { error: "No pudimos consultar las cartas recientes del Polo Norte." },
      { status: 500 },
    );
  }
}
