import { auth } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-bold">Gestion des étudiants</h1>
      <p className="max-w-xl text-sm text-zinc-600">
        Application full-stack Next.js avec authentification NextAuth et backend API pour gérer les étudiants.
      </p>
      <Link
        href="/login"
        className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Accéder à l&apos;espace sécurisé
      </Link>
    </main>
  );
}
