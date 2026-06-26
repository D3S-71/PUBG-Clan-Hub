import { Link, useLocation } from "wouter";
import { Crosshair, Map, Shield, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "الرئيسية", icon: Crosshair },
    { href: "/players", label: "المقاتلون", icon: Users },
    { href: "/maps", label: "الخرائط", icon: Map },
    { href: "/clan", label: "القبيلة", icon: Shield },
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background w-full">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-l border-border bg-[hsl(0,0%,4%)] md:h-screen sticky top-0 z-40"
        style={{ boxShadow: "inset -1px 0 0 hsl(74 100% 50% / 0.12)" }}>
        {/* Logo */}
        <div className="p-5 md:p-6 flex items-center gap-4 flex-row md:flex-col md:items-center border-b border-border">
          <img
            src="/logo.jpg"
            alt="seventy one E-Sports"
            className="w-16 h-16 md:w-24 md:h-24 object-contain rounded-lg"
            style={{ filter: "drop-shadow(0 0 12px hsl(74 100% 50% / 0.5))" }}
          />
          <div className="flex-1 md:text-center">
            <h1
              className="text-lg md:text-xl font-black tracking-wider uppercase font-display leading-tight"
              style={{ color: "hsl(74 100% 50%)", textShadow: "0 0 12px hsl(74 100% 50% / 0.6)" }}
            >
              seventy one
            </h1>
            <p className="text-xs font-bold text-white/70 uppercase tracking-widest">E-Sports • 71</p>
          </div>
        </div>

        <nav className="px-3 py-4 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-md transition-all font-bold text-sm md:text-base whitespace-nowrap",
                  isActive
                    ? "text-black font-black"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
                style={isActive ? {
                  backgroundColor: "hsl(74 100% 50%)",
                  boxShadow: "0 0 18px hsl(74 100% 50% / 0.45)"
                } : {}}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom badge */}
        <div className="hidden md:flex absolute bottom-6 left-0 right-0 justify-center">
          <div
            className="text-xs font-mono font-bold px-3 py-1 rounded border"
            style={{
              color: "hsl(74 100% 50%)",
              borderColor: "hsl(74 100% 50% / 0.3)",
              backgroundColor: "hsl(74 100% 50% / 0.07)"
            }}
          >
            CLAN • 71
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 lg:p-12 pb-24 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
