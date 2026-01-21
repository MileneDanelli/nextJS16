import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "../../auth/authOptions";

function parseId(id: string) {
  const parsed = Number(id);
  return Number.isFinite(parsed) ? parsed : null;
}

// Add CORS headers
function addCorsHeaders(response: NextResponse) {
  response.headers.set("Access-Control-Allow-Origin", process.env.NEXTAUTH_URL || "http://localhost:3000");
  response.headers.set("Access-Control-Allow-Methods", "GET, PATCH, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 200 }));
}

export async function PATCH(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return addCorsHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
  }

  try {
    const taskId = parseId(id);
    if (!taskId) {
      return addCorsHeaders(NextResponse.json({ error: "Invalid id" }, { status: 400 }));
    }

    const userId = parseInt(session.user.id);
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task || task.userId !== userId) {
      return addCorsHeaders(NextResponse.json({ error: "Not found" }, { status: 404 }));
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: { done: !task.done },
      select: { id: true, title: true, done: true, userId: true },
    });

    return addCorsHeaders(NextResponse.json({ task: updated }));
  } catch (error) {
    console.error("Task update error:", error);
    return addCorsHeaders(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return addCorsHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
  }

  try {
    const taskId = parseId(id);
    if (!taskId) {
      return addCorsHeaders(NextResponse.json({ error: "Invalid id" }, { status: 400 }));
    }

    const userId = parseInt(session.user.id);
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task || task.userId !== userId) {
      return addCorsHeaders(NextResponse.json({ error: "Not found" }, { status: 404 }));
    }

    await prisma.task.delete({ where: { id: taskId } });
    return addCorsHeaders(NextResponse.json({ ok: true }));
  } catch (error) {
    console.error("Task delete error:", error);
    return addCorsHeaders(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
