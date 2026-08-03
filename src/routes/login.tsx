import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Store, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — ABC Mart" }] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@abcmart.app");
  const [pw, setPw] = useState("demo1234");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Demo login — no backend auth. Real deployments would call server here.
    navigate({ to: "/app/dashboard" });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex hero-gradient text-white p-12 items-end relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Store size={22} />
            </div>
            <div className="font-bold text-lg">ABC Mart</div>
          </div>
          <h2 className="text-4xl font-bold leading-tight">
            Run your shop from a single beautiful dashboard.
          </h2>
          <p className="mt-4 opacity-90 max-w-md">
            Real-time sales, professional invoices, and effortless billing — all in one place.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div>
            <Link to="/" className="text-xs text-muted-foreground hover:text-primary">
              ← Back to home
            </Link>
            <h1 className="text-2xl font-bold mt-3">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to continue to your dashboard.</p>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Email</span>
            <input
              className="input-field mt-1"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Password</span>
            <input
              className="input-field mt-1"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              required
            />
          </label>
          <button className="btn btn-primary w-full" type="submit">
            Sign In <ArrowRight size={16} />
          </button>
          <p className="text-xs text-muted-foreground text-center">
            Demo credentials are pre-filled. This is a client-side demo.
          </p>
        </form>
      </div>
    </div>
  );
}
