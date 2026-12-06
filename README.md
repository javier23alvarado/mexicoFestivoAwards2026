# MexicoFestivo Awards 2026

Aplicación web interactiva en tiempo real para la gala navideña **"Navidad en la Playa"**, construida con **React 19, Vite, TypeScript (Strict Mode, cero `any`), TanStack Query, Zustand, Framer Motion, Tailwind CSS y Firebase (Auth, Firestore, Storage y Hosting)**.

---

## Arquitectura del Sistema

```mermaid
flowchart TD
  subgraph Client["Frontend SPA (React 19 + TypeScript Strict)"]
    UI["Pages & Feature UI (Tree, Voting, Admin)"]
    Hooks["Custom Hooks (useRealtimeCategories, useRealtimeWinners, usePhoneAuth)"]
    Query["TanStack Query Cache"]
    Zustand["Zustand UI & Auth Stores"]
    Zod["React Hook Form + Zod Schemas"]
    Converters["FirestoreDataConverter<T>"]
  end

  subgraph Firebase["Firebase Cloud Platform"]
    Auth["Firebase Auth (SMS OTP +52 & Admin Email/Pass)"]
    FS["Cloud Firestore (categories, nominees, votes, admins)"]
    Storage["Firebase Storage (nominees/{categoryId}/*)"]
    Hosting["Firebase Hosting (CDN + SPA Rewrites)"]
  end

  UI --> Hooks
  UI --> Zustand
  UI --> Zod
  Hooks --> Query
  Hooks --> Converters
  Converters <-->|"onSnapshot (Realtime) & Transactions"| FS
  Hooks <-->|"RecaptchaVerifier / Custom Claims"| Auth
  UI -->|"Client-side Canvas Compression"| Storage
  Hosting --> Client
```

### Flujo de Seguridad e Idempotencia de Votos

Cada voto utiliza un ID determinista (`${categoryId}_${voterUid}`) validado tanto en **transacción cliente** como en **`firestore.rules`**:

```mermaid
sequenceDiagram
  actor Voter as Invitado
  participant Modal as VotingModal
  participant Auth as Firebase Phone Auth (SMS)
  participant FS as Cloud Firestore + Rules

  Voter->>Modal: Selecciona esfera y nominado -> "Votar"
  alt No autenticado por teléfono
    Modal->>Auth: Solicita SMS OTP (+52) con RecaptchaVerifier invisible
    Auth-->>Voter: Envía código SMS (6 dígitos)
    Voter->>Modal: Ingresa código OTP
    Modal->>Auth: confirmationResult.confirm(code)
    Auth-->>Modal: Sesión verificada (token.phone_number != null)
  end
  Modal->>FS: runTransaction -> set votes/{categoryId}_{uid}
  Note over FS: Rules verifican phone_number, uid == voteId suffix,<br/>!exists(voteId), category.isOpen == true,<br/>category.isRevealed == false y nominee pertenece a categoryId
  FS-->>Modal: Transacción confirmada (inmutable)
  FS-->>Voter: onSnapshot actualiza insignia palm-500 en el Árbol
```

---

## Estructura de Directorios (Feature-Based Architecture)

```text
mexicoFestivoAwards2026/
├── .env.example
├── .prettierrc
├── eslint.config.js
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── storage.rules
├── tailwind.config.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── vite-env.d.ts
    ├── types/
    │   └── awards.types.ts
    ├── lib/
    │   ├── utils.ts
    │   ├── confetti.ts
    │   ├── queryClient.ts
    │   └── firebase/
    │       ├── config.ts
    │       ├── converters.ts
    │       └── index.ts
    ├── stores/
    │   ├── useAuthStore.ts
    │   └── useUiStore.ts
    ├── components/
    │   ├── layout/ (AmbientBokeh, Header, Footer)
    │   └── ui/ (Button, Badge, Input, Modal, Spinner, ToastContainer)
    ├── features/
    │   ├── auth/ (schemas, services, hooks, PhoneAuthFlow, AuthModal, ProtectedRoute)
    │   ├── tree/ (treePositions, ChristmasTree, TreeOrnament, TreeStar, HonorRoll*)
    │   ├── voting/ (schemas, services, useRealtime*, useUserVotes, useCastVote, VotingModal)
    │   └── admin/ (schemas, imageCompression, storage/admin services, hooks, CRUD & LiveAnalytics)
    └── pages/
        ├── HomePage.tsx
        ├── AdminPage.tsx
        └── AdminLoginPage.tsx
```

---

## Modelo de Datos (Cloud Firestore)

Todos los documentos se leen y escriben a través de `FirestoreDataConverter<T>` (`src/lib/firebase/converters.ts`):

| Colección | ID de Documento | Acceso | Propósito |
| :--- | :--- | :--- | :--- |
| `categories` | Auto-ID | Lectura pública / Escritura Admin | Hasta **10 categorías** con `position` (`1..10`), `isOpen`, `isRevealed`, `winnerId`, `winnerPercentage`, `revealedAt`. |
| `nominees` | Auto-ID | Lectura pública / Escritura Admin | Nominados vinculados a `categoryId` con `name`, `subtitle`, `photoUrl` y `storagePath`. |
| `votes` | `${categoryId}_${voterUid}` | Lectura Admin o dueño del voto / Creación única con SMS verificado | Registro inmutable e idempotente (`update`/`delete` bloqueados por reglas). |
| `admins` | `${uid}` | `get` propio / Escritura bloqueada | Alternativa complementaria a Custom Claims (`admin: true`) para autorizar administradores. |

---

## Identidad Visual y Design Tokens ("Navidad en la Playa")

Configurados en `tailwind.config.ts` con tipografía **Playfair Display** (títulos de gala) + **Plus Jakarta Sans** (interfaz):

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `sand-50` | `#FAF6F0` | Fondo cálido base |
| `sand-100` | `#F3E9D8` | Superficies secundarias y degradados bokeh |
| `sand-200` | `#E5D3B3` | Bordes sutiles y divisores |
| `gold-300` | `#F3E5AB` | Destellos, halos y estados hover |
| `gold-500` | `#D4AF37` | Acento metálico principal, esferas y estrella |
| `gold-600` | `#B89225` | Botones primarios y estados activos |
| `espresso-900` | `#3E2C1C` | Tipografía principal de alto contraste |
| `taupe-600` | `#7A634E` | Tipografía secundaria |
| `palm-500` | `#6B7F6A` | Badges de confirmación de voto y estado en vivo |

---

## Decisiones Técnicas Clave

1. **TanStack Query + Firestore `onSnapshot`:** Las suscripciones en tiempo real hidratan el caché de React Query (`setQueryData`) con `staleTime: Infinity`, combinando reactividad inmediata en vivo con selectores y mutaciones declarativas.
2. **Privacidad antes de la revelación:** La colección `votes` nunca es listable públicamente. Cuando el administrador ejecuta **Liberar Ganador** (confirmación de doble paso con desempate manual si existe empate técnico), el resultado agregado (`winnerId`, `winnerPercentage`, `winnerVoteCount`, `totalVotes`) se escribe atómicamente sobre `categories/{id}`, disparando confeti dorado en todos los clientes conectados.
3. **Compresión Client-Side en Storage:** Antes de subir fotografías de nominados, `compressNomineeImage` redimensiona y comprime a WebP/JPEG mediante `HTMLCanvasElement`, validado además con Zod y `storage.rules` (`<= 2MB`, `image/jpeg|png|webp`).
4. **Tipado Estricto sin `any`:** Configurado en `tsconfig.app.json` (`strict: true`, `noUncheckedIndexedAccess: true`) y verificado por ESLint (`strictTypeChecked` + `@typescript-eslint/no-explicit-any: "error"`).

---

## Configuración Local y Despliegue

### 1. Variables de Entorno
```bash
cp .env.example .env
```
Completa los valores de tu proyecto Firebase en `.env`.

### 2. Instalación y Desarrollo
```bash
npm install
npm run dev
```

### 3. Verificación de Calidad
```bash
npm run typecheck
npm run lint
npm run build
```

### 4. Configuración de Administrador en Firebase
1. Habilita **Phone Auth** y **Email/Password** en *Firebase Console → Authentication*.
2. Crea tu usuario administrador en Authentication (Email/Password) y copia su `UID`.
3. Crea el documento `admins/{UID}` en Cloud Firestore (ej. `{ "role": "admin" }`), o asigna el Custom Claim `{ "admin": true }` con Firebase Admin SDK.

### 5. Despliegue a Firebase Hosting, Firestore Rules y Storage Rules

#### Opción A — Despliegue Manual (CLI Local con `.env` protegido)
```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes,storage
```

#### Opción B — Despliegue Automático con GitHub Actions (`.github/workflows/deploy.yml`)
El repositorio público **nunca** incluye el archivo `.env` (ignorado en `.gitignore`). Configura estos secretos en **GitHub → Settings → Secrets and variables → Actions**:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
- `FIREBASE_SERVICE_ACCOUNT` (JSON generado con `firebase init hosting:github`)

### 6. Endurecimiento de Seguridad en Producción (Repositorio Público)
- **API Key Restrictions (Google Cloud Console):** Restringe la *Browser API Key* por **HTTP Referrer** exclusivamente a tus dominios autorizados (`https://mexicofestivoawards2026.web.app/*`, `https://mexicofestivoawards2026.firebaseapp.com/*`) y limita las APIs permitidas a Firebase Auth, Firestore, Storage y Analytics.
- **Security Rules:** Toda la autorización reside en `firestore.rules` y `storage.rules` (nunca en el cliente).
- **App Check (Recomendado):** Activa *Firebase App Check* con reCAPTCHA v3 en producción para proteger cuotas de Auth/Firestore contra abuso automatizado.
