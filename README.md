# MexicoFestivo Awards 2026

Aplicación web interactiva en tiempo real para la gala navideña **"Navidad en la Playa"**, construida con **React 19, Vite, TypeScript (Strict Mode, cero `any`), TanStack Query, Zustand, Framer Motion, Tailwind CSS y Firebase (Firestore, Storage, Analytics y Hosting)**.

---

## Arquitectura del Sistema

```mermaid
flowchart TD
  subgraph Client["Frontend SPA (React 19 + TypeScript Strict)"]
    UI["Pages & Feature UI (Tree 23 Esferas, Voting, Admin)"]
    Hooks["Custom Hooks (useRealtimeCategories, useRealtimeWinners, useUserVotes)"]
    Query["TanStack Query Cache"]
    Zustand["Zustand UI & Auth Stores"]
    Zod["React Hook Form + Zod Schemas"]
    Converters["FirestoreDataConverter<T>"]
  end

  subgraph Firebase["Firebase Cloud Platform"]
    FS["Cloud Firestore (categories, nominees, votes)"]
    Storage["Firebase Storage (categories/* & nominees/*)"]
    Hosting["Firebase Hosting (CDN + SPA Rewrites)"]
  end

  UI --> Hooks
  UI --> Zustand
  UI --> Zod
  Hooks --> Query
  Hooks --> Converters
  Converters <-->|"onSnapshot (Realtime) & Transactions"| FS
  UI -->|"Client-side Canvas Compression"| Storage
  Hosting --> Client
```

### Flujo de Votación Abierta e Idempotencia

Cualquier persona con acceso al enlace puede votar al instante **sin iniciar sesión**, seleccionando un nominado (texto + foto opcional) o escribiendo una propuesta libre. Cada voto usa un ID determinista `${categoryId}_${voterId}` validado en transacción y en `firestore.rules`:

```mermaid
sequenceDiagram
  actor Voter as Invitado (con enlace)
  participant Modal as VotingModal
  participant FS as Cloud Firestore + Rules

  Voter->>Modal: Toca una de las 23 esferas del Árbol
  Voter->>Modal: Elige nominado (foto/texto) o escribe propuesta -> "Emitir voto"
  Modal->>FS: runTransaction -> set votes/{categoryId}_{voterId}
  Note over FS: Rules verifican voterId, voteId == categoryId_voterId,<br/>!exists(voteId), category.isOpen == true, isRevealed == false
  FS-->>Modal: Voto inmutable confirmado
  FS-->>Voter: onSnapshot activa insignia palm-500 en el Árbol
```

---

## Las 23 Categorías Oficiales (Árbol Piramidal 1-2-3-4-6-7)

Se cargan automáticamente de forma idempotente al iniciar (y pueden editarse o restaurarse desde `/admin`, cada una con opción de **texto y foto opcional**):

1. Bailarina del año · 2. Bailarín del año · 3. Mejor presencia escénica · 4. Mejor ejecución de pasos · 5. El corazón nuevo del ballet · 6. El más entusiasta · 7. La más impuntual · 8. La más puntual · 9. La caída del año · 10. La mamá del año · 11. El que más faltó a clases · 12. Influencer del año · 13. El más coqueto · 14. El más escandaloso · 15. Mejor maquillaje · 16. El más organizado · 17. El más olvidadizo · 18. El más querido · 19. El más callado · 20. El más sociable · 21. El más dramático · 22. El más alegre · 23. La mejor boda.

---

## Seguridad de Credenciales (Repositorio Público)

- `.env` está protegido en `.gitignore` y **nunca** se versiona en Git.
- El acceso al panel `/admin` valida el usuario y el **hash SHA-256** de la contraseña (`VITE_ADMIN_USERNAME` y `VITE_ADMIN_PASSWORD_HASH`) desde variables de entorno, sin contraseñas en texto plano en el código fuente.
- Para CI/CD con GitHub Actions (`.github/workflows/deploy.yml`), configura las variables `VITE_FIREBASE_*`, `VITE_ADMIN_USERNAME`, `VITE_ADMIN_PASSWORD_HASH` y `FIREBASE_SERVICE_ACCOUNT` en **GitHub → Settings → Secrets and variables → Actions**.

---

## Desarrollo Local y Despliegue

```bash
cp .env.example .env
npm install
npm run dev
```

Verificación y despliegue manual a producción:

```bash
npm run typecheck
npm run lint
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes
```
