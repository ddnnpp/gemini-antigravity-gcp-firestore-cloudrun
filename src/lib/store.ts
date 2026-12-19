import type { CartaRegistro } from "./santa";

const MAX_CARTAS_EN_MEMORIA = 50;

const globalStore = globalThis as typeof globalThis & {
  __correspondenciaSantaCartas?: CartaRegistro[];
};

function getCartasList(): CartaRegistro[] {
  if (!globalStore.__correspondenciaSantaCartas) {
    globalStore.__correspondenciaSantaCartas = [];
  }
  return globalStore.__correspondenciaSantaCartas;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getCartasList()];
}

export function guardarCarta(registro: CartaRegistro): CartaRegistro {
  const cartas = getCartasList();
  cartas.unshift(registro);
  if (cartas.length > MAX_CARTAS_EN_MEMORIA) {
    cartas.length = MAX_CARTAS_EN_MEMORIA;
  }
  return registro;
}
