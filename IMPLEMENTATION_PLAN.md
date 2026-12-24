# Plan de Implementación — GEC: Guerreros Escogidos por Cristo

> **Estado:** Plan para revisión y aprobación (no se ha inicializado código, no se han generado imágenes y no se ha inicializado Git en este turno).  
> **Documento vivo:** Este plan guía la ejecución paso a paso de la **Fase 0 a la Fase 6**, con verificación explícita (*Definition of Done*) antes de avanzar de fase.

---

## 1. Diagnóstico del Workspace y del PDF Fuente

### 1.1 Estado actual del entorno (verificado)
- **Directorio del workspace:** `/home/joel/Documentos/waza`
- **Repositorio Git:** No inicializado todavía. **Destino:** `https://github.com/JoelFlC/gec-trivia.git`
- **Hosting objetivo:** GitHub Pages con `base: '/gec-trivia/'`
- **Archivos presentes:** Únicamente `CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf` (25 páginas, 184 583 bytes).
- **Toolchain local disponible:**
  - Node.js `v22.23.4`
  - npm `10.9.9`
  - Python `3.12.3`
  - `/usr/bin/pdftotext`

### 1.2 Inventario verificado del PDF
Aunque el archivo se llama `CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf`, su título interno es *«CUESTIONARIO BÍBLICO: LOS HECHOS IMPORTANTES DE SEIS GRANDES PERSONAJES DE LA BIBLIA»* y contiene **6 personajes y 263 preguntas** organizadas cronológicamente:

| # | `characterId` | Personaje | Páginas | Lectura bíblica | Preguntas | Observaciones |
| :-: | :--- | :--- | :-: | :--- | :-: | :--- |
| 1 | `jose` | José, hijo de Jacob | 1–5 | `Génesis 30–50.` | **43** | Numeración continua 1–43 |
| 2 | `moises` | Moisés | 5–10 | `Éxodo 1–40; Levítico; Números; Deuteronomio.` | **53** | Pregunta #18 tiene respuesta numerada (`1.`–`10.`) |
| 3 | `josue` | Josué | 10–13 | `Éxodo 17; Números 13–14; Josué 1–24.` | **42** | **Falta el título `3. JOSUÉ` en pág. 10**; salta de Moisés #53 a `Lectura bíblica:` |
| 4 | `elias` | Elías, el profeta de fuego | 13–17 | `1 Reyes 17–21; 2 Reyes 1–2.` | **39** | Numeración continua 1–39 |
| 5 | `eliseo` | Eliseo, el profeta de los milagros | 17–20 | `1 Reyes 19:19-21; 2 Reyes 2–13.` | **39** | Numeración continua 1–39 |
| 6 | `jeremias` | Jeremías, el profeta llorón | 20–25 | `Jeremías 1–52; 2 Reyes 22–25; 2 Crónicas 34–36.` | **47** | Pregunta #46 no tiene cita bíblica entre paréntesis |
| — | **Total** | **6 personajes** | **25** | — | **263** | `43 + 53 + 42 + 39 + 39 + 47 = 263` |

### 1.3 Casos borde reales detectados en el PDF (impactan parser, esquema y UI)
1. **Encabezado ausente en Josué (pág. 10):** Tras Moisés #53, el documento omite `3. JOSUÉ` y comienza directamente con `Lectura bíblica: Éxodo 17; Números 13–14; Josué 1–24.`. El parser de Fase 6 debe usar la línea `Lectura bíblica:` como delimitador de sección y no depender exclusivamente de encabezados numerados.
2. **Respuesta multilínea numerada en Moisés #18 (pág. 6):** La respuesta enumera las diez plagas (`1. Agua convertida en sangre.` ... `10. Muerte de los primogénitos.`) antes de `(Éxodo 7–12).`. El parser debe reconocer estos ítems como parte del cuerpo de `Respuesta:` (no como preguntas nuevas). En la UI: el botón de opción múltiple usará una síntesis compacta fiel, mientras el panel inferior de respuesta oficial y el Modo Documento mostrarán la lista completa formateada.
3. **Pregunta sin cita entre paréntesis en Jeremías #46 (pág. 25):** Sobre el libro de Lamentaciones, termina sin `(...)`. El esquema separa `citation: string | null` (fidelidad documental) de `bibleHint: string` (obligatoria para el comodín *Pista Bíblica*, ej. `"Lamentaciones (Antiguo Testamento)"`).
4. **Saltos de página entre enunciado y `Respuesta:`:** Ocurren al menos en José #31 y #42, Moisés #30 y #42, Josué #22, Elías #2, y Jeremías #1, #13 y #34. Además hay cortes de línea dentro de referencias con guion (ej. `Génesis 37:12-\n14`, `Génesis 41:39-\n44`). El extractor debe unir líneas y recomponer guiones partidos.
5. **Citas compuestas y citas dentro del enunciado:** Existen rangos múltiples (`Génesis 40:20-23; 41:1`, `Éxodo 25–31; 35–40`, `2 Reyes 6:24–7:20`) y preguntas que nombran la cita en el propio enunciado (Jeremías #45: `Jeremías 33:3`). El campo explícito `bibleHint` evita parseos frágiles en tiempo de ejecución.
6. **Solapamiento narrativo legítimo entre Elías y Eliseo:** Se repiten episodios desde la perspectiva de cada profeta — Elías #29 / Eliseo #3 (el manto), Elías #36 / Eliseo #5 (doble porción) y Elías #39 / Eliseo #6 (dividir el Jordán). Se conservan ambos con IDs únicos por personaje (`elias-29`, `eliseo-03`, etc.) para mantener la cronología exacta del PDF.
7. **Alta varianza de longitud en respuestas:** Desde `"Oseas."` (Josué #3) hasta más de 180 caracteres (Elías #33, sobre los capitanes y soldados consumidos por fuego). Separar `officialAnswer` (texto exacto del documento) de `correctOption` (fiel al PDF, acortado solo si compromete la legibilidad móvil) + `distractors: [string, string, string]`.

---

## 2. Arquitectura Técnica y Estándares de Diseño

### 2.1 Stack Tecnológico Obligatorio
- **Core:** React 19 + Vite + TypeScript estricto (`strict: true`, `noUncheckedIndexedAccess: true`).
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`) + tokens CSS semánticos para Claymorphism 3D.
- **PWA Offline-first:** `vite-plugin-pwa` (Workbox `generateSW`), precaching completo del bundle, fuentes, íconos y assets 3D clay.
- **Estado:** `zustand` con middleware `persist` (versionado y con `partialize` para aislar sesiones efímeras).
- **Movimiento:** `motion` (`motion/react`) con soporte estricto para `<MotionConfig reducedMotion="user">`.
- **Iconografía:** `lucide-react` para controles utilitarios.
- **Enrutamiento:** `react-router-dom` con `HashRouter` (compatibilidad total con GitHub Pages `/gec-trivia/` y botón Atrás nativo en Android/PWA).
- **Tipografías auto-alojadas (100% offline, sin Google Fonts CDN):**
  - `@fontsource/fredoka` (display, títulos, números de marcador, botones principales)
  - `@fontsource/nunito` (enunciados, opciones, lectura de documento, alta legibilidad de 5 a 60+ años)

### 2.2 Identidad Visual 3D Clay y Paletas por Personaje
- **Estética:** *Claymorphism* suave, acabado mate-satinado, iluminación cálida superior izquierda, bordes muy redondeados (`rounded-[20px]` a `rounded-[28px]`), alto contraste WCAG AA/AAA y blancos crema cálidos (`#FFFBF5` / `#FFF8EE`) en lugar de grises clínicos.
- **Sensación táctil:** Botones con `min-h-[56px]`, sombra inferior de relieve sólido + sombra ambiental suave + brillo superior interno; en `:active` se comprimen con `translateY(3px)` y reducción del relieve inferior.
- **Paletas dedicadas por personaje:**

| `characterId` | Personaje | Color primario | Sombra / Relieve 3D | Superficie suave | Elemento icónico |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `jose` | José | `#F59E0B` | `#B45309` | `#FEF3C7` | Túnica de colores / espigas |
| `moises` | Moisés | `#2563EB` | `#1E40AF` | `#DBEAFE` | Tablas de la ley / zarza |
| `josue` | Josué | `#EF4444` | `#B91C1C` | `#FEE2E2` | Trompeta / muros |
| `elias` | Elías | `#F97316` | `#C2410C` | `#FFEDD5` | Fuego del cielo |
| `eliseo` | Eliseo | `#10B981` | `#047857` | `#D1FAE5` | Manto / vasija de aceite |
| `jeremias` | Jeremías | `#8B5CF6` | `#6D28D9` | `#EDE9FE` | Pergamino / vasija de barro |

### 2.3 Estructura de Carpetas Objetivo
```text
/home/joel/Documentos/waza/
├── .github/workflows/
│   └── deploy.yml                  # CI/CD GitHub Pages (validate + typecheck + build + deploy)
├── public/
│   ├── icons/                      # pwa-192x192.png, pwa-512x512.png, maskable-512x512.png, apple-touch-icon.png
│   └── favicon.png
├── scripts/
│   ├── extract_pdf.py              # Extractor reproducible del PDF (Fase 6)
│   ├── optimize_assets.py          # Optimización de imágenes Nano Banana a WebP/PNG ligeros (Fase 0)
│   └── validate-questions.mjs      # Validador de integridad de las 263 preguntas (Fase 6)
├── src/
│   ├── assets/
│   │   ├── brand/                  # Logo GEC, corona 3D, trofeo 3D
│   │   ├── characters/             # 6 emblemas/personajes clay
│   │   └── avatars/                # 6–8 avatares clay predefinidos
│   ├── audio/
│   │   ├── sfx.ts                  # Sintetizador Web Audio API (tics, acierto, error, corona)
│   │   └── tts.ts                  # Wrapper resiliente de speechSynthesis (es-*, pausa de reloj)
│   ├── components/
│   │   ├── ui/                     # ClayButton, ClayCard, ClayBadge, ClayModal, ClaySheet, ProgressBar, AvatarView
│   │   ├── layout/                 # AppShell, TopBar, SoundToggle, OfflineBanner
│   │   └── game/                   # Wheel3D, QuestionCard, AnswerSheet, LivesHearts, StreakBar, LifelineBar, CareerTimer
│   ├── data/
│   │   ├── characters.ts           # Metadatos, paletas, lecturas bíblicas, rutas de assets
│   │   ├── avatars.ts              # Catálogo de avatares clay predefinidos
│   │   ├── questions.mock.ts       # Mock de 18 preguntas reales (3 por personaje, Fases 0–5)
│   │   ├── questions.full.json     # Dataset definitivo de 263 preguntas (Fase 6)
│   │   └── questionRepository.ts   # Capa única de acceso (swap limpio mock -> full)
│   ├── engine/
│   │   ├── progression.ts          # Dominio 0–100%, rangos, medallas, cola Mis Fallos, selector priorizado
│   │   ├── shuffle.ts              # Fisher-Yates determinista/aleatorio para opciones y colas
│   │   └── gameRules.ts            # Reglas puras de Aventura, Carrera y Versus (testeables sin UI)
│   ├── pages/
│   │   ├── ProfileSelectorPage.tsx # Selección/creación estilo Netflix (hasta 5 perfiles)
│   │   ├── HomePage.tsx            # Hub principal con acceso claro a los 5 modos
│   │   ├── ProfileDetailPage.tsx   # Dominio, rango, logros, Mis Fallos, backup JSON
│   │   ├── AdventurePage.tsx       # Modo Principal: Ruleta 7 casillas, 6 coronas, 3 vidas, comodines
│   │   ├── CareerPage.tsx          # Modo Carrera: aleatorio, cronómetro global, splits, Modo Extremo
│   │   ├── VersusSetupPage.tsx     # Configuración 2–6 jugadores/equipos y duración
│   │   ├── VersusGamePage.tsx      # Partida "Pasa el Celular" aislada en memoria
│   │   ├── StudyHubPage.tsx        # Selector de personaje + "Repasar mis fallos"
│   │   ├── StudySessionPage.tsx    # Opción múltiple guiada / Flashcards en orden cronológico
│   │   └── DocumentPage.tsx        # Lectura fiel del PDF con búsqueda instantánea y A-/A+
│   ├── store/
│   │   ├── useAppStore.ts          # Store persistido (perfiles, ajustes globales, sesión opcional)
│   │   └── useVersusStore.ts       # Store efímero EN MEMORIA (sin persist, aislado de perfiles)
│   ├── styles/
│   │   └── theme.css               # Tailwind v4 @theme, variables clay, escalas A-/A+, reduced-motion
│   ├── types/
│   │   ├── quiz.ts
│   │   ├── profile.ts
│   │   ├── game.ts
│   │   └── backup.ts
│   ├── utils/
│   │   ├── imageCompressor.ts      # Compresión <canvas> 160x160px (~15 KB WebP/JPEG)
│   │   ├── backup.ts               # Exportar/Importar JSON validado
│   │   └── textNormalize.ts        # Normalización NFD sin acentos para búsqueda y validación
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### 2.4 Contratos de Datos TypeScript Clave
```ts
export type CharacterId = 'jose' | 'moises' | 'josue' | 'elias' | 'eliseo' | 'jeremias';

export interface CharacterMeta {
  id: CharacterId;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  readingRange: string;
  expectedQuestionCount: number;
  colors: {
    primary: string;
    dark: string;
    soft: string;
    textOnPrimary: string;
  };
  imageSrc: string;
}

export interface Question {
  id: string;                            // ej. "jose-01", "moises-18", "jeremias-46"
  characterId: CharacterId;
  order: number;                         // 1..N cronológico exacto del PDF
  question: string;                      // Enunciado fiel al PDF
  officialAnswer: string;                // Respuesta íntegra fiel al PDF (preserva \n en listas)
  citation: string | null;               // Cita textual entre paréntesis; null en Jeremías #46
  bibleHint: string;                     // Obligatoria para comodín "Pista Bíblica" (ej. "Génesis 41")
  correctOption: string;                 // Fiel al PDF, compactada solo si mejora lectura móvil
  distractors: [string, string, string]; // 3 distractores plausibles y equilibrados
}

export type QuestionStatus = 'unseen' | 'mastered' | 'failed';

export interface QuestionProgress {
  status: QuestionStatus;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  lastAnsweredAt: number;
}

export type PaceMode = 'kid' | 'standard' | 'contest';
export type KidTimerLimit = 'none' | 45;
export type TextScale = 'sm' | 'md' | 'lg' | 'xl';

export type AvatarConfig =
  | { type: 'preset'; id: string }
  | { type: 'custom'; dataUrl: string }; // 160x160px WebP/JPEG (~15 KB)

export interface CareerRecord {
  bestStreak: number;
  bestAvgSecondsPerQuestion: number | null;
  splitsMs: Partial<Record<10 | 25 | 50 | 100, number>>;
  fullClearMs: number | null;            // 263/263 completadas
}

export interface Profile {
  id: string;
  name: string;
  avatar: AvatarConfig;
  paceMode: PaceMode;
  kidTimerLimit: KidTimerLimit;
  textScale: TextScale;
  createdAt: number;
  questionProgress: Record<string, QuestionProgress>;
  stats: {
    totalAnswered: number;
    totalCorrect: number;
    adventureWins: number;
    adventureGamesPlayed: number;
    currentWinStreak: number;
    bestAnswerStreak: number;
  };
  careerRecords: {
    standard: CareerRecord;
    extreme: CareerRecord;
  };
  achievements: string[];
  studyCursor: Partial<Record<CharacterId, number>>;
}

export interface BackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  scope: 'global' | 'profile';
  profiles: Profile[];
}
```

### 2.5 Estrategia del Dataset Mock (18 Preguntas Reales para Fases 0–5)
Durante las Fases 0 a 5 se usarán **18 preguntas reales extraídas del PDF** (3 por personaje), incluyendo deliberadamente los dos casos borde críticos para probar la UI desde el primer día:
- **José (3):** #1 (padres de José), #3 (túnica de diversos colores), #25 (nombre egipcio `Zafnat-panea`).
- **Moisés (3):** #11 (zarza ardiente), **#18 (las 10 plagas — caso borde de respuesta multilínea numerada)**, #52 (edad al morir: 120 años).
- **Josué (3):** #3 (nombre anterior: `Oseas` — caso borde respuesta ultra corta), #19 (caída de muros de Jericó), #37 («Yo y mi casa serviremos a Jehová»).
- **Elías (3):** #1 (Tisbé, en Galaad), #14 (450 profetas de Baal), #37 (torbellino y carro de fuego).
- **Eliseo (3):** #5 (doble porción), #20 (lavarse 7 veces en el Jordán), #25 (hacha que flota).
- **Jeremías (3):** #22 (setenta años), #34 (Ebed-melec), **#46 (libro de Lamentaciones — caso borde `citation: null` con `bibleHint` explícito)**.

### 2.6 Mapa de Activación de Skills Instaladas

| Skill | Fases donde se activa | Propósito específico |
| :--- | :--- | :--- |
| `frontend-design` | Fases 0, 1, 2 | Dirección visual 3D clay, tokens de color por personaje, tipografía redondeada, jerarquía táctil y composición mobile-first. |
| `emil-design-eng` | Fases 0, 1, 2, 3, 4 | Artesanía de componentes, respuesta táctil al presionar botones clay, micro-detalles invisibles (focus rings, origin de popovers/sheets, timing). |
| `animate` | Fases 1, 2, 3 | Transiciones de vistas, entrada/salida de sheets y modales, feedback de acierto/error y cambio de flashcards. |
| `choreograph` | Fases 3, 4 | Secuencia de giro → impacto → transición a pregunta; celebración de corona; cambio de turno en Versus y podio. |
| `gestures` | Fases 2, 3 | Deslizar/voltear flashcards y giro táctil (swipe) de la ruleta 3D con respuesta 1:1 e interrumpibilidad. |
| `animation-performance` | Fases 2, 3, 5 | Animaciones solo en propiedades compuestas (`transform`, `opacity`, `clip-path`), 60fps estables y cero layout thrash. |
| `impeccable` | Fase 5 | Auditoría visual integral, contraste WCAG, accesibilidad de 5 a 60+ años, responsive (`360px` / tablet / desktop). |
| `review-animations` | Fase 5 | Revisión crítica de todas las animaciones implementadas (y `remove-animations` únicamente si se detecta exceso). |

---

## 3. Plan Detallado por Fases (Fase 0 a Fase 6)

### Fase 0 — Scaffolding, PWA (`/gec-trivia/`), Sistema de Diseño 3D Clay y Assets con Nano Banana

#### 1. Objetivo exacto y archivos a crear/modificar
Inicializar el proyecto base con configuración PWA lista para GitHub Pages, generar y optimizar el set completo de assets 3D clay con Nano Banana, y construir el sistema de diseño base junto con el *App Shell* navegable.
- **Configuración raíz:** `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `index.html`, `.gitignore`, `.git` (remote `origin` → `https://github.com/JoelFlC/gec-trivia.git`).
- **Estilos y tema:** `src/styles/theme.css` (Tailwind v4 `@theme`, variables por personaje, utilidades clay, escalas tipográficas y `prefers-reduced-motion`).
- **Assets generados (Nano Banana) + script:** `scripts/optimize_assets.py`, `src/assets/brand/` (logo GEC, corona 3D, trofeo 3D), `src/assets/characters/` (6 íconos/personajes), `src/assets/avatars/` (6–8 avatares clay), `public/icons/` (`pwa-192x192.png`, `pwa-512x512.png`, `maskable-512x512.png`, `apple-touch-icon.png`), `public/favicon.png`.
- **UI base reutilizable:** `src/components/ui/ClayButton.tsx`, `ClayCard.tsx`, `ClayBadge.tsx`, `ClayModal.tsx`, `ClaySheet.tsx`, `ProgressBar.tsx`, `AvatarView.tsx`.
- **Shell y enrutamiento:** `src/components/layout/AppShell.tsx`, `TopBar.tsx`, `src/main.tsx`, `src/App.tsx` (con `HashRouter` y rutas placeholder para los 5 modos), `src/pages/HomePage.tsx` (placeholder estilizado).

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Configuración exacta para GitHub Pages (`/gec-trivia/`):**
  - `vite.config.ts`: `base: '/gec-trivia/'`.
  - `VitePWA`: `registerType: 'autoUpdate'`, `manifest: { start_url: '/gec-trivia/', scope: '/gec-trivia/', display: 'standalone', orientation: 'portrait', theme_color: '#2563EB', background_color: '#FFF8EE', ... }`, `workbox: { globPatterns: ['**/*.{js,css,html,ico,png,webp,svg,woff2,json}'], cleanupOutdatedCaches: true, navigateFallback: 'index.html' }`.
  - En `index.html`, referenciar favicon/apple-touch-icon con rutas relativas compatibles con `base`.
  - Usar `import` estático de Vite para los assets de `src/assets/` (hashes automáticos y precaching garantizado).
- **Fuentes offline:** Instalar `@fontsource/fredoka` y `@fontsource/nunito` e importar solo los pesos necesarios (`500`, `600`, `700` en Fredoka; `400`, `600`, `700`, `800` en Nunito) para no inflar el precache.
- **Consistencia visual con Nano Banana (`image-generator`):** Usar un **prompt maestro de dirección de arte** compartido en todas las llamadas: *3D soft claymorphism, matte-satin polymer clay texture, rounded friendly proportions, warm soft studio lighting from top-left, subtle contact shadow, vibrant yet balanced colors, modern trivia game aesthetic, clean transparent/isolated background, no text (excepto en el logo GEC)*.
- **Logo GEC e ícono maskable:** Generar el escudo azul real con borde dorado, corona dorada inclinada, siglas **GEC** en blanco crema y 6 gemas con los colores de los personajes; derivar variantes `192×192`, `512×512`, `maskable-512×512` (con zona segura del 20% de margen para recorte circular/squircle en Android) y `apple-touch-icon.png` (`180×180`) vía script `scripts/optimize_assets.py`.
- **Presupuesto de peso:** Comprimir ilustraciones de UI a WebP (Calidad ~82–88, `256×256`–`512×512` según uso) para mantener el precache inicial PWA ágil (objetivo < 3 MB totales de assets).

#### 3. Skills a invocar en esta fase
- `frontend-design` (sistema de tokens, tipografía, paletas y estética clay cohesiva).
- `emil-design-eng` (tactilidad, elevación, `:active` y estados de foco de los componentes `Clay*`).

#### 4. Criterios de verificación ("Definition of Done")
- [ ] `npm run typecheck` y `npm run build` pasan sin errores ni advertencias críticas.
- [ ] `dist/manifest.webmanifest` contiene `start_url: "/gec-trivia/"`, `scope: "/gec-trivia/"` y los íconos `192x192`, `512x512` y `maskable` existen con dimensiones reales correctas.
- [ ] `dist/sw.js` se genera correctamente e incluye `.woff2`, `.webp`, `.png`, `.js`, `.css`, `.html`.
- [ ] Visualmente revisados todos los assets de Nano Banana: estilo 3D clay coherente, logo GEC legible, 6 personajes distinguibles y avatares limpios.
- [ ] El App Shell se renderiza sin overflow horizontal en `360px` y muestra botones táctiles `>= 56px`.

---

### Fase 1 — Esquema de Datos, Mock de 18 Preguntas, Store Zustand, Perfiles Netflix y Progreso

#### 1. Objetivo exacto y archivos a crear/modificar
Implementar la capa de datos y dominio, el sistema de hasta 5 perfiles locales estilo Netflix (con compresión de foto propia vía `<canvas>`), el progreso independiente con rangos/logros y respaldo JSON.
- **Tipos:** `src/types/quiz.ts`, `src/types/profile.ts`, `src/types/game.ts`, `src/types/backup.ts`.
- **Datos y repositorio:** `src/data/characters.ts`, `src/data/avatars.ts`, `src/data/questions.mock.ts` (18 preguntas reales del PDF), `src/data/questionRepository.ts`.
- **Lógica pura:** `src/engine/progression.ts`, `src/engine/shuffle.ts`, `src/utils/imageCompressor.ts`, `src/utils/backup.ts`, `src/utils/textNormalize.ts`.
- **Store:** `src/store/useAppStore.ts` (Zustand + `persist`, `version: 1`, `migrate`, `partialize`).
- **Pantallas:** `src/pages/ProfileSelectorPage.tsx`, `src/pages/ProfileDetailPage.tsx`, actualización de `src/pages/HomePage.tsx` y `src/components/layout/TopBar.tsx`, además de un modal/drawer de creación y edición de perfil.

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Capa `questionRepository.ts`:** Ningún componente importa directamente `questions.mock.ts`. Todos consumen `getAllQuestions()`, `getQuestionsByCharacter(id)` y `getQuestionById(id)`. En Fase 6 basta con cambiar la fuente de datos interna a `questions.full.json`.
- **Compresión obligatoria de foto propia (`src/utils/imageCompressor.ts`):**
  - Validar tipo MIME (`image/*`) y límite de entrada razonable (ej. rechazar > 15 MB o mostrar error amigable).
  - Decodificar con `createImageBitmap` (con fallback a `HTMLImageElement` + `URL.createObjectURL`, revocando siempre la URL en `finally`).
  - Recorte cuadrado centrado (`cover`) en un `<canvas>` de `160×160px`.
  - Exportar a `image/webp` con calidad adaptativa (`0.8` → bajando si supera 25 KB); si el navegador no soporta WebP en `toDataURL`, fallback a `image/jpeg` (`0.78`). Objetivo ~15 KB, tope duro < 30 KB.
- **Límite de 5 perfiles y resiliencia de `localStorage`:**
  - Envolver la escritura del storage en `try/catch` para capturar `QuotaExceededError` y mostrar alerta clara sin perder estado en memoria.
  - Excluir siempre `versusSession` y cualquier dato temporal mediante `partialize`.
  - Soportar editar, eliminar (con modal de confirmación) y crear hasta un máximo de 5 perfiles (mostrando contador `X/5` y deshabilitando el botón "Nuevo perfil" al llegar a 5).
- **Rango de Guerrero evolutivo (`src/engine/progression.ts`):** Calculado dinámicamente sobre el porcentaje global de preguntas `mastered` respecto al total disponible:
  - `0%–14%` → **Iniciado**
  - `15%–34%` → **Escudero**
  - `35%–59%` → **Centinela**
  - `60%–84%` → **Guerrero Escogido**
  - `85%–100%` → **Maestro Bíblico**
- **Cola inteligente `"Mis Fallos"` y selector priorizado:**
  - `status: 'failed'` se agrega cuando el usuario falla (o marca *"Volver a repasar"* en Flashcards) y pasa a `'mastered'` al acertar posteriormente (o marcar *"La sabía"*).
  - Al pedir preguntas en juegos, priorizar: `unseen` → `failed` → `mastered`, evitando repeticiones dentro de una misma sesión.
- **Preferencias de accesibilidad por perfil:**
  - Ritmo: `kid` (*Niño/Relajado*, elegible entre `45s` o `Sin límite`), `standard` (`25s`), `contest` (`15s`).
  - Tamaño de texto (`sm`, `md`, `lg`, `xl`) reflejado mediante atributo `data-text-scale` en `document.documentElement`.
- **Exportar / Importar JSON (`src/utils/backup.ts`):**
  - Soporta respaldo **global** (todos los perfiles) o **individual** (perfil activo).
  - Valida `schemaVersion`, estructura de perfiles, tamaño/formato de `avatar.dataUrl`, y maneja colisiones de IDs o exceso sobre el límite de 5 perfiles (ofreciendo reemplazar existente o cancelar con mensaje claro).

#### 3. Skills a invocar en esta fase
- `frontend-design` (pantalla de perfiles estilo Netflix amigable y Home con jerarquía clara de los 5 modos).
- `emil-design-eng` (micro-interacciones en tarjetas de perfil, selector de avatares y controles segmentados de ritmo/texto).
- `animate` (transiciones fluidas entre selector de perfiles, modal de creación y vista de progreso).

#### 4. Criterios de verificación ("Definition of Done")
- [ ] Crear 5 perfiles, verificar que se bloquea el 6º, editar uno y eliminar otro con confirmación.
- [ ] Subir una foto grande (ej. > 1 MB) y verificar en DevTools / `localStorage` que se guarda recortada a `160×160px` y pesa `< 30 KB` (aprox. ~15 KB).
- [ ] Recargar la página y confirmar que los perfiles, avatar custom, ritmo y escala de texto persisten intactos.
- [ ] Exportar respaldo JSON (individual y global), borrar `localStorage`, reimportar y verificar restauración exacta; probar también un JSON inválido y comprobar que se rechaza sin romper el store.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores.

---

### Fase 2 — Modo Documento (Lectura Fiel) y Modo Estudio (Cronológico, Opción Múltiple, Flashcards, Mis Fallos)

#### 1. Objetivo exacto y archivos a crear/modificar
Construir las dos experiencias formativas sin presión de tiempo ni vidas: la lectura íntegra del cuestionario tal como aparece en el PDF y el estudio cronológico interactivo con alternador rápido entre opción múltiple y tarjetas de repaso oral.
- **Pantallas:** `src/pages/DocumentPage.tsx`, `src/pages/StudyHubPage.tsx`, `src/pages/StudySessionPage.tsx`.
- **Componentes reutilizables:** `src/components/game/AnswerSheet.tsx` (reutilizado luego en Fase 3 y Fase 4), `src/components/game/FlashcardDeck.tsx` (o integrado limpiamente), `src/components/ui/HighlightText.tsx`.
- **Actualización de rutas y menú:** Conectar botones directos y prominentes de **Modo Documento** y **Modo Estudio** en `src/pages/HomePage.tsx`.

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Modo Documento (`DocumentPage`):**
  - Botón directo y siempre visible en el menú principal (ideal para adultos 60+ años, maestros y estudio previo a concursos).
  - Pestañas horizontales deslizables (con `snap`) o acordeones por los 6 personajes mostrando su `readingRange` exacto (ej. `Génesis 30–50.`).
  - Buscador instantáneo usando `normalizeForSearch` (minúsculas + descomposición `NFD` sin diacríticos) que filtra sobre pregunta, respuesta oficial y cita bíblica, mostrando contador de resultados y resaltado de coincidencias.
  - Controles grandes `A-` / `A+` (`min-h-[56px]` o `min-w-[48px]`) que ajustan la escala de lectura inmediatamente y pueden sincronizarse con la preferencia del perfil.
  - Formateo fiel de **Moisés #18** (saltos de línea y viñetas/numeración de las 10 plagas) y renderizado limpio de **Jeremías #46** (`citation: null` sin paréntesis vacíos `()`).
- **Modo Estudio (`StudyHubPage` y `StudySessionPage`):**
  - Lista los 6 personajes con su progreso `dominadas / total` + tarjeta destacada **"Repasar mis fallos"** con contador dinámico (si hay 0 fallos, muestra estado vacío motivador con botón para elegir un personaje).
  - Orden estrictamente cronológico ascendente por `order` (`1..N`), recordando `studyCursor` por personaje en el perfil para ofrecer *"Continuar en #X"* o *"Empezar desde #1"*.
  - Alternador rápido de modalidad dentro de la sesión:
    1. **Opción múltiple guiada:** sin reloj ni vidas, barajado Fisher-Yates de las 4 opciones por pregunta, al responder abre `AnswerSheet` con la respuesta oficial exacta del PDF + cita + botón manual **"Siguiente"**.
    2. **Flashcards (Repaso oral):** muestra solo la pregunta → botón grande **"Ver respuesta"** (también soportando toque en tarjeta o tecla `Espacio`/`Enter`) → revela la respuesta oficial íntegra + cita → dos botones claros de autoevaluación: **"La sabía"** (marca `mastered`) y **"Volver a repasar"** (marca `failed`).
  - Mantener la navegación accesible con `prefers-reduced-motion`: en Flashcards, si reduced-motion está activo, reemplazar el giro/flip 3D por un fundido rápido (`opacity`).

#### 3. Skills a invocar en esta fase
- `frontend-design` (claridad editorial del Modo Documento, contraste alto y ergonomía de lectura).
- `emil-design-eng` (alternador segmentado fluido, estados correctos/incorrectos inequívocos).
- `animate` (transiciones del `AnswerSheet` y flip/revelación de flashcards).
- `gestures` (soporte opcional de swipe en flashcards sin interferir con el scroll vertical ni los botones táctiles).
- `animation-performance` (animar `transform`/`opacity` únicamente, sin re-renders costosos al escribir en el buscador).

#### 4. Criterios de verificación ("Definition of Done")
- [ ] Buscar `"zafnat"`, `"oseas"` y `"plagas"` (sin acentos y con mayúsculas/minúsculas mixtas) devuelve coincidencias precisas y resaltadas.
- [ ] Controles `A-` / `A+` escalan legiblemente en `360px` sin desbordes ni recortes horizontales.
- [ ] Moisés #18 muestra las 10 plagas de forma legible en Documento, Flashcards y `AnswerSheet`.
- [ ] Jeremías #46 no renderiza `()` ni `"null"` cuando `citation` es `null`.
- [ ] Alternar entre Opción Múltiple y Flashcards en medio de una sesión actualiza correctamente `"Mis Fallos"` y el progreso por personaje en el perfil activo.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores.

---

### Fase 3 — Motor de Audio (TTS + Web Audio SFX), Aventura de Coronas y Modo Carrera

#### 1. Objetivo exacto y archivos a crear/modificar
Construir el motor de audio offline completo (Web Audio SFX + `speechSynthesis` con pausa de reloj), la ruleta 3D clay interactiva de 7 casillas, el modo principal **Aventura de Coronas** y el **Modo Carrera**.
- **Motor de audio:** `src/audio/sfx.ts`, `src/audio/tts.ts`, `src/components/layout/SoundToggle.tsx`.
- **Componentes de juego:** `src/components/game/Wheel3D.tsx`, `QuestionCard.tsx`, `LivesHearts.tsx`, `StreakBar.tsx`, `LifelineBar.tsx`, `CareerTimer.tsx`, `CrownPickerModal.tsx`.
- **Lógica pura:** `src/engine/gameRules.ts`.
- **Pantallas:** `src/pages/AdventurePage.tsx`, `src/pages/CareerPage.tsx`.
- **Store:** Extender `src/store/useAppStore.ts` con preferencia global `soundMuted`, acción de registro de respuesta, actualización de `careerRecords` y logros.

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Web Audio API (`src/audio/sfx.ts`):**
  - Síntesis ligera en memoria (cero MP3/WAV): `playTick()` (ruleta, ligero shift de frecuencia), `playCorrect()` (arpegio/acorde mayor cálido), `playWrong()` (doble tono grave suave y discreto, no estridente), `playCrown()` (fanfarria breve triunfal), `playTap()` (click sutil de botón).
  - Inicialización perezosa de `AudioContext` en el primer gesto del usuario (`resume()` si está `suspended`) y respeto total a `soundMuted`.
- **TTS offline (`src/audio/tts.ts`) y regla estricta de pausa de reloj:**
  - Escuchar `voiceschanged` y elegir mejor voz española (`es-419`, `es-MX`, `es-ES`, o cualquier `es-*`); si el dispositivo no posee voces en español, mostrar aviso discreto y deshabilitar sin error.
  - Configurar `rate: 0.92`, `pitch: 1.0`. Capacidad de leer pregunta + 4 opciones (ej. *«Opción A: ... Opción B: ...»*) y cancelar inmediatamente (`speechSynthesis.cancel()`) al responder, avanzar, pulsar de nuevo el botón de bocina o desmontar la pantalla.
  - **Regla de pausa de reloj (crítica):**
    - En **Aventura de Coronas:** iniciar TTS pausa el temporizador de la pregunta y terminar/detener TTS lo reanuda. En modo *Estándar (25s)* y *Concurso (15s)*, un flag `ttsPauseUsedForQuestion` permite pausar **solo en la primera reproducción de cada pregunta** (reproducciones adicionales siguen leyendo, pero el reloj corre); en modo *Niño/Relajado*, pausa **siempre**.
    - En **Modo Carrera:** el cronómetro global `MM:SS` se pausa siempre que el TTS está hablando y mientras está abierto el `AnswerSheet`.
  - Prevención de bug de Chrome/Android donde `onend` no se dispara: temporizador de salvaguarda basado en longitud del texto + botón explícito "Detener lectura" que siempre libera la pausa.
- **Ruleta 3D Clay (`Wheel3D.tsx`):**
  - Exactamente **7 casillas iguales**: los 6 personajes (con sus colores e íconos clay) + 1 casilla especial **Corona** dorada.
  - Renderizado ligero con SVG/capas CSS compuestas y rotación exclusivamente vía `transform: rotate(...)` (GPU 60fps).
  - Puntero superior con rebote físico coordinado con `playTick()` cada vez que cruza el borde de un segmento (`Math.floor(angle / (360/7))`).
  - Desaceleración suave realista (`easeOut` prolongado o curva física) con aterrizaje garantizado en el centro visual del segmento sorteado (nunca ambiguo en la línea divisoria).
  - Accesible mediante botón grande **"¡Girar ruleta!"** y gesto swipe. Con `prefers-reduced-motion`, transición rápida/inmediata sin giro vertiginoso.
- **Aventura de Coronas (`AdventurePage.tsx`):**
  - **Victoria:** conquistar las 6 coronas (1 por personaje).
  - **Derrota:** perder las 3 vidas (corazones) por respuesta incorrecta o tiempo agotado.
  - **Racha:** cada acierto normal suma `+1` a `streak` (`0/3 → 3/3`). Al completar `3/3` o caer en la casilla **Corona**, se abre `CrownPickerModal` para elegir qué personaje faltante conquistar.
  - **Caso borde (personaje ya conquistado):** si cae en un personaje cuya corona ya se posee, responde pregunta normal de ese personaje y sigue sumando hacia `3/3`.
  - **Caso borde (agotamiento de preguntas en mock):** si un personaje ya no tiene preguntas sin usar en la partida (sucede fácil en el mock de 3 preguntas por personaje), recicla preguntas de ese personaje ya usadas en la partida para nunca bloquear el flujo.
  - **Comodines (1 uso por partida cada uno):** `50/50` (deshabilita visualmente 2 distractores aleatorios, compatible con `AnswerSheet`) y `Pista Bíblica` (muestra `bibleHint` antes de responder).
  - **Temporizador exacto:** basado en deltas de `performance.now()` (no decrementos ciegos de `setInterval`), manejando `document.visibilitychange` para no penalizar cambios accidentales de pestaña mientras está pausado en `AnswerSheet`.
- **Modo Carrera (`CareerPage.tsx`):**
  - Preguntas 100% aleatorias mezclando los 6 personajes sin repetición hasta agotar el banco completo (`18` en mock, `263` en Fase 6).
  - Sin límite de tiempo por pregunta. Toggle previo **"Modo Extremo (1 vida)"** (por defecto 3 vidas).
  - Cronómetro global ascendente `MM:SS` en milisegundos netos activos (excluye tiempo en `AnswerSheet` y durante TTS).
  - Registra por perfil (separado para `standard` y `extreme`): mejor racha, ritmo promedio (`seg/pregunta`), splits en hitos **10, 25, 50 y 100 aciertos** y récord de carrera completa (`263/263` cuando se cargue el dataset completo).

#### 3. Skills a invocar en esta fase
- `emil-design-eng` (tactilidad de opciones, estados de comodines, feedback de vidas/corazones).
- `animate` (animación de pausa/reanudación de reloj, aparición de pista bíblica, estado de acierto/error).
- `choreograph` (secuencia giro → aterrizaje → revelación de personaje/corona → apertura de pregunta → celebración de corona/trofeo).
- `gestures` (interacción táctil de arrastre/giro en la ruleta con sensación física).
- `animation-performance` (mantener 60fps durante giro de ruleta + tics de audio sin jank en móviles modestos).

#### 4. Criterios de verificación ("Definition of Done")
- [ ] Aventura de Coronas permite completar una partida hasta victoria (6 coronas) y otra hasta derrota (0 vidas) sin bloqueos ni repeticiones innecesarias.
- [ ] Ambos comodines (`50/50` y `Pista Bíblica`) funcionan una sola vez por partida y no alteran el texto oficial en `AnswerSheet`.
- [ ] Comprobar TTS: en *Niño/Relajado* pausa el reloj en la 1ª y 2ª reproducción; en *Estándar* y *Concurso* pausa **solo en la 1ª reproducción** por pregunta; en *Carrera* pausa el cronómetro global y también se pausa al leer `AnswerSheet`.
- [ ] El toggle global de silencio silencia instantáneamente los SFX y persiste tras recargar.
- [ ] En Modo Carrera, los splits `10/25/50/100` (y al menos `10` verificable con el mock de 18 preguntas), la mejor racha y el ritmo promedio se registran por separado en Estándar vs Extremo.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores.

---

### Fase 4 — Modo Versus Local ("Pasa el Celular" — 2 a 6 Jugadores o Equipos)

#### 1. Objetivo exacto y archivos a crear/modificar
Implementar el modo multijugador local por turnos en un solo dispositivo, con pantalla de transición obligatoria para evitar espiar y aislamiento absoluto del almacenamiento de perfiles.
- **Store efímero:** `src/store/useVersusStore.ts` (en memoria, **sin** middleware `persist` y **sin** importaciones hacia `useAppStore`).
- **Pantallas:** `src/pages/VersusSetupPage.tsx`, `src/pages/VersusGamePage.tsx`.
- **Componentes:** `src/components/game/TurnHandoffScreen.tsx`, `VersusScoreboard.tsx`, `VersusPodium.tsx`.

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Configuración rápida (`VersusSetupPage`):**
  - Elegir entre **2 y 6 jugadores o equipos** (botón `+` / `-`).
  - Personalizar nombre (con defaults amigables: *Equipo 1*, *Equipo 2*, etc.), avatar clay y color identificador único.
  - Duración: **Rápida (3 coronas)** o **Completa (6 coronas)**.
  - Ritmo de tiempo global de la mesa: *Sin límite*, *45s*, *25s*, *15s*.
- **Pantalla intermedia obligatoria (`TurnHandoffScreen`):**
  - Se muestra antes de cada cambio de turno (y al iniciar la partida): *"Turno de [Nombre]"*, su avatar grande, marcador compacto de coronas de todos los jugadores y botón táctil gigante **"¡Listo, girar ruleta!"**.
  - Garantiza que la pregunta anterior ya fue desmontada del DOM al pasarse el celular.
- **Dinámica de turnos:**
  - Acierto normal: conserva el turno y avanza barra de racha (`0/3 → 3/3`). Al completar `3/3` o caer en casilla Corona, elige corona faltante y juega el Reto de Corona.
  - Error o tiempo agotado: muestra el `AnswerSheet` para que el grupo aprenda la respuesta oficial; al pulsar **"Siguiente"**, se reinicia la racha del turno (`0/3`) — conservando todas las coronas ya conquistadas — y pasa a `TurnHandoffScreen` del siguiente jugador.
  - Nota en modo Rápida (3 coronas): el jugador puede conquistar cualquier 3 coronas distintas de los 6 personajes.
- **Aislamiento total garantizado:**
  - `useVersusStore.ts` no llama a `recordAnswer` ni escribe en `localStorage`.
  - Salir de la partida o recargar limpia `versusSession`.
  - Al terminar, muestra podio con ganador, ranking de coronas/aciertos y botones **"Revancha rápida"** (mismos jugadores) y **"Cambiar jugadores"**.

#### 3. Skills a invocar en esta fase
- `choreograph` (transiciones de cambio de turno, entrega de corona al jugador y animación del podio ganador).
- `emil-design-eng` (ergonomía de edición de 2–6 jugadores en `360px` y claridad del marcador en partida).
- `animate` (animaciones discretas de turno y resultados sin alargar innecesariamente la espera entre turnos).

#### 4. Criterios de verificación ("Definition of Done")
- [ ] Probar partida de 2 jugadores (Rápida: 3 coronas) y validar flujo de configuración con 6 jugadores sin desbordamiento en `360px`.
- [ ] Verificar que `TurnHandoffScreen` oculta totalmente la pregunta al ceder el turno.
- [ ] **Prueba de aislamiento:** capturar snapshot de `localStorage` antes y después de una partida Versus completa (con aciertos, errores y coronas) y confirmar que son **byte a byte idénticos**.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores.

---

### Fase 5 — Pulido Visual Integral, Auditoría (`impeccable` y `review-animations`), Responsive y Pruebas Offline PWA

#### 1. Objetivo exacto y archivos a crear/modificar
Auditar y pulir la calidad visual, accesibilidad, rendimiento de animaciones, comportamiento responsive en todos los tamaños objetivo y funcionamiento 100% offline real de la PWA compilada.
- **Refinamientos puntuales:** ajustes en `src/styles/theme.css`, `src/components/**` y `src/pages/**` derivados de los hallazgos de las auditorías.
- **Verificación de PWA:** revisión de `vite.config.ts` (`workbox`, `manifest`) y adición de `OfflineBanner` sutil/informativo (indicador no intrusivo cuando el dispositivo está sin conexión, confirmando que la app sigue operando completa).

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Auditoría visual y de accesibilidad (`impeccable`):**
  - Contraste mínimo WCAG AA (ideal AAA en texto principal) sobre los 6 colores de personaje (prestar especial atención al texto sobre Ámbar `#F59E0B` y Naranja `#F97316`, usando texto oscuro cálido `#451A03` / `#1C1917` donde el blanco no alcance contraste suficiente).
  - Áreas táctiles mínimas `>= 56px` en botones primarios/opciones y espaciado anti-toque accidental para niños (5–6 años) y adultos mayores (60+ años).
  - Prueba explícita con escala de texto `xl` (máxima) y `sm` (mínima).
  - Navegación por teclado (`Tab`, `Enter`, `Escape` en modales) y etiquetas `aria-label` claras en botones de ícono (bocina, silencio, cerrar, `A-`/`A+`).
- **Auditoría de movimiento (`review-animations` + `animation-performance`):**
  - Confirmar que todas las animaciones usan solo `transform`, `opacity` o `clip-path`.
  - Confirmar que `prefers-reduced-motion: reduce` desactiva giros, rebotes y staggers innecesarios manteniendo feedback claro.
  - Verificar que las animaciones de interacción diaria sean ágiles y no retrasen el juego. Si alguna transición sobra o entorpece, recortarla apoyándose en `remove-animations`.
- **Matriz responsive obligatoria:**
  - `360×640` (móvil Android compacto)
  - `390×844` (móvil moderno)
  - `768×1024` (tablet vertical)
  - `1280×800` (escritorio)
- **Prueba real offline de PWA:**
  - Compilar `npm run build` y servir con `npm run preview`.
  - Comprobar registro activo del Service Worker en `http://localhost:4173/gec-trivia/`.
  - Activar modo Offline (sin red), recargar la página, navegar por todos los modos (`#/` → `#/documento` → `#/estudio` → `#/aventura` → `#/carrera` → `#/versus`), comprobar que **fuentes Fredoka/Nunito, imágenes 3D clay, íconos PWA y Web Audio SFX cargan sin un solo error 404 ni solicitud externa**.

#### 3. Skills a invocar en esta fase
- `impeccable` (auditoría visual, contraste, jerarquía y UX para todas las edades).
- `review-animations` (crítica de movimiento, easing, duraciones y `prefers-reduced-motion`).
- `animation-performance` (verificación de propiedades compuestas y fluidez 60fps).
- `remove-animations` *(solo si la auditoría detecta animaciones superfluas o lentas)*.

#### 4. Criterios de verificación ("Definition of Done")
- [ ] Cero hallazgos críticos o de contraste insuficiente tras la auditoría `impeccable`.
- [ ] Cero animaciones con propiedades de layout (`width`, `height`, `top`, `left`, `margin`) y comportamiento verificado con `prefers-reduced-motion`.
- [ ] Sin overflow horizontal ni botones recortados en `360×640`, `390×844`, `768×1024` y `1280×800` (incluyendo escala de texto `xl`).
- [ ] Recarga en modo 100% offline sobre el build de producción funciona con cero errores de consola/red.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores.

---

### Fase 6 — Ingesta Completa de las 263 Preguntas, Distractores de Alta Calidad, Script de Validación y CI/CD GitHub Pages

#### 1. Objetivo exacto y archivos a crear/modificar
Extraer fielmente las 263 preguntas del PDF, redactar 3 distractores plausibles y equilibrados por cada pregunta, validar automáticamente la integridad del dataset completo, conectar la app al banco definitivo y automatizar el despliegue en GitHub Pages.
- **Scripts:** `scripts/extract_pdf.py`, `scripts/validate-questions.mjs` (y script `"validate:data"` + `"typecheck"` en `package.json`).
- **Dataset definitivo:** `src/data/questions.full.json` (o particionado por personaje `src/data/characters/*.json` compilado estáticamente por Vite para facilitar revisión humana sin romper el modo offline).
- **Conexión:** Actualizar `src/data/questionRepository.ts` para servir las **263 preguntas** en lugar del mock de 18.
- **CI/CD:** `.github/workflows/deploy.yml` para validación y despliegue automático en GitHub Pages.

#### 2. Decisiones técnicas clave y casos borde a prevenir
- **Extracción fiel (`scripts/extract_pdf.py`):**
  - Ejecutar `pdftotext -layout` (o extracción de flujo preservando saltos de línea) sobre `CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf`.
  - Manejar explícitamente:
    - Delimitador de sección por `Lectura bíblica:` para capturar a **Josué** en pág. 10 aunque falte el encabezado `3. JOSUÉ`.
    - Bloque numerado interno `1.`–`10.` dentro de **Moisés #18** sin cortarlo ni interpretarlo como preguntas nuevas.
    - Saltos de página entre pregunta y `Respuesta:` y unión de guiones partidos (`37:12-\n14` → `37:12-14`).
    - Extracción limpia de la última cita entre paréntesis → `citation`, dejando `citation: null` en **Jeremías #46**.
  - Guardar un snapshot crudo intermedio en `scripts/raw_questions.json` (o similar) para que el validador contraste fidelidad textual.
- **Criterios de calidad para los 3 distractores (789 distractores totales):**
  - **Plausibilidad bíblica:** usar personajes, lugares, números, objetos o acciones reales del entorno bíblico (especialmente de la misma época o libro), evitando opciones absurdas o cómicas.
  - **Equilibrio de longitud y forma gramatical:** que las 4 opciones compartan estructura similar (ej. si la correcta es una persona, los 3 distractores son personas; si es un número, 3 números plausibles; si es una acción breve, 3 acciones breves). Ninguna pista visual por ser la más larga o la única con punto final.
  - **Fidelidad a la pregunta:** `correctOption` debe reflejar fielmente la `officialAnswer` del PDF; solo se sintetiza cuando la respuesta del PDF excede ~95–110 caracteres (como Moisés #18 o Elías #33), manteniendo intacta la `officialAnswer` en `AnswerSheet` y `DocumentPage`.
  - **`bibleHint` útil sin regalar la respuesta:** p. ej. `"Génesis 41"`, `"Éxodo 7–12"`, `"Lamentaciones (Antiguo Testamento)"`.
- **Validación automatizada (`scripts/validate-questions.mjs`):**
  1. Conteo exacto total = **263** y conteo por personaje: `jose: 43`, `moises: 53`, `josue: 42`, `elias: 39`, `eliseo: 39`, `jeremias: 47`.
  2. Orden `order` estrictamente consecutivo `1..N` por personaje; cero IDs duplicados.
  3. Cero campos requeridos vacíos (`question`, `officialAnswer`, `bibleHint`, `correctOption`).
  4. Exactamente `3` distractores no vacíos por pregunta, todos únicos entre sí y distintos de `correctOption` (comparación normalizada sin acentos/mayúsculas/puntuación final).
  5. Detección automática de desbalance de longitud sospechoso (ej. relación > `2.8×` entre la opción más larga y la más corta) para revisión manual.
  6. Comprobación de `citation`: no nula en 262 preguntas y `null` únicamente en `jeremias-46`.
  7. Verificación de paridad textual de `question` y `officialAnswer` contra la extracción cruda del PDF.
- **GitHub Actions (`.github/workflows/deploy.yml`):**
  - Trigger en push a `main` y `workflow_dispatch`.
  - Permisos: `contents: read`, `pages: write`, `id-token: write`.
  - Pasos: `actions/checkout@v4` → `actions/setup-node@v4` (Node 22, cache npm) → `npm ci` → `npm run validate:data` → `npm run typecheck` → `npm run build` → `actions/upload-pages-artifact@v3` (`./dist`) → `actions/deploy-pages@v4`.
  - Recordatorio: habilitar en GitHub → *Settings → Pages → Source: GitHub Actions*.

#### 3. Skills a invocar en esta fase
- Ninguna skill de diseño nueva; si alguna pregunta o respuesta larga de las 263 genera desborde en `360px`, aplicar ajuste puntual siguiendo los criterios de `impeccable`.

#### 4. Criterios de verificación ("Definition of Done")
- [ ] `npm run validate:data` pasa con **0 errores**: 263 preguntas (`43 + 53 + 42 + 39 + 39 + 47`), 789 distractores válidos, únicos y equilibrados.
- [ ] Revisión muestral (y de casos borde: Moisés #18, Jeremías #46, Elías #33, Josué #1–3, el solapamiento Elías/Eliseo) confirmando fidelidad al PDF y distractores de alta calidad.
- [ ] En la app compilada con las 263 preguntas: Modo Documento lista todas las 263 con búsqueda instantánea fluida; Modo Carrera soporta splits `10, 25, 50, 100` y meta `263/263`; Rango de Guerrero escala sobre las 263.
- [ ] `npm run typecheck` y `npm run build` pasan sin errores; el bundle PWA offline precachea correctamente el dataset completo sin exceder un tamaño razonable.
- [ ] `.github/workflows/deploy.yml` válido y listo para desplegar en `https://joelflc.github.io/gec-trivia/` al hacer push a `main`.

---

## 4. Riesgos Conocidos y Mitigaciones

| Riesgo | Impacto | Mitigación prevista |
| :--- | :--- | :--- |
| Límite de `localStorage` (~5 MB) al subir 5 fotos propias | Alto | Compresión obligatoria `<canvas>` a `160×160px` WebP/JPEG (~15 KB × 5 ≈ 75 KB total) + `try/catch` para `QuotaExceededError`. |
| Bugs de `speechSynthesis` en Chrome/Android (sin `onend` o sin voz `es-*`) | Medio | Selección tolerante de voz `es-*`, fallback de timeout para liberar pausa de reloj, botón "Detener lectura" y degradación silenciosa si no hay TTS. |
| Rutas rotas o assets 404 en GitHub Pages (`/gec-trivia/`) | Alto | `base: '/gec-trivia/'`, `HashRouter`, `start_url`/`scope` coincidentes en `manifest.webmanifest`, imports estáticos de Vite y prueba obligatoria en `vite preview` offline. |
| Filtración de datos de Versus a perfiles personales | Alto | `useVersusStore.ts` totalmente separado en memoria (sin `persist`) + prueba de igualdad de `localStorage` antes/después en Fase 4. |
| Distractores obvios o desbalanceados en las 263 preguntas | Medio | Criterios explícitos de redacción bíblica + chequeo automático de unicidad y proporción de longitud en `scripts/validate-questions.mjs`. |
| Pérdida de contraste en colores cálidos (José ámbar, Elías naranja) | Medio | Uso de texto oscuro cálido sobre fondos claros/ámbar y validación WCAG en Fase 5 con `impeccable`. |

---

## 5. Siguiente Paso

Una vez aprobado este `IMPLEMENTATION_PLAN.md`, comenzaremos únicamente con la **Fase 0**:
1. Inicializar Git (vinculando `https://github.com/JoelFlC/gec-trivia.git`), Vite + React 19 + TS + Tailwind v4 + `vite-plugin-pwa` + dependencias.
2. Generar con Nano Banana el set visual 3D clay (logo GEC + íconos PWA, 6 personajes, corona, trofeo y avatares) y optimizarlos.
3. Implementar `theme.css`, componentes base `Clay*` y el *App Shell* navegable listo para Fase 1.
