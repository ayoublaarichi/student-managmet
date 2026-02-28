import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateStudentSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  program: z.string().min(2).optional(),
  year: z.coerce.number().int().min(1).max(8).optional(),
});

// GET /api/students/[id] — lecture d'un étudiant
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const student = await prisma.student.findUnique({ where: { id } });

  if (!student) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json(student);
}

// PUT /api/students/[id] — mise à jour d'un étudiant
export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateStudentSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const student = await prisma.student.update({
    where: { id },
    data: parsed.data,
  });

  return Response.json(student);
}

// DELETE /api/students/[id] — suppression d'un étudiant
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  await prisma.student.delete({
    where: { id },
  });

  return Response.json({ ok: true });
}
