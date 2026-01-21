"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function login(formData: FormData) {
  const email = String(formData.get("email"));

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: { email, password: "123" },
    });
  }

  (await cookies()).set("userId", String(user.id));
  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete("userId");
  redirect("/");
}

export async function createTask(formData: FormData) {
  const title = String(formData.get("title"));
  const userId = Number((await cookies()).get("userId")?.value);

  await prisma.task.create({ data: { title, userId } });
  revalidatePath("/dashboard");
}

export async function toggleTask(id: number) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return;
  await prisma.task.update({ where: { id }, data: { done: !task.done } });
  revalidatePath("/dashboard");
}

export async function deleteTask(id: number) {
  await prisma.task.delete({ where: { id } });
  revalidatePath("/dashboard");
}
