import { useState } from "react";
import {
  useListPlayers,
  useCreatePlayer,
  useUpdatePlayer,
  useDeletePlayer,
  getListPlayersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Trophy, Users, Plus, Pencil, Trash2, Crown, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Player } from "@workspace/api-client-react/src/generated/api.schemas";

const TEAMS = [
  { id: 1, name: "الفريق الأول",  color: "hsl(74 100% 50%)",  glow: "hsl(74 100% 50% / 0.3)"  },
  { id: 2, name: "الفريق الثاني", color: "hsl(210 100% 60%)", glow: "hsl(210 100% 60% / 0.3)" },
  { id: 3, name: "الفريق الثالث", color: "hsl(0 90% 60%)",    glow: "hsl(0 90% 60% / 0.3)"    },
  { id: 4, name: "الفريق الرابع", color: "hsl(280 80% 65%)",  glow: "hsl(280 80% 65% / 0.3)"  },
];

export default function Esports() {
  const { data: players, isLoading } = useListPlayers();
  const [addTeam, setAddTeam] = useState<number | null>(null);
  const [editPlayer, setEditPlayer] = useState<Player | null>(null);

  const teamPlayers = (teamId: number) =>
    (players ?? []).filter((p) => p.team === teamId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-black font-display flex items-center gap-3">
          <Trophy className="w-8 h-8" style={{ color: "hsl(74 100% 50%)" }} />
          لاعبو E-Sports
        </h1>
        <p className="text-muted-foreground mt-2">أفرقة الكلان في المنافسات الرسمية — اختر فريقك.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TEAMS.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              players={teamPlayers(team.id)}
              onAdd={() => setAddTeam(team.id)}
              onEdit={(p) => setEditPlayer(p)}
            />
          ))}
        </div>
      )}

      {/* Add player to team dialog */}
      <Dialog open={addTeam !== null} onOpenChange={(o) => { if (!o) setAddTeam(null); }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              إضافة عضو إلى {TEAMS.find((t) => t.id === addTeam)?.name}
            </DialogTitle>
          </DialogHeader>
          {addTeam !== null && (
            <PlayerForm teamId={addTeam} onSuccess={() => setAddTeam(null)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Edit player dialog */}
      <Dialog open={!!editPlayer} onOpenChange={(o) => { if (!o) setEditPlayer(null); }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">تعديل بيانات العضو</DialogTitle>
          </DialogHeader>
          {editPlayer && (
            <PlayerForm player={editPlayer} teamId={editPlayer.team ?? 1} onSuccess={() => setEditPlayer(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TeamCard({
  team, players, onAdd, onEdit,
}: {
  team: (typeof TEAMS)[0];
  players: Player[];
  onAdd: () => void;
  onEdit: (p: Player) => void;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deletePlayer = useDeletePlayer();

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا العضو؟")) {
      deletePlayer.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تم حذف العضو" });
        },
      });
    }
  };

  return (
    <div
      className="rounded-xl border bg-card overflow-hidden"
      style={{ borderColor: team.color + "55", boxShadow: `0 0 18px ${team.glow}` }}
    >
      {/* Team header */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ background: `linear-gradient(135deg, ${team.color}22, ${team.color}08)`, borderBottom: `1px solid ${team.color}33` }}
      >
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5" style={{ color: team.color }} />
          <h2 className="text-lg font-black font-display" style={{ color: team.color }}>{team.name}</h2>
          <span
            className="text-xs font-mono px-2 py-0.5 rounded"
            style={{ background: team.color + "22", color: team.color, border: `1px solid ${team.color}44` }}
          >
            {players.length} عضو
          </span>
        </div>
        <Button
          size="sm"
          onClick={onAdd}
          className="h-8 gap-1.5 font-bold text-black"
          style={{ backgroundColor: team.color, boxShadow: `0 0 10px ${team.glow}` }}
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة
        </Button>
      </div>

      {/* Players list */}
      <div className="divide-y divide-border min-h-[120px]">
        {players.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <Users className="w-8 h-8 text-muted-foreground opacity-40" />
            <p className="text-sm text-muted-foreground">لا يوجد أعضاء في هذا الفريق</p>
          </div>
        ) : (
          players.map((player) => (
            <div key={player.id} className="px-5 py-3 flex items-center gap-3 group hover:bg-accent/30 transition-colors">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-black font-black text-sm flex-shrink-0"
                style={{ backgroundColor: team.color }}
              >
                {player.isCaptain ? <Crown className="w-4 h-4" /> : player.username[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="font-bold text-sm truncate">{player.username}</p>
                <p className="text-xs text-muted-foreground">{getArabicRole(player.role)} • {getArabicRank(player.rank)}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEdit(player)}
                  className="p-1.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(player.id)}
                  className="p-1.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-right font-mono text-xs text-muted-foreground flex-shrink-0">
                <span className="font-bold" style={{ color: team.color }}>{player.kd?.toFixed(1)}</span>
                <span className="text-muted-foreground"> KD</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PlayerForm({
  player,
  teamId,
  onSuccess,
}: {
  player?: Player;
  teamId: number;
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const isEditing = !!player;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      username: fd.get("username") as string,
      role: fd.get("role") as string,
      rank: fd.get("rank") as string,
      kd: parseFloat(fd.get("kd") as string) || 0,
      kills: parseInt(fd.get("kills") as string) || 0,
      wins: parseInt(fd.get("wins") as string) || 0,
      isCaptain: fd.get("isCaptain") === "on",
      team: teamId,
    };

    if (isEditing) {
      updatePlayer.mutate({ id: player.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تم تحديث بيانات العضو" });
          onSuccess();
        },
      });
    } else {
      createPlayer.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
          toast({ title: "تمت إضافة العضو بنجاح" });
          onSuccess();
        },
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
            <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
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
            <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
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
      <div className="flex items-center gap-2 pt-1">
        <input type="checkbox" id="isCaptain" name="isCaptain" defaultChecked={player?.isCaptain} className="rounded border-border bg-background w-4 h-4" />
        <Label htmlFor="isCaptain" className="cursor-pointer">قائد الفريق؟</Label>
      </div>
      <div className="pt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onSuccess}>إلغاء</Button>
        <Button type="submit" disabled={createPlayer.isPending || updatePlayer.isPending}>
          {isEditing ? "حفظ التغييرات" : "إضافة العضو"}
        </Button>
      </div>
    </form>
  );
}

function getArabicRole(role: string) {
  const r: Record<string, string> = { IGL: "قائد", Fragger: "مقاتل", Support: "دعم", Sniper: "قناص", Scout: "طليعة", Entry: "اقتحام" };
  return r[role] || role;
}
function getArabicRank(rank: string) {
  const r: Record<string, string> = { Bronze: "برونز", Silver: "فضي", Gold: "ذهبي", Platinum: "بلاتيني", Diamond: "ألماسي", Master: "ماستر", Predator: "مفترس" };
  return r[rank] || rank;
}
