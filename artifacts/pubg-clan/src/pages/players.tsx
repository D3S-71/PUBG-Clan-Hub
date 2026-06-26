import { useListPlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer, getListPlayersQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Pencil, Trash2, Shield, Crosshair, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Player, PlayerInput } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Players() {
  const { data: players, isLoading } = useListPlayers();
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-black font-display flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            قائمة المقاتلين
          </h1>
          <p className="text-muted-foreground mt-2">القوة الضاربة للقبيلة. استعرض إحصائيات وتصنيفات الأعضاء.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="font-bold gap-2">
              <Plus className="w-4 h-4" />
              إضافة مقاتل
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">تجنيد مقاتل جديد</DialogTitle>
            </DialogHeader>
            <PlayerForm onSuccess={() => setIsAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {players?.map(player => (
            <PlayerCard key={player.id} player={player} />
          ))}
          {players?.length === 0 && (
            <div className="col-span-full py-12 text-center bg-card border border-border rounded-xl">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا يوجد مقاتلون</h3>
              <p className="text-muted-foreground">ابدأ بتجنيد مقاتلين للقبيلة.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PlayerCard({ player }: { player: Player }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const deletePlayer = useDeletePlayer();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("هل أنت متأكد من تسريح هذا المقاتل؟")) {
      deletePlayer.mutate({ id: player.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تم التسريح بنجاح" });
        }
      });
    }
  };

  return (
    <Card className="bg-card border-border overflow-hidden group flex flex-col">
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <img 
              src={player.avatarUrl || `/assets/avatar-${(player.id % 4) + 1}.png`} 
              alt={player.username}
              className="w-16 h-16 rounded-md object-cover border-2 border-border group-hover:border-primary transition-colors"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xl font-display">{player.username}</h3>
                {player.isCaptain && <Shield className="w-4 h-4 text-primary" />}
              </div>
              <p className="text-sm font-bold text-muted-foreground">{getArabicRole(player.role)}</p>
            </div>
          </div>
          <div className="text-left">
            <span className="inline-block px-2 py-1 bg-accent rounded text-xs font-bold whitespace-nowrap">
              {getArabicRank(player.rank)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-background/50 rounded-lg p-3 text-center">
          <div>
            <p className="text-xs text-muted-foreground mb-1">K/D</p>
            <p className="font-mono font-bold">{player.kd?.toFixed(2) || "0.00"}</p>
          </div>
          <div className="border-x border-border">
            <p className="text-xs text-muted-foreground mb-1">القتلى</p>
            <p className="font-mono font-bold">{player.kills || 0}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">فوز</p>
            <p className="font-mono font-bold">{player.wins || 0}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-accent/50 px-4 py-3 flex justify-end gap-2 border-t border-border">
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground">
              <Pencil className="w-4 h-4 ml-1" />
              تعديل
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">تحديث بيانات {player.username}</DialogTitle>
            </DialogHeader>
            <PlayerForm player={player} onSuccess={() => setIsEditOpen(false)} />
          </DialogContent>
        </Dialog>
        
        <Button variant="ghost" size="sm" className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={handleDelete}>
          <Trash2 className="w-4 h-4 ml-1" />
          تسريح
        </Button>
      </div>
    </Card>
  );
}

function PlayerForm({ player, onSuccess }: { player?: Player, onSuccess: () => void }) {
  const isEditing = !!player;
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: PlayerInput = {
      username: fd.get("username") as string,
      role: fd.get("role") as string,
      rank: fd.get("rank") as string,
      kd: Number(fd.get("kd")) || 0,
      kills: Number(fd.get("kills")) || 0,
      wins: Number(fd.get("wins")) || 0,
      isCaptain: fd.get("isCaptain") === "on",
    };

    if (isEditing) {
      updatePlayer.mutate({ id: player.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تم التحديث بنجاح" });
          onSuccess();
        }
      });
    } else {
      createPlayer.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تمت الإضافة بنجاح" });
          onSuccess();
        }
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="username">الاسم الحركي</Label>
        <Input id="username" name="username" defaultValue={player?.username} required minLength={2} className="bg-background" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="role">الدور</Label>
          <Select name="role" defaultValue={player?.role || "Fragger"}>
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IGL">قائد الفريق (IGL)</SelectItem>
              <SelectItem value="Fragger">مقاتل (Fragger)</SelectItem>
              <SelectItem value="Support">دعم (Support)</SelectItem>
              <SelectItem value="Sniper">قناص (Sniper)</SelectItem>
              <SelectItem value="Scout">طليعة (Scout)</SelectItem>
              <SelectItem value="Entry">اقتحام (Entry)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rank">الرتبة</Label>
          <Select name="rank" defaultValue={player?.rank || "Platinum"}>
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Bronze">برونز</SelectItem>
              <SelectItem value="Silver">فضي</SelectItem>
              <SelectItem value="Gold">ذهبي</SelectItem>
              <SelectItem value="Platinum">بلاتيني</SelectItem>
              <SelectItem value="Diamond">ألماسي</SelectItem>
              <SelectItem value="Master">ماستر</SelectItem>
              <SelectItem value="Predator">مفترس</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="kd">K/D</Label>
          <Input id="kd" name="kd" type="number" step="0.01" defaultValue={player?.kd || 0} className="bg-background font-mono" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="kills">القتلى</Label>
          <Input id="kills" name="kills" type="number" defaultValue={player?.kills || 0} className="bg-background font-mono" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="wins">الانتصارات</Label>
          <Input id="wins" name="wins" type="number" defaultValue={player?.wins || 0} className="bg-background font-mono" />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <input type="checkbox" id="isCaptain" name="isCaptain" defaultChecked={player?.isCaptain} className="rounded border-border bg-background text-primary focus:ring-primary w-4 h-4" />
        <Label htmlFor="isCaptain" className="cursor-pointer">قائد للقبيلة؟</Label>
      </div>
      <div className="pt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onSuccess}>إلغاء</Button>
        <Button type="submit" disabled={createPlayer.isPending || updatePlayer.isPending}>
          {isEditing ? "حفظ التغييرات" : "تجنيد المقاتل"}
        </Button>
      </div>
    </form>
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

function getArabicRank(rank: string) {
  const ranks: Record<string, string> = {
    "Bronze": "برونز",
    "Silver": "فضي",
    "Gold": "ذهبي",
    "Platinum": "بلاتيني",
    "Diamond": "ألماسي",
    "Master": "ماستر",
    "Predator": "مفترس"
  };
  return ranks[rank] || rank;
}