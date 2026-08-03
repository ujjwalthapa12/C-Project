import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Zap, BarChart3, Receipt, Store } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ABC Mart — Modern Billing & POS System" },
      {
        name: "description",
        content:
          "A fast, modern billing and point-of-sale application for retail stores. Track sales, manage products, print invoices.",
      },
      { property: "og:title", content: "ABC Mart — Modern Billing & POS System" },
      {
        property: "og:description",
        content:
          "A fast, modern billing and point-of-sale application for retail stores. Track sales, manage products, print invoices.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur bg-background/80 border-b border-border">
        <div className="container-page h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Store size={18} />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-foreground">ABC Mart</div>
              <div className="text-[11px] text-muted-foreground">Billing System</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="hover:text-primary transition">
              Features
            </a>
            <a href="#how" className="hover:text-primary transition">
              How it works
            </a>
            <a href="#pricing" className="hover:text-primary transition">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn btn-ghost hidden sm:inline-flex">
              Login
            </Link>
            <Link to="/app/dashboard" className="btn btn-primary">
              Get Started <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-page py-20 md:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-in">
            <span className="badge">✦ New — v1.0 released</span>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold text-foreground leading-[1.05]">
              Billing that feels
              <br />
              <span className="text-primary">effortless.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              A modern point-of-sale for retail stores. Create bills in seconds, print professional
              invoices, and track your sales — all from one clean dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/dashboard" className="btn btn-primary">
                Open Dashboard <ArrowRight size={16} />
              </Link>
              <Link to="/app/new-bill" className="btn btn-outline">
                <Receipt size={16} /> Create a Bill
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                ["10+", "Products"],
                ["13%", "Auto VAT"],
                ["100%", "Offline"],
              ].map(([n, l]) => (
                <div key={l}>
                  <div className="text-2xl font-bold text-primary">{n}</div>
                  <div className="text-xs text-muted-foreground">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero mock */}
          <div className="relative animate-in">
            <div className="absolute -inset-6 hero-gradient opacity-20 blur-3xl rounded-full" />
            <div className="relative card !p-3 shadow-[var(--shadow-elevated)]">
              <div className="flex items-center gap-1.5 px-3 py-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                <span className="ml-3 text-xs text-muted-foreground">abcmart.app / dashboard</span>
              </div>
              <div className="rounded-lg overflow-hidden border border-border">
                <div className="hero-gradient p-6 text-white">
                  <div className="text-xs opacity-80">Today's Sales</div>
                  <div className="text-3xl font-bold mt-1">Rs. 12,480.60</div>
                  <div className="text-xs opacity-80 mt-2">▲ 24% vs yesterday</div>
                </div>
                <div className="p-4 grid grid-cols-3 gap-3">
                  {[
                    ["Bills", "34"],
                    ["Items", "128"],
                    ["Avg", "Rs. 367"],
                  ].map(([l, v]) => (
                    <div key={l} className="rounded-md bg-muted p-3">
                      <div className="text-xs text-muted-foreground">{l}</div>
                      <div className="font-semibold mt-1">{v}</div>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Recent
                  </div>
                  {[
                    ["INV-1032", "Ram Sharma", "700.60"],
                    ["INV-1031", "Sita Karki", "590.00"],
                    ["INV-1030", "Hari Thapa", "365.00"],
                  ].map(([id, n, t]) => (
                    <div
                      key={id}
                      className="flex items-center justify-between py-2 border-t border-border text-sm"
                    >
                      <span className="mono text-muted-foreground">{id}</span>
                      <span>{n}</span>
                      <span className="font-semibold">Rs. {t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/40 border-y border-border">
        <div className="container-page">
          <div className="text-center max-w-2xl mx-auto">
            <span className="badge">Features</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">Everything a small shop needs</h2>
            <p className="mt-3 text-muted-foreground">
              Fast enough for the counter, powerful enough to run the whole store.
            </p>
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {[
              {
                icon: Zap,
                t: "Lightning fast billing",
                d: "Add items, apply VAT and print in under 15 seconds.",
              },
              {
                icon: BarChart3,
                t: "Live dashboard",
                d: "Today's sales, top products and recent invoices at a glance.",
              },
              {
                icon: Receipt,
                t: "Professional invoices",
                d: "Printable and downloadable receipts with your store branding.",
              },
              {
                icon: ShieldCheck,
                t: "Works offline",
                d: "All data stored locally in your browser — no server required.",
              },
              {
                icon: Store,
                t: "Product & stock",
                d: "Manage catalog and automatically decrement stock on every sale.",
              },
              {
                icon: Receipt,
                t: "Customer history",
                d: "Automatic customer database with phone lookup.",
              },
            ].map((f) => (
              <div key={f.t} className="card card-hover">
                <div className="w-10 h-10 rounded-lg bg-primary-soft text-primary flex items-center justify-center">
                  <f.icon size={18} />
                </div>
                <h3 className="mt-4 font-semibold">{f.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" className="py-20">
        <div className="container-page grid md:grid-cols-3 gap-6">
          {[
            [
              "1",
              "Add your products",
              "Ten sample items come pre-loaded. Edit prices and stock any time.",
            ],
            [
              "2",
              "Create a bill",
              "Search products, set quantities, and let VAT calculate automatically.",
            ],
            [
              "3",
              "Print or download",
              "Generate a clean printable invoice with your store details.",
            ],
          ].map(([n, t, d]) => (
            <div key={n} className="card card-hover">
              <div className="w-10 h-10 rounded-full hero-gradient text-white flex items-center justify-center font-bold">
                {n}
              </div>
              <h3 className="mt-4 font-semibold text-lg">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="py-20">
        <div className="container-page">
          <div className="hero-gradient rounded-2xl p-10 md:p-16 text-white text-center relative overflow-hidden">
            <h2 className="text-3xl md:text-4xl font-bold">Start billing in a minute.</h2>
            <p className="mt-3 opacity-90 max-w-xl mx-auto">
              No signup, no credit card, no server setup. Free forever for small shops.
            </p>
            <div className="mt-8">
              <Link
                to="/app/dashboard"
                className="btn bg-white text-primary hover:opacity-95 !shadow-lg"
              >
                Launch the App <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10">
        <div className="container-page flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>© 2026 ABC Mart Billing System — All rights reserved.</div>
          <div className="flex gap-6">
            <a href="/src/main.c" download className="hover:text-primary">
              C source
            </a>
            <a href="#features" className="hover:text-primary">
              Features
            </a>
            <Link to="/app/dashboard" className="hover:text-primary">
              App
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
