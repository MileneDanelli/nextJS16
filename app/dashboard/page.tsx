import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { createTask, logout, toggleTask, deleteTask } from "../actions";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/");

  const tasks = await prisma.task.findMany({
    where: { userId: user.id },
    orderBy: { id: "desc" },
  });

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
          <form action={logout}>
            <button className="btn-secondary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95">
              Sign Out
            </button>
          </form>
        </div>

        <form action={createTask} className="mb-8">
          <div className="flex gap-3">
            <input 
              name="title" 
              placeholder="Add a new task..." 
              className="flex-1 input-field focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
            />
            <button className="btn-primary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95">
              Add
            </button>
          </div>
        </form>

        <div className="glass-card overflow-hidden hover:shadow-brand/20 transition-shadow duration-300 flex-1">
          {tasks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-muted text-lg">No tasks yet. Create one to get started! 🚀</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {tasks.map(task => (
                <li key={task.id} className="p-5 hover:bg-white/5 transition duration-200 flex items-center justify-between group">
                  <form action={toggleTask.bind(null, task.id)} className="flex-1">
                    <button type="submit" className="text-left w-full py-2 px-3 rounded-lg hover:bg-white/10 transition duration-200 flex items-center gap-4">
                      <span className="text-2xl group-hover:scale-110 transition duration-200">{task.done ? "✅" : "⬜"}</span>
                      <span className={task.done ? "line-through text-gray-500" : "text-white font-medium"}>
                        {task.title}
                      </span>
                    </button>
                  </form>

                  <form action={deleteTask.bind(null, task.id)}>
                    <button type="submit" className="delete-button hover:opacity-100 hover:scale-110">
                      ❌
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
