# La Correspondencia de Santa

Aplicación web interactiva con temática navideña donde los usuarios escriben una carta dirigida a Santa Claus, la envían al Polo Norte y reciben una postal de respuesta personalizada generada con Gemini en Vertex AI, además de poder consultar las cartas recientes almacenadas en Cloud Firestore.

> **Datos clave del despliegue**
> - **URL en producción:** https://correspondencia-santa-tpvspfgstq-uc.a.run.app
> - **Servicio de datos:** Cloud Firestore (modo Native, colección `cartas`)
> - **Modelo de IA:** `gemini-3.8-flash` vía `@google/genai` (`vertexai: true`, ubicación `global`, proyecto configurado mediante `GOOGLE_CLOUD_PROJECT`)

## System Prompt (`SANTA_SYSTEM_PROMPT`)

```text
Eres Diego Claus (gemelo cómico malvado de Santa) respondiendo cartas desde el Polo Norte, en español. Redacta una respuesta fría, cómica, lejana y personalizada para el remitente, mencionando su nombre, su ciudad y respondiendo con sarcamos y comedia (sutiles) a los detalles concretos de su carta. Puedes hacer referencias breves a los elfos del taller, a RodolfuX666 (gemelo de Rodolfo) y al trineo. No tienes que ser grosero.Pero recuerda que eres una especie de santa malvadoEscribe en texto plano (sin Markdown), en 2 a 4 párrafos cortos, ideal para mostrarse dentro de una postal navideña.
```

---

## Stack técnico

- **Framework:** Next.js 15 (App Router, `output: "standalone"`)
- **UI:** React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react`
- **Lenguaje:** TypeScript (modo estricto)
- **IA Generativa:** `@google/genai` (`gemini-3.8-flash` en Vertex AI)
- **Base de datos:** `@google-cloud/firestore` (Application Default Credentials)
- **Contenedor / Despliegue:** Docker (`node:22-alpine`, puerto `8080`) en Google Cloud Run

---

## Funcionalidades principales

- **Formulario de carta (`src/app/page.tsx`):**
  - Campos obligatorios: `nombre` (máx. 100 caracteres), `ciudad` (máx. 100 caracteres) y `carta` (máx. 500 caracteres con contador en tiempo real).
  - Chips de sugerencias rápidas para rellenar la carta con un clic.
- **Postal de respuesta:**
  - Muestra la respuesta personalizada generada por Gemini en formato de postal navideña aérea.
- **Cartas recientes:**
  - Pestaña conectada a `GET /api/cartas` que lista las 20 cartas más recientes almacenadas en Firestore y permite abrir cada postal.

---

## Endpoints API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/carta` | Recibe `{ nombre, ciudad, carta }`, valida los campos, genera `{ respuesta }` con `gemini-3.8-flash` en Vertex AI y guarda `{ nombre, ciudad, carta, respuesta, createdAt }` en la colección `cartas` de Firestore (si Firestore falla, registra el error en logs y devuelve igualmente la respuesta al usuario). |
| `GET` | `/api/cartas` | Con `dynamic = "force-dynamic"`, consulta Firestore ordenado por `createdAt` descendente (límite 20) y devuelve `{ cartas }` proyectando solo `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`. |

---

## Estructura del proyecto

```text
correspondencia-santa/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── carta/
│   │   │   │   └── route.ts       # POST /api/carta (Vertex AI + guardado en Firestore)
│   │   │   └── cartas/
│   │   │       └── route.ts       # GET /api/cartas (últimas 20 cartas desde Firestore)
│   │   ├── globals.css            # Estilos Tailwind CSS v4, fuentes y borde airmail
│   │   ├── layout.tsx             # Layout raíz y metadatos
│   │   └── page.tsx               # Interfaz principal en dos paneles
│   ├── components/
│   │   └── Snowfall.tsx           # Efecto visual de nieve
│   └── lib/
│       ├── firestore.ts           # Cliente singleton de Firestore (ADC) y consultas
│       ├── santa.ts               # Tipos compartidos y límite MAX_CARTA_LENGTH (500)
│       └── store.ts               # Almacén en memoria legado
├── Dockerfile                     # Imagen multi-etapa para Cloud Run (puerto 8080)
├── next.config.ts                 # output: "standalone" y serverExternalPackages
├── package.json
└── SPEC.md
```

---

## Ejecución en local

### Requisitos previos
- Node.js 22+
- Google Cloud CLI (`gcloud`) autenticado con Application Default Credentials (ADC) y acceso a tu proyecto de Google Cloud (`TU_PROJECT_ID`, con Vertex AI y Cloud Firestore en modo Native habilitados).

### Pasos

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar credenciales locales (ADC):
   ```bash
   gcloud auth application-default login
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir `http://localhost:3000` en el navegador.

---

## Despliegue en Google Cloud Run

```bash
gcloud run deploy correspondencia-santa --source . --region TU_REGION --allow-unauthenticated --update-env-vars GOOGLE_CLOUD_PROJECT=TU_PROJECT_ID
```
