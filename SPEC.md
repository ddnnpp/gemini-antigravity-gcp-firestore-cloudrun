# SPEC — La Correspondencia de Santa

## 1. Objetivo
**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a los usuarios escribir una carta dirigida a Santa Claus, enviarla al Polo Norte y recibir de inmediato una postal de respuesta personalizada, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada con una arquitectura limpia y lista para contenedores, preparada para desplegarse en **Google Cloud Run**.

---

## 2. Stack técnico
- **Framework:** Next.js 15 (App Router) con `output: "standalone"`
- **Lenguaje:** TypeScript (modo estricto)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Tipografía:** `Plus Jakarta Sans` y `Playfair Display` mediante `next/font/google`
- **Iconografía:** `lucide-react`
- **Runtime y Contenedor:** Node.js 22 (`node:22-alpine` en Docker), puerto `8080` en `0.0.0.0`

---

## 3. Funcionalidades

### Formulario de carta
- Ubicado en el panel izquierdo de la interfaz principal (`src/app/page.tsx`).
- Campos requeridos:
  - **Tu nombre** (máximo 100 caracteres en el input).
  - **Tu ciudad** (máximo 100 caracteres en el input).
  - **Tu carta para Santa** (máximo 500 caracteres, con contador en tiempo real `X / 500`).
- **Chips de sugerencias rápidas:** botones que añaden frases navideñas al texto de la carta con un clic.
- **Envío y validación:**
  - Valida tanto en cliente como en servidor (`POST /api/carta`) que ningún campo esté vacío y que la carta no exceda los 500 caracteres.
  - Al enviar, deshabilita el botón y muestra el estado de carga *"Los elfos están entregando tu carta..."*.

### Postal de Santa
- Ubicada en la primera pestaña del **Buzón Postal Navideño** (panel derecho).
- Presenta la respuesta de Santa en formato de postal aérea navideña (borde tricolor estilo correo aéreo, sello del Polo Norte, destinatario, ciudad, mensaje completo y extracto de la carta enviada).
- La respuesta se genera mediante la función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts`, que selecciona entre 5 plantillas en español con referencias a los elfos, Rodolfo y el trineo.

### Cartas recientes
- Ubicada en la segunda pestaña del **Buzón Postal Navideño**, con un contador de cartas en la pestaña.
- Se alimenta desde `GET /api/carta` al cargar la página y se actualiza inmediatamente al enviar una nueva carta.
- Cada tarjeta muestra remitente, ciudad, fecha/hora formateada, contenido de la carta y un enlace (*"Ver postal de Santa →"*) para abrir su postal en la pestaña principal.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── public/
│   └── .gitkeep
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts      # Endpoints GET y POST /api/carta
│   │   ├── globals.css           # Configuración de Tailwind CSS y borde airmail
│   │   ├── layout.tsx            # Fuentes, metadatos y layout raíz
│   │   └── page.tsx              # Interfaz principal en dos paneles
│   └── lib/
│       ├── santa.ts              # Tipos, límite (500) y generarRespuesta()
│       └── store.ts              # Almacenamiento en memoria (máx. 50 cartas)
├── .dockerignore                 # Exclusiones para build de Docker
├── .gcloudignore                 # Exclusiones para despliegue con gcloud
├── .gitignore                    # Exclusiones estándar de Next.js y .env*
├── Dockerfile                    # Imagen multi-etapa para Cloud Run (puerto 8080)
├── eslint.config.mjs             # Configuración de ESLint
├── next.config.ts                # Configuración de Next.js (output: "standalone")
├── package.json                  # Dependencias y scripts
├── postcss.config.mjs            # Plugin PostCSS para Tailwind v4
├── SPEC.md                       # Especificación técnica del proyecto
└── tsconfig.json                 # Configuración de TypeScript
```

---

## 5. Cómo correr en local

1. Instalar las dependencias:
   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir `http://localhost:3000` en el navegador.

3. Para probar el build de producción (`standalone`) en local:
   ```bash
   npm run build
   node .next/standalone/server.js
   ```
   *(Por defecto `next start` o `server.js` escuchan en el puerto `3000` si no se define la variable de entorno `PORT`).*

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"`, `Dockerfile` (escuchando en `0.0.0.0:8080`) y `.gcloudignore`.

1. Autenticarse y seleccionar el proyecto en Google Cloud:
   ```bash
   gcloud auth login
   gcloud config set project TU_PROJECT_ID
   ```

2. Desplegar directamente desde el código fuente usando Cloud Build:
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated
   ```

3. Cloud Run detectará el `Dockerfile`, construirá la imagen multi-etapa y expondrá el servicio en el puerto `8080`.

---

## 7. Decisiones tomadas
- **Respuestas prediseñadas sin IA por ahora:** `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` elige de manera determinista entre 5 plantillas cálidas en español. Se aisló en su propia función con contrato tipado para poder sustituirla por una llamada a un LLM sin modificar la UI ni la ruta API.
- **Almacenamiento en memoria del servidor:** Las cartas recientes se guardan en un arreglo en memoria (`src/lib/store.ts`, usando `globalThis` para sobrevivir recargas de HMR en desarrollo y acotado a las últimas 50 entradas). No requiere base de datos externa para esta primera versión, aunque los datos se pierden al reiniciar la instancia o escalar a múltiples réplicas en Cloud Run.
- **Output `standalone` y contenedor no-root:** Se configuró `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa con usuario `nextjs` para reducir el tamaño final de la imagen y mejorar la seguridad en Cloud Run.

---

## 8. Pendientes
- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la lógica de plantillas en `generarRespuesta` (`src/lib/santa.ts`) por una integración con un modelo generativo (por ejemplo, Gemini vía Google Gen AI SDK) manteniendo la validación de entrada y el tono festivo.
- **Persistencia permanente de las cartas:** Migrar el almacén en memoria (`src/lib/store.ts`) a una base de datos persistente (por ejemplo, Cloud Firestore o PostgreSQL en Cloud SQL) para conservar el historial entre reinicios y compartirlo entre múltiples instancias de Cloud Run.
- **Pruebas automatizadas:** Agregar pruebas unitarias para `generarRespuesta` / validaciones de `/api/carta` y pruebas end-to-end para el flujo completo de envío.
