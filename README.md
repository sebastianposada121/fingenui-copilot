# FinGenUI · Smart Finance GenUI Copilot

Asistente financiero conversacional que genera **interfaces dinámicas (GenUI)** a partir de lenguaje natural. Escribe un gasto, pregunta por la viabilidad de una compra, pide una lista de compras o solicita un reporte, y el copiloto sintetiza un widget React interactivo en tiempo real.

Todo el razonamiento ocurre **on-device**: usa el motor nativo de Chrome (`window.ai` / Gemini Nano) cuando está disponible y cae automáticamente a un **motor local heurístico** si no.

---

## ✨ Características

- **4 widgets generativos** desde lenguaje natural:
  - `transaction` — confirmación de registro de gasto/ingreso con impacto directo en el balance.
  - `financial_impact` — simulador de impacto de compra con semáforo de riesgo (seguro / precaución / alto riesgo) y proyección de liquidez.
  - `shopping_list` — lista de compras presupuestada con control de presupuesto en tiempo real.
  - `financial_report` — dashboard analítico con KPIs, desglose por categorías y recomendaciones.
- **Motor de IA on-device**: Chrome `window.ai` / Gemini Nano con prompt de sistema + ejemplos few-shot y contrato JSON estricto; *fallback* a motor local con clasificación por puntuación ponderada.
- **Flujo de aclaración**: si una transacción/compra/lista se pide sin monto, el asistente pregunta el valor antes de renderizar (nada se inventa).
- **Pipeline robusto**: parseo → validación → coerción/reparación de payloads (`parsePayload`), tolerante a JSON en markdown/fenced, montos como string, risk levels inválidos, etc.
- **Moneda colombiana (COP)**: formato localizado `es-CO` vía `Intl.NumberFormat` / `react-intl`; montos con magnitudes realistas.
- **15 categorías** de gasto (Alimentos, Compras, Servicios, Vivienda, Transporte, Ocio, Salud, Ropa, Electrodomésticos, Tecnología, Educación, Hogar, Mascotas, Ingresos, Otros) con detección por palabras clave.
- **Inspector JSON**: panel que muestra el payload exacto que genera el motor.

---

## 🧠 Arquitectura GenUI

El motor responde únicamente con un objeto JSON con forma:

```
{ "type": <widget_type>, "title": string, "data": { ... } }
```

Los tipos y contratos se describen en `src/ai/contract.ts` (prompt de sistema) y se normalizan en `src/ai/parsePayload.ts`. El registro de widgets (`src/components/WidgetRegistry.tsx`) mapea el `type` del JSON al componente React correspondiente.

| Clasificador | Descripción |
| --- | --- |
| `src/ai/intent.ts` | Normalización de texto (sin tildes/símbolos), extracción de montos, clasificador de intención con pesos, detección de categoría y de ingreso. |
| `src/ai/useGenAI.ts` | Orquestador: pre-chequeo de montos faltantes, intento Chrome AI, fallback local. |
| `src/ai/chromeAI.ts` | Sesión reutilizable de Gemini Nano, guards de disponibilidad, timeout de 15 s, `temperature: 0`. |
| `src/ai/localEngine.ts` | Motor local: genera widgets a partir de la clasificación y del estado financiero real del store. |

---

## 🛠️ Stack

- **Vite 6** + **React 18** + **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/vite`) con design tokens (`gold`, `ice`, `ink`, …)
- **Zustand** — estado global (`useFinanceStore`)
- **Framer Motion** — animaciones
- **react-intl** — formato de moneda/localización (`es-CO`)
- **lucide-react** — iconos

---

## 🚀 Scripts

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo
npm run build      # typecheck + build de producción
npm run preview    # previsualizar el build
npm run lint       # typecheck (tsc -b --noEmit)
```

---

## 📁 Estructura del proyecto

```
fingenui-copilot/
├── index.html               # entrada; favicon /public/favicon.ico
├── public/
│   └── favicon.ico
├── src/
│   ├── ai/                  # capa GenUI (contrato, intención, motores, parseo)
│   ├── components/          # layout, canvas, chat, inspector, registro de widgets
│   ├── widgets/             # 4 widgets generativos (transaction, impact, list, report)
│   ├── hooks/               # useCopilot (flujo conversacional a dos vueltas)
│   ├── lib/                 # utilidades de moneda
│   ├── store/               # useFinanceStore (Zustand)
│   └── types.ts             # tipos y contratos de datos
```

---

## ⚙️ Requisitos

- Node.js 18+
- Chrome con **Built-in AI (Gemini Nano)** para el motor nativo (opcional; el motor local funciona sin él).

> El motor local clasifica frases en español sin tildes ni símbolos: ej. `gaste 45 en el supermercado`, `quiero comprar una laptop de 800`, `dame una lista para la cena con 30`, `reporte`.


<img width="682" height="394" alt="Grabación de pantalla 2026-08-09 a las 7 33 42 p" src="https://github.com/user-attachments/assets/24bb9581-431a-409e-908e-053aa142487b" />

