import { useGetClan, useGetClanStats, useListPlayers } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Crosshair, Trophy, Users, ShieldAlert, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: clan, isLoading: isLoadingClan } = useGetClan();
  const { data: stats, isLoading: isLoadingStats } = useGetClanStats();
  const { data: players, isLoading: isLoadingPlayers } = useListPlayers();

  if (isLoadingClan || isLoadingStats || isLoadingPlayers) {
    return (
      <div className="space-y-8 animate-pulse">
        <Skeleton className="h-64 w-full rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
        </div>
      </div>
    );
  }

  const topPlayers = players ? [...players].sort((a, b) => (b.kd || 0) - (a.kd || 0)).slice(0, 3) : [];

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-xl border border-border bg-card">
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent z-10" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay" />
        
        <div className="relative z-20 p-8 md:p-16 flex flex-col items-start gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 text-xs font-bold uppercase tracking-widest mb-2">
            <ShieldAlert className="w-4 h-4" />
            جاهزون للاشتباك
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white font-display tracking-tight">
            {clan?.name || "الفرقة المظلمة"}
            <span className="text-primary block mt-2 text-3xl md:text-5xl">[{clan?.tag || "DRK"}]</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-xl mt-4 border-r-2 border-primary pr-4">
            {clan?.motto || "النصر أو لا شيء. لا مجال للتراجع في ساحة المعركة."}
          </p>
          <div className="mt-8 flex gap-4">
            <Link href="/players">
              <Button size="lg" className="font-bold text-lg px-8 h-14 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(255,122,0,0.4)]">
                عرض المقاتلين
              </Button>
            </Link>
            <Link href="/clan">
              <Button variant="outline" size="lg" className="font-bold text-lg px-8 h-14 border-primary text-primary hover:bg-primary/10">
                معلومات القبيلة
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <Crosshair className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold font-display">إحصائيات القبيلة</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} label="إجمالي المقاتلين" value={stats?.totalPlayers || 0} />
          <StatCard icon={Crosshair} label="إجمالي القتلى" value={stats?.totalKills || 0} />
          <StatCard icon={Trophy} label="إجمالي الانتصارات" value={stats?.totalWins || 0} />
          <StatCard icon={ShieldAlert} label="متوسط K/D" value={stats?.avgKd?.toFixed(2) || "0.00"} />
        </div>
      </section>

      {topPlayers.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold font-display">أفضل المقاتلين</h2>
            </div>
            <Link href="/players" className="text-primary hover:underline text-sm font-bold flex items-center gap-1">
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topPlayers.map(player => (
              <Card key={player.id} className="bg-card border-border overflow-hidden group">
                <div className="p-6 relative">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-bl-full -z-10 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center gap-4 mb-4">
                    <img 
                      src={player.avatarUrl || `/assets/avatar-${(player.id % 4) + 1}.png`} 
                      alt={player.username}
                      className="w-16 h-16 rounded-lg object-cover border border-primary/20"
                    />
                    <div>
                      <h3 className="font-bold text-lg font-display">{player.username}</h3>
                      <p className="text-sm text-primary font-bold">{getArabicRole(player.role)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6 p-4 bg-background/50 rounded-lg">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">K/D</p>
                      <p className="text-lg font-bold font-mono">{player.kd?.toFixed(2) || "0.00"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">الانتصارات</p>
                      <p className="text-lg font-bold font-mono">{player.wins || 0}</p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any, label: string, value: string | number }) {
  return (
    <Card className="bg-card border-border p-6 flex items-center gap-4 relative overflow-hidden group">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary transform scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-bold">{label}</p>
        <p className="text-3xl font-black font-mono mt-1">{value}</p>
      </div>
    </Card>
  );
}

function getArabicRole(role: string) {
  const roles: Record<string, string> = {
    "IGL": "قائد الفريق",
    "Fragger": "مقاتل",
    "Support": "دعم",
    "Sniper": "قناص",
    "Scout": "طليعة",
    "Entry": "اقتحام"
  };
  return roles[role] || role;
}