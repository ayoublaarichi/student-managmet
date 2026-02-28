import { auth } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative flex min-h-screen flex-col">
      {/* Hero */}
      <div className="gradient-bg flex flex-1 flex-col items-center justify-center px-6 py-24 text-center text-white">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-green-400 animate-pulse" />
          Application en ligne
        </div>
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight sm:text-6xl">
          Gestion des étudiants
        </h1>
        <p className="mb-8 max-w-2xl text-lg text-white/80">
          Plateforme full-stack Next.js pour gérer vos étudiants en toute sécurité.
          Authentification, CRUD complet et déploiement cloud.
        </p>
        <Link
          href="/login"
          className="rounded-xl bg-white px-8 py-3 text-sm font-semibold text-indigo-600 shadow-lg transition hover:shadow-xl hover:-translate-y-0.5"
        >
          Accéder à l&apos;espace sécurisé &rarr;
        </Link>
      </div>

      {/* Features */}
      <div className="mx-auto -mt-16 grid w-full max-w-5xl gap-6 px-6 pb-20 sm:grid-cols-3">
        {[
          { icon: "\uD83D\uDD12", title: "Authentification", desc: "NextAuth avec sessions JWT sécurisées et pages protégées." },
          { icon: "\uD83D\uDCCA", title: "CRUD Complet", desc: "Créer, lire, modifier et supprimer des étudiants via API REST." },
          { icon: "\u2601\uFE0F", title: "Cloud Ready", desc: "Déployé sur Vercel avec base PostgreSQL Neon managée." },
        ].map((f) => (
          <div key={f.title} className="card-hover glass rounded-2xl p-6 shadow-lg">
            <div className="mb-3 text-3xl">{f.icon}</div>
            <h3 className="mb-1 text-lg font-semibold text-slate-900">{f.title}</h3>
            <p className="text-sm text-slate-600">{f.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
