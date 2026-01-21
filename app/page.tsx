"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      callbackUrl: "/dashboard",
      redirect: false,
    });

    if (!result || result.error) {
      setError("Invalid email or password");
      return;
    }

    if (result.url) {
      window.location.href = result.url;
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card p-8 hover:shadow-brand/10 transition-shadow duration-300">
          <div className="mb-8">
            <h1 className="heading-secondary mb-2">Welcome</h1>
            <p className="text-brand text-sm">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                name="email"
                placeholder="Enter your email"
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
                placeholder="Enter your password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full input-field focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              className="w-full btn-primary hover:brightness-110 transition duration-300 transform hover:scale-105 active:scale-95 hover:shadow-brand/50"
            >
              Sign In
            </button>

            {error ? <p className="text-red-400 text-sm text-center">{error}</p> : null}
          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Don&apos;t have an account? <a href="/register" className="text-brand underline">Register</a>
          </p>
        </div>
      </div>
    </main>
  );
}
