"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      router.push("/");
    } else {
      const data = await res.json();
      setError(data.error || "Registration error");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black p-4">
      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card p-8 hover:shadow-brand/10 transition-shadow duration-300">
          <div className="mb-8">
            <h1 className="heading-secondary mb-2">Create Account</h1>
            <p className="text-brand text-sm">Register to access the dashboard</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                name="email"
                placeholder="Your email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full input-field focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>
            <div>
              <input
                name="password"
                placeholder="Your password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full input-field focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                autoComplete="new-password"
              />
            </div>
            <button
              type="submit"
              className="w-full btn-primary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95 hover:shadow-brand/50"
            >
              Register
            </button>
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          </form>
          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account? <Link href="/" className="text-brand underline">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
