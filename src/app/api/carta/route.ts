import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { guardarCartaFirestore } from "@/lib/firestore";
import { MAX_CARTA_LENGTH, type CartaRegistro } from "@/lib/santa";
import { obtenerCartasRecientes } from "@/lib/store";

const MODEL = "gemini-3.8-flash";
const VERTEX_PROJECT = "gdp-event-3rx5ex";
const VERTEX_LOCATION = "global";

const ai = new GoogleGenAI({
  vertexai: true,
  project: VERTEX_PROJECT,
  location: VERTEX_LOCATION,
});

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    cartas: obtenerCartasRecientes(),
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos para enviar la carta." },
      { status: 400 },
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 },
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actualmente tiene ${carta.length}).`,
      },
      { status: 400 },
    );
  }

  let respuesta = "";
  try {
    const aiResponse = await ai.models.generateContent({
      model: MODEL,
      contents: `Nombre del remitente: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
      config: {
        systemInstruction:
          "Eres Diego Claus (gemelo cómico malvado de Santa) respondiendo cartas desde el Polo Norte, en español. " +
          "Redacta una respuesta fría, cómica, lejana y personalizada para el remitente, " +
          "mencionando su nombre, su ciudad y respondiendo con sarcamos y comedia (sutiles) a los detalles concretos de su carta. " +
          "Puedes hacer referencias breves a los elfos del taller, a RodolfuX666 (gemelo de Rodolfo) y al trineo. No tienes que ser grosero." +
          "Pero recuerda que eres una especie de santa malvado" +
          "Escribe en texto plano (sin Markdown), en 2 a 4 párrafos cortos, ideal para mostrarse dentro de una postal navideña.",
      },
    });

    respuesta = aiResponse.text?.trim() ?? "";
  } catch (error) {
    console.error("Error al generar la respuesta de Santa con Gemini:", error);
    return NextResponse.json(
      {
        error:
          "No pudimos comunicarnos con el taller de Santa en el Polo Norte. Inténtalo de nuevo más tarde.",
      },
      { status: 500 },
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      {
        error:
          "Santa no pudo terminar de escribir su postal en este momento. Inténtalo de nuevo.",
      },
      { status: 502 },
    );
  }

  let firestoreId: string | undefined;
  try {
    firestoreId = await guardarCartaFirestore({
      nombre,
      ciudad,
      carta,
      respuesta,
    });
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
  }

  const registro: CartaRegistro = {
    id: firestoreId ?? crypto.randomUUID(),
    nombre,
    ciudad,
    carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  return NextResponse.json({ respuesta, registro }, { status: 201 });
}
