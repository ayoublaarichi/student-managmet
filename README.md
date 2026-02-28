# Student Management App (Next.js + NextAuth + Prisma)

Application full-stack de gestion des étudiants :

- Frontend : Next.js App Router
- Backend : API Routes + Server Actions Next.js
- Authentification : NextAuth (Credentials)
- Base de données : PostgreSQL avec Prisma

## 1) Installation

```bash
npm install
```

Copiez `.env.example` vers `.env` puis adaptez les valeurs (surtout `DATABASE_URL` et `NEXTAUTH_SECRET`).

## 2) Préparer la base

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run db:seed-admin
```

## 3) Lancer le projet

```bash
npm run dev
```

Puis ouvrez http://localhost:3000.

## Identifiants par défaut

Les identifiants admin viennent de `.env` :

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Routes principales

- `/login` : page de connexion
- `/dashboard` : espace sécurisé de gestion des étudiants
- `/api/students` : API sécurisée (GET, POST)
- `/api/students/[id]` : API sécurisée (DELETE)

## Déploiement Vercel

Pour Vercel, utilisez une base PostgreSQL managée (Neon, Supabase, Railway, etc.) et configurez les variables d’environnement :

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
