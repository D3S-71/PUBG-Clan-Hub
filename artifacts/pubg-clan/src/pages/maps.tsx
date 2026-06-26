import { useListMaps } from "@workspace/api-client-react";
import { Map as MapIcon, Users, Maximize } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { GameMap } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Maps() {
  const { data: maps, isLoading } = useListMaps();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-black font-display flex items-center gap-3">
          <MapIcon className="w-8 h-8 text-primary" />
          ساحات المعارك
        </h1>
        <p className="text-muted-foreground mt-2">استعرض تفاصيل وتضاريس مناطق الاشتباك المتاحة.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-[400px] rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {maps?.map(map => (
            <MapCard key={map.id} gameMap={map} />
          ))}
          {maps?.length === 0 && (
            <div className="col-span-full py-12 text-center bg-card border border-border rounded-xl">
              <MapIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا توجد خرائط</h3>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MapCard({ gameMap }: { gameMap: GameMap }) {
  // Use generated realistic maps or fallback
  const mapImageMap: Record<string, string> = {
    "Erangel": "/assets/map-erangel.png",
    "Miramar": "/assets/map-miramar.png",
    "Sanhok": "/assets/map-sanhok.png",
    "Vikendi": "/assets/map-vikendi.png"
  };
  
  const imageUrl = gameMap.imageUrl || mapImageMap[gameMap.name] || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop";

  return (
    <Card className="bg-card border-border overflow-hidden group">
      <div className="aspect-[16/9] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
        <img 
          src={imageUrl} 
          alt={gameMap.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 flex justify-between items-end">
          <div>
            <h3 className="text-3xl font-black font-display text-white">{gameMap.name}</h3>
            <p className="text-primary font-bold">{getArabicTerrain(gameMap.terrain)}</p>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <div className="flex items-center gap-1.5 text-sm text-gray-300 font-mono bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
              <Maximize className="w-3 h-3" />
              {gameMap.size}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-300 font-mono bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
              <Users className="w-3 h-3" />
              {gameMap.maxPlayers} لاعب
            </div>
          </div>
        </div>
      </div>
      {gameMap.description && (
        <div className="p-6 bg-card">
          <p className="text-muted-foreground leading-relaxed">
            {gameMap.description}
          </p>
        </div>
      )}
    </Card>
  );
}

function getArabicTerrain(terrain: string) {
  const terrains: Record<string, string> = {
    "Desert": "صحراوي",
    "Tropical": "استوائي",
    "Snow": "ثلجي",
    "Temperate": "معتدل",
    "Urban": "حضري"
  };
  return terrains[terrain] || terrain;
}