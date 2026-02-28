import { LogoutButton } from "@/components/logout-button";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Student } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createStudentSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  program: z.string().min(2),
  year: z.coerce.number().int().min(1).max(8),
});

async function createStudent(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const parsed = createStudentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    program: formData.get("program"),
    year: formData.get("year"),
  });

  if (!parsed.success) {
    return;
  }

  await prisma.student.create({
    data: parsed.data,
  });

  revalidatePath("/dashboard");
}

async function deleteStudent(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const id = String(formData.get("id") ?? "");

  if (!id) {
    return;
  }

  await prisma.student.delete({
    where: { id },
  });

  revalidatePath("/dashboard");
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const students: Student[] = await prisma.student.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#f8fafc]">
      {/* Top bar */}
      <nav className="gradient-bg sticky top-0 z-10 shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-lg font-bold text-white">
              S
            </div>
            <span className="text-lg font-bold text-white">Student Manager</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-white/80 sm:inline">
              {session.user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="card-hover glass rounded-2xl p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total étudiants</p>
            <p className="mt-1 text-3xl font-extrabold gradient-text">{students.length}</p>
          </div>
          <div className="card-hover glass rounded-2xl p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Filières</p>
            <p className="mt-1 text-3xl font-extrabold gradient-text">
              {new Set(students.map((s) => s.program)).size}
            </p>
          </div>
          <div className="card-hover glass rounded-2xl p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Année moyenne</p>
            <p className="mt-1 text-3xl font-extrabold gradient-text">
              {students.length > 0
                ? (students.reduce((a, s) => a + s.year, 0) / students.length).toFixed(1)
                : "—"}
            </p>
          </div>
        </div>

        {/* Add student form */}
        <section className="card-hover mb-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Ajouter un étudiant</h2>
          </div>
          <form action={createStudent} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              name="firstName"
              required
              placeholder="Prénom"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition"
            />
            <input
              name="lastName"
              required
              placeholder="Nom"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition"
            />
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition"
            />
            <input
              name="program"
              required
              placeholder="Filière"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition"
            />
            <input
              name="year"
              type="number"
              min={1}
              max={8}
              required
              placeholder="Année"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition"
            />
            <button className="btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold shadow-md">
              Enregistrer
            </button>
          </form>
        </section>

        {/* Students table */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Liste des étudiants</h2>
            <span className="ml-auto rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-600">
              {students.length} résultat{students.length !== 1 ? "s" : ""}
            </span>
          </div>

          {students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 text-4xl">📭</div>
              <p className="text-sm text-slate-500">Aucun étudiant enregistré pour le moment.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Étudiant</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Filière</th>
                    <th className="px-4 py-3 text-center">Année</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student) => (
                    <tr key={student.id} className="transition hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{student.firstName} {student.lastName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{student.email}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                          {student.program}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                          {student.year}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={deleteStudent}>
                          <input type="hidden" name="id" value={student.id} />
                          <button className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Supprimer
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
