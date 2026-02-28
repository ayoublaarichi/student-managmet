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
    <main className="mx-auto min-h-screen max-w-5xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestion des étudiants</h1>
          <p className="text-sm text-zinc-600">Connecté en tant que {session.user.email}</p>
        </div>
        <LogoutButton />
      </header>

      <section className="mb-8 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Ajouter un étudiant</h2>
        <form action={createStudent} className="grid gap-3 md:grid-cols-2">
          <input
            name="firstName"
            required
            placeholder="Prénom"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            name="lastName"
            required
            placeholder="Nom"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            name="program"
            required
            placeholder="Filière"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            name="year"
            type="number"
            min={1}
            max={8}
            required
            placeholder="Année"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
          <button className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 md:col-span-2">
            Enregistrer
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Liste des étudiants</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left">
                <th className="px-2 py-2">Nom</th>
                <th className="px-2 py-2">Email</th>
                <th className="px-2 py-2">Filière</th>
                <th className="px-2 py-2">Année</th>
                <th className="px-2 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-zinc-100">
                  <td className="px-2 py-2">{student.firstName} {student.lastName}</td>
                  <td className="px-2 py-2">{student.email}</td>
                  <td className="px-2 py-2">{student.program}</td>
                  <td className="px-2 py-2">{student.year}</td>
                  <td className="px-2 py-2">
                    <form action={deleteStudent}>
                      <input type="hidden" name="id" value={student.id} />
                      <button className="rounded-md border border-zinc-300 px-2 py-1 hover:bg-zinc-50">
                        Supprimer
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
