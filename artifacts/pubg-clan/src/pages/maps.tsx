import { useState } from "react";
import { useListMaps } from "@workspace/api-client-react";
import { Map as MapIcon, Users, Maximize, X, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { GameMap } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Maps() {
  const { data: maps, isLoading } = useListMaps();
  const [selected, setSelected] = useState<GameMap | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-black font-display flex items-center gap-3">
          <MapIcon className="w-8 h-8 text-primary" />
          ساحات المعارك
        </h1>
        <p className="text-muted-foreground mt-2">اضغط على أي خريطة لعرض تفاصيلها كاملة.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-[400px] rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {maps?.map(map => (
            <MapCard key={map.id} gameMap={map} onClick={() => setSelected(map)} />
          ))}
          {maps?.length === 0 && (
            <div className="col-span-full py-12 text-center bg-card border border-border rounded-xl">
              <MapIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا توجد خرائط</h3>
            </div>
          )}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-card border-border gap-0 max-h-[90vh] overflow-y-auto">
          {selected && <MapDetail gameMap={selected} onClose={() => setSelected(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MapCard({ gameMap, onClick }: { gameMap: GameMap; onClick: () => void }) {
  const imageUrl = gameMap.imageUrl || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop";

  return (
    <button
      onClick={onClick}
      className="group text-right w-full bg-card border border-border rounded-xl overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-300 hover:border-primary/60 hover:shadow-[0_0_20px_rgba(251,146,60,0.15)]"
    >
      <div className="aspect-[16/9] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
        <img
          src={imageUrl}
          alt={gameMap.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="bg-primary/90 text-black font-bold text-sm px-4 py-2 rounded-full">
            عرض التفاصيل
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 flex justify-between items-end">
          <div className="flex flex-col gap-2 items-start">
            <div className="flex items-center gap-1.5 text-sm text-gray-300 font-mono bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
              <Maximize className="w-3 h-3" />
              {gameMap.size}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-300 font-mono bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
              <Users className="w-3 h-3" />
              {gameMap.maxPlayers} لاعب
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-3xl font-black font-display text-white">{gameMap.name}</h3>
            <p className="text-primary font-bold">{getArabicTerrain(gameMap.terrain)}</p>
          </div>
        </div>
      </div>
      {gameMap.description && (
        <div className="p-5 text-right">
          <p className="text-muted-foreground leading-relaxed text-sm line-clamp-2">
            {gameMap.description}
          </p>
        </div>
      )}
    </button>
  );
}

function MapDetail({ gameMap, onClose }: { gameMap: GameMap; onClose: () => void }) {
  const imageUrl = gameMap.imageUrl || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop";

  return (
    <div className="flex flex-col">
      <div className="relative aspect-[16/7] overflow-hidden">
        <img
          src={imageUrl}
          alt={gameMap.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40" />
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-30 bg-black/60 hover:bg-black/90 text-white rounded-full p-2 transition-colors backdrop-blur-sm"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="absolute bottom-0 right-0 left-0 p-6 z-20 text-right">
          <h2 className="text-4xl md:text-5xl font-black font-display text-white leading-tight">
            {gameMap.name}
          </h2>
          <p className="text-primary font-bold text-lg mt-1">{getArabicTerrain(gameMap.terrain)}</p>
        </div>
      </div>

      <div className="p-6 space-y-5 text-right">
        <div className="grid grid-cols-3 gap-4">
          <StatBox icon={<Maximize className="w-5 h-5 text-primary" />} label="حجم الخريطة" value={gameMap.size} />
          <StatBox icon={<Users className="w-5 h-5 text-primary" />} label="أقصى لاعبين" value={`${gameMap.maxPlayers} لاعب`} />
          <StatBox
            icon={<Shield className="w-5 h-5 text-primary" />}
            label="الحالة"
            value={gameMap.isActive ? "نشطة" : "غير نشطة"}
            valueClass={gameMap.isActive ? "text-green-400" : "text-red-400"}
          />
        </div>

        {gameMap.description && (
          <div className="bg-background/60 rounded-xl p-4 border border-border">
            <h4 className="text-sm font-bold text-primary mb-2">نبذة عن الخريطة</h4>
            <p className="text-muted-foreground leading-relaxed">{gameMap.description}</p>
          </div>
        )}

        {gameMap.fullMapUrl && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-primary flex items-center gap-2 justify-end">
              <MapIcon className="w-4 h-4" />
              الخريطة الكاملة
            </h4>
            <div className="rounded-xl overflow-hidden border border-border/60 bg-background/40">
              <img
                src={gameMap.fullMapUrl}
                alt={`خريطة ${gameMap.name} كاملة`}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({
  icon,
  label,
  value,
  valueClass = "text-white",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-background/60 border border-border rounded-xl p-4 text-center flex flex-col items-center gap-2">
      {icon}
      <p className={`font-black text-lg ${valueClass}`}>{value}</p>
      <p className="text-muted-foreground text-xs">{label}</p>
    </div>
  );
}

function getArabicTerrain(terrain: string) {
  const terrains: Record<string, string> = {
    Desert: "صحراوي",
    Tropical: "استوائي",
    Snow: "ثلجي",
    Temperate: "معتدل",
    Urban: "حضري",
  };
  return terrains[terrain] || terrain;
}
