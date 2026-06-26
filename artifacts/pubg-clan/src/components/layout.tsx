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
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-l border-border bg-card md:h-screen sticky top-0 z-40">
        <div className="p-6 md:p-8 flex items-center md:items-start gap-4 flex-row md:flex-col">
          <div className="flex-1">
            <h1 className="text-2xl font-black text-primary tracking-wider uppercase font-display">غرفة العمليات</h1>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">القيادة المركزية</p>
          </div>
        </div>
        <nav className="px-4 pb-4 md:p-6 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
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
                    ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(255,122,0,0.3)]"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8 lg:p-12 pb-24 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}