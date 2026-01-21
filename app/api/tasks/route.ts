import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/authOptions";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { sanitizeTaskTitle } from "@/lib/validation";

// Add CORS headers
function addCorsHeaders(response: NextResponse) {
  response.headers.set("Access-Control-Allow-Origin", process.env.NEXTAUTH_URL || "http://localhost:3000");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 200 }));
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return addCorsHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
  }

  try {
    const tasks = await prisma.task.findMany({
      where: { userId: parseInt(session.user.id) },
      orderBy: { id: "desc" },
      select: { id: true, title: true, done: true, userId: true },
    });

    return addCorsHeaders(NextResponse.json({ tasks }));
  } catch (error) {
    console.error("Tasks fetch error:", error);
    return addCorsHeaders(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return addCorsHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
  }

  try {
    const body = (await req.json().catch(() => null)) as null | { title?: string };
    const title = typeof body?.title === "string" ? body.title : "";

    // Sanitize and validate title
    const validation = sanitizeTaskTitle(title);
    if (!validation.valid) {
      return addCorsHeaders(NextResponse.json({ error: validation.error }, { status: 400 }));
    }

    const userId = parseInt(session.user.id);
    const task = await prisma.task.create({
      data: { title: validation.title, userId },
      select: { id: true, title: true, done: true, userId: true },
    });

    return addCorsHeaders(NextResponse.json({ task }, { status: 201 }));
  } catch (error) {
    console.error("Task creation error:", error);
    return addCorsHeaders(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
