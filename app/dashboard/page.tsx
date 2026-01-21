"use client";
import { signOut, useSession } from "next-auth/react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

type TasksResponse = { tasks: Task[] };

const fetcher = async (url: string): Promise<TasksResponse> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to load tasks");
  }
  return await res.json();
};

export default function Dashboard() {
  const { status } = useSession();
  const router = useRouter();
  const [newTitle, setNewTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/");
    }
  }, [status, router]);

  const { data, isLoading, mutate } = useSWR<TasksResponse>(
    status === "authenticated" ? "/api/tasks" : null,
    fetcher
  );

  const tasks = data?.tasks ?? [];

  if (status === "unauthenticated") {
    return (
      <div className="text-white flex justify-center items-center min-h-screen">
        Redirecting...
      </div>
    );
  }

  if (status === "loading" || isLoading) {
    return <div className="text-white flex justify-center items-center min-h-screen">Loading...</div>;
  }

  async function createTaskClient(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const title = newTitle.trim();
    if (!title) return;

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as null | { error?: string };
      setError(payload?.error ?? "Failed to create task");
      return;
    }

    setNewTitle("");
    await mutate();
  }

  async function toggleTaskClient(id: number) {
    setError(null);
    const res = await fetch(`/api/tasks/${id}`, { method: "PATCH" });
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as null | { error?: string };
      setError(payload?.error ?? "Failed to update task");
      return;
    }
    await mutate();
  }

  async function deleteTaskClient(id: number) {
    setError(null);
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as null | { error?: string };
      setError(payload?.error ?? "Failed to delete task");
      return;
    }
    await mutate();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-8 min-h-screen flex flex-col">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="heading-primary">Dashboard</h1>
            <p className="text-muted mt-1">Manage your tasks efficiently</p>
          </div>
          <button
            className="btn-secondary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95"
            onClick={() => signOut({ callbackUrl: "/" })}
            type="button"
          >
            Sign Out
          </button>
        </div>

        <form onSubmit={createTaskClient} className="mb-8">
          <div className="flex gap-3">
            <input 
              name="title" 
              placeholder="Add a new task..." 
              className="flex-1 input-field focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
            />
            <button type="submit" className="btn-primary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95">
              Add
            </button>
          </div>
        </form>

        {error ? (
          <p className="text-red-400 text-sm mb-4 text-center">{error}</p>
        ) : null}

        <div className="glass-card overflow-hidden hover:shadow-brand/20 transition-shadow duration-300 flex-1">
          {tasks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-muted text-lg">No tasks yet. Create one to get started! 🚀</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {tasks.map(task => (
                <li key={task.id} className="p-5 hover:bg-white/5 transition duration-200 flex items-center justify-between group">
                  <div className="flex-1">
                    <button
                      type="button"
                      onClick={() => toggleTaskClient(task.id)}
                      className="text-left w-full py-2 px-3 rounded-lg hover:bg-white/10 transition duration-200 flex items-center gap-4"
                    >
                      <span className="text-2xl group-hover:scale-110 transition duration-200">{task.done ? "✅" : "⬜"}</span>
                      <span className={task.done ? "line-through text-gray-500" : "text-white font-medium"}>
                        {task.title}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTaskClient(task.id)}
                    className="delete-button hover:opacity-100 hover:scale-110"
                  >
                      ❌
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
