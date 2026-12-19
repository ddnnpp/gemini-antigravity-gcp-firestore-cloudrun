import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const COLLECTION_CARTAS = "cartas";
const DEFAULT_PROJECT_ID = "gdp-event-3rx5ex";

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

const globalForFirestore = globalThis as typeof globalThis & {
  __correspondenciaSantaFirestore?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__correspondenciaSantaFirestore) {
    globalForFirestore.__correspondenciaSantaFirestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT ?? DEFAULT_PROJECT_ID,
    });
  }
  return globalForFirestore.__correspondenciaSantaFirestore;
}

function formatCreatedAt(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y la respuesta de Santa en la colección `cartas` de Firestore
 * usando Application Default Credentials (ADC) y timestamp del servidor.
 */
export async function guardarCartaFirestore(
  datos: CartaFirestoreInput,
): Promise<string> {
  const docRef = await getFirestoreClient()
    .collection(COLLECTION_CARTAS)
    .add({
      nombre: datos.nombre,
      ciudad: datos.ciudad,
      carta: datos.carta,
      respuesta: datos.respuesta,
      createdAt: FieldValue.serverTimestamp(),
    });

  return docRef.id;
}

/**
 * Obtiene las cartas más recientes desde Firestore ordenadas por `createdAt`
 * descendente, proyectando únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`.
 */
export async function obtenerCartasRecientesFirestore(
  limit = 20,
): Promise<CartaReciente[]> {
  const snapshot = await getFirestoreClient()
    .collection(COLLECTION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: formatCreatedAt(data.createdAt),
    };
  });
}
