"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Clock,
  Mail,
  MapPin,
  Send,
  Sparkles,
  Stamp,
  User,
} from "lucide-react";
import { MAX_CARTA_LENGTH, type CartaRegistro } from "@/lib/santa";
import { Snowfall } from "@/components/Snowfall";

type TabBuzon = "postal" | "recientes";

interface CartaRecienteItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

interface PostalVista extends CartaRecienteItem {
  carta?: string;
}

const SUGERENCIAS_RAPIDAS = [
  "Este año me esforcé mucho y quiero desearte una feliz Navidad.",
  "Deseo mucha salud, paz y alegría para toda mi familia.",
  "Cuéntame cómo se preparan los elfos y Rodolfo para el viaje.",
  "Me encantaría recibir un libro de aventuras o un juego de mesa.",
];

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<PostalVista | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRecienteItem[]>([]);

  async function cargarCartasRecientes() {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso al inicio para no bloquear la experiencia si falla la recarga inicial
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    void cargarCartasRecientes();
  }, []);

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((actual) => {
      const limpio = actual.trim();
      if (!limpio) {
        return texto.slice(0, MAX_CARTA_LENGTH);
      }
      if (limpio.includes(texto)) {
        return actual;
      }
      const combinado = `${limpio} ${texto}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const response = await fetch("/api/carta", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await response.json()) as {
        respuesta?: string;
        registro?: CartaRegistro;
        error?: string;
      };

      if (
        !response.ok ||
        typeof data.respuesta !== "string" ||
        !data.respuesta.trim()
      ) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo de nuevo.",
        );
        return;
      }

      const createdAt = data.registro?.fecha ?? new Date().toISOString();
      const nuevaPostal: PostalVista = {
        id: data.registro?.id ?? crypto.randomUUID(),
        nombre: data.registro?.nombre ?? nombreLimpio,
        ciudad: data.registro?.ciudad ?? ciudadLimpia,
        carta: data.registro?.carta ?? cartaLimpia,
        respuesta: data.respuesta,
        createdAt,
      };

      setPostalActual(nuevaPostal);
      setCartasRecientes((prev) => [
        {
          id: nuevaPostal.id,
          nombre: nuevaPostal.nombre,
          ciudad: nuevaPostal.ciudad,
          respuesta: nuevaPostal.respuesta,
          createdAt: nuevaPostal.createdAt,
        },
        ...prev,
      ].slice(0, 20));
      setCarta("");
      void cargarCartasRecientes();
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Inténtalo nuevamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  function abrirPostalDesdeHistorial(item: CartaRecienteItem) {
    setPostalActual(item);
    setTabActiva("postal");
  }

  return (
    <div className="vintage-paper-bg relative min-h-screen overflow-hidden">
      <Snowfall />

      {/* Franja superior festiva */}
      <div className="relative z-10 h-2.5 w-full bg-gradient-to-r from-[#6b1116] via-[#c9983e] to-[#113325]" />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado */}
        <header className="mb-8 text-center lg:mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b8924a] bg-[#fbf3e2] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#6b1116] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#8f6418]" />
            <span>Servicio Postal del Polo Norte</span>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1f140e] sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#473326] sm:text-base">
            Escribe tu carta con tus mejores deseos, envíala directo al taller
            del Polo Norte y recibe una postal navideña firmada por Santa Claus.
          </p>
        </header>

        {/* Diseño en dos paneles */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panel Izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border border-[#c9ab78] bg-[#fbf4e4]/95 p-5 shadow-md ring-1 ring-[#b8924a]/25 sm:p-7 lg:col-span-5"
          >
            <div className="mb-5 flex items-center gap-3 border-b border-[#dec9a4] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c9983e]/50 bg-[#6b1116] text-[#fdf6e7] shadow-xs">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-serif text-xl font-bold text-[#1f140e]"
                >
                  Escribe tu carta
                </h2>
                <p className="text-xs text-[#543d2e]">
                  Los elfos la entregarán en cuanto la envíes
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#261810]"
                >
                  <User className="h-4 w-4 text-[#6b1116]" />
                  <span>Tu nombre</span>
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={100}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía Martínez"
                  className="w-full rounded-xl border border-[#c7ab7c] bg-[#fffaf0] px-3.5 py-2.5 text-sm text-[#1f140e] placeholder-[#826a58] shadow-xs transition focus:border-[#6b1116] focus:outline-none focus:ring-2 focus:ring-[#6b1116]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#261810]"
                >
                  <MapPin className="h-4 w-4 text-[#113325]" />
                  <span>Tu ciudad</span>
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={100}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Guadalajara"
                  className="w-full rounded-xl border border-[#c7ab7c] bg-[#fffaf0] px-3.5 py-2.5 text-sm text-[#1f140e] placeholder-[#826a58] shadow-xs transition focus:border-[#113325] focus:outline-none focus:ring-2 focus:ring-[#113325]/25"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="text-sm font-semibold text-[#261810]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      carta.length >= MAX_CARTA_LENGTH
                        ? "text-[#6b1116]"
                        : "text-[#5c4434]"
                    }`}
                  >
                    {carta.length} / {MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  required
                  rows={5}
                  maxLength={MAX_CARTA_LENGTH}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año quiero contarte..."
                  className="w-full resize-y rounded-xl border border-[#c7ab7c] bg-[#fffaf0] px-3.5 py-2.5 text-sm leading-relaxed text-[#1f140e] placeholder-[#826a58] shadow-xs transition focus:border-[#6b1116] focus:outline-none focus:ring-2 focus:ring-[#6b1116]/25"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#543d2e]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                    <button
                      key={sugerencia}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-[#c4a46e] bg-[#f4e7cd] px-3 py-1.5 text-left text-xs font-medium text-[#2b1b12] transition hover:border-[#6b1116] hover:bg-[#ebdab8] hover:text-[#6b1116] focus:outline-none focus:ring-2 focus:ring-[#8f6418]/40"
                    >
                      + {sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#b55b5f] bg-[#fae8e8] px-4 py-3 text-sm font-semibold text-[#6b1116]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c9983e]/60 bg-[#6b1116] px-5 py-3 text-sm font-bold text-[#fdf6e7] shadow-sm transition hover:bg-[#540c10] focus:outline-none focus:ring-2 focus:ring-[#c9983e] focus:ring-offset-2 focus:ring-offset-[#fbf4e4] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Send className="h-4 w-4 text-[#e7c478]" />
                <span>
                  {enviando
                    ? "Enviando al Polo Norte..."
                    : "Enviar carta al Polo Norte"}
                </span>
              </button>
            </form>
          </section>

          {/* Panel Derecho: Buzón Postal Navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="rounded-2xl border border-[#c9ab78] bg-[#fbf4e4]/95 p-5 shadow-md ring-1 ring-[#b8924a]/25 sm:p-7 lg:col-span-7"
          >
            {/* Pestañas del buzón */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#dec9a4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c9983e]/50 bg-[#113325] text-[#fdf6e7] shadow-xs">
                  <Stamp className="h-5 w-5 text-[#e7c478]" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1f140e]">
                    Buzón Postal Navideño
                  </h2>
                  <p className="text-xs text-[#543d2e]">
                    Correspondencia oficial del Polo Norte
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="inline-flex rounded-xl border border-[#cbb082] bg-[#efe1c6] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                    tabActiva === "postal"
                      ? "bg-[#6b1116] text-[#fdf6e7] shadow-xs"
                      : "text-[#3d2a1f] hover:text-[#1f140e]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                    tabActiva === "recientes"
                      ? "bg-[#113325] text-[#fdf6e7] shadow-xs"
                      : "text-[#3d2a1f] hover:text-[#1f140e]"
                  }`}
                >
                  <span>Cartas recientes</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                      tabActiva === "recientes"
                        ? "bg-[#c9983e] text-[#1f140e]"
                        : "bg-[#dcc69e] text-[#2b1b12]"
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {tabActiva === "postal" && (
              <div>
                {enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b8924a] bg-[#f7ebd4] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 animate-pulse items-center justify-center rounded-full border border-[#c9983e]/60 bg-[#6b1116]/10 text-[#6b1116]">
                      <Sparkles className="h-7 w-7 text-[#8f6418]" />
                    </div>
                    <p className="font-serif text-xl font-bold text-[#1f140e]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#473326]">
                      Rodolfo está iluminando el camino hacia el escritorio de
                      Santa para que recibas tu postal muy pronto.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-stamp-frame">
                    <div className="airmail-border rounded-lg p-1.5">
                      <div className="relative rounded-md border border-[#d1b482] bg-[#fbf1dc] p-5 sm:p-7">
                        {/* Cabecera de la postal */}
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#dec9a4] pb-4">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b1116]">
                              Postal Oficial · Correo del Polo Norte
                            </p>
                            <h3 className="mt-1 font-serif text-2xl font-bold text-[#1f140e]">
                              Para {postalActual.nombre}
                            </h3>
                            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#113325]">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{postalActual.ciudad}</span>
                            </p>
                          </div>

                          {/* Sello postal + matasellos circular */}
                          <div className="flex items-center gap-2.5">
                            <div
                              aria-hidden="true"
                              className="hidden h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#6b1116]/45 text-center text-[8px] font-bold uppercase leading-tight tracking-wider text-[#6b1116]/75 -rotate-12 sm:flex"
                            >
                              <span>Polo Norte</span>
                              <span className="my-0.5 h-px w-8 bg-[#6b1116]/40" />
                              <span>24 DIC</span>
                            </div>

                            <div className="flex flex-col items-center rounded-sm border-2 border-dotted border-[#8f6418] bg-[#f4e3c1] px-3 py-2 text-center shadow-xs">
                              <Stamp className="h-5 w-5 text-[#6b1116]" />
                              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6b1116]">
                                Polo Norte
                              </span>
                              <span className="text-[10px] font-semibold text-[#473326]">
                                24 DIC
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Respuesta de Santa */}
                        <div className="font-sans whitespace-pre-line text-base leading-relaxed font-normal text-[#24160e] sm:text-[17px]">
                          {postalActual.respuesta}
                        </div>

                        {/* Firma destacada */}
                        <div className="mt-6 flex flex-col items-end border-t border-dashed border-[#d8be92] pt-4 text-right">
                          <p className="font-serif text-xl font-bold italic text-[#6b1116] sm:text-2xl">
                            Diego Claus, Polo Norte
                          </p>
                          <span className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-[#8f6418]">
                            Sello Oficial de Navidad
                          </span>
                        </div>

                        {/* Pie con extracto de la carta enviada */}
                        {postalActual.carta && (
                          <div className="mt-5 rounded-lg border border-[#d6bc8e] bg-[#f3e4c7] p-3.5 text-xs text-[#3d2a1f]">
                            <p className="font-bold text-[#1f140e]">
                              Tu carta enviada:
                            </p>
                            <p className="mt-1 italic">
                              &ldquo;{postalActual.carta}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b8924a] bg-[#f7ebd4] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#113325]/20 bg-[#113325]/10 text-[#113325]">
                      <Mail className="h-7 w-7" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#1f140e]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#473326]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="text-[#6b1116]">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </strong>{" "}
                      para recibir la respuesta personalizada de Santa Claus.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {tabActiva === "recientes" && (
              <div>
                {cargandoRecientes ? (
                  <div className="flex min-h-[300px] items-center justify-center text-sm font-medium text-[#473326]">
                    Revisando el buzón del Polo Norte...
                  </div>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b8924a] bg-[#f7ebd4] p-8 text-center">
                    <p className="font-serif text-lg font-bold text-[#1f140e]">
                      El buzón aún está esperando la primera carta
                    </p>
                    <p className="mt-1.5 text-sm text-[#473326]">
                      ¡Sé la primera persona en escribirle a Santa hoy!
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#d6bc8e] bg-[#f8eed8] p-4 transition hover:border-[#8f6418]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif text-base font-bold text-[#1f140e]">
                              {item.nombre}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#113325]/20 bg-[#e3ece6] px-2.5 py-0.5 text-xs font-semibold text-[#113325]">
                              <MapPin className="h-3 w-3" />
                              {item.ciudad}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#543d2e]">
                            <Clock className="h-3 w-3 text-[#8f6418]" />
                            {formatearFecha(item.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#2b1d16]">
                          {item.respuesta}
                        </p>

                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => abrirPostalDesdeHistorial(item)}
                            className="text-xs font-bold text-[#6b1116] underline-offset-4 hover:underline"
                          >
                            Ver postal de Santa &rarr;
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
