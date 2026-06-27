import { useGetClan, useUpdateClan, getGetClanQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, MapPin, Calendar, Edit3, Link as LinkIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { ClanUpdate } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Clan() {
  const { data: clan, isLoading } = useGetClan();
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-48 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl md:text-4xl font-black font-display flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary" />
          معلومات الكلان
        </h1>
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary/10 font-bold">
              <Edit3 className="w-4 h-4" />
              تحديث البيانات
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">تحديث معلومات الكلان</DialogTitle>
            </DialogHeader>
            <ClanForm clan={clan} onSuccess={() => setIsEditOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-card border-border overflow-hidden">
        <div className="h-32 bg-accent relative">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay" />
          <div className="absolute -bottom-12 right-8 w-24 h-24 bg-background rounded-xl border-4 border-card flex items-center justify-center overflow-hidden">
            {clan?.logoUrl ? (
              <img src={clan.logoUrl} alt={clan.name} className="w-full h-full object-cover" />
            ) : (
              <Shield className="w-10 h-10 text-primary" />
            )}
          </div>
        </div>
        <div className="p-8 pt-16">
          <div className="flex items-center gap-3">
            <h2 className="text-4xl font-black font-display">{clan?.name || "الفرقة المظلمة"}</h2>
            <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-md text-sm font-bold font-mono tracking-widest uppercase">
              {clan?.tag || "DRK"}
            </span>
          </div>
          {clan?.motto && (
            <p className="text-xl text-muted-foreground mt-4 font-bold border-r-4 border-primary pr-4">
              "{clan.motto}"
            </p>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10">
            <div className="flex items-start gap-4 p-4 bg-background rounded-lg border border-border">
              <div className="p-3 rounded-md bg-accent text-primary">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-bold mb-1">المنطقة</p>
                <p className="text-lg font-bold">{clan?.region || "الشرق الأوسط"}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 bg-background rounded-lg border border-border">
              <div className="p-3 rounded-md bg-accent text-primary">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-bold mb-1">تاريخ التأسيس</p>
                <p className="text-lg font-bold font-mono">{clan?.founded || "2020-01-01"}</p>
              </div>
            </div>
          </div>

          {(clan?.link1 || clan?.link2 || clan?.link3) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              {clan?.link1 && (
                <a
                  href={clan.link1}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-background rounded-lg border border-primary/30 hover:border-primary hover:bg-primary/5 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-primary/20 text-primary flex-shrink-0">
                    <LinkIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground font-bold mb-0.5">Discord</p>
                    <p className="text-sm font-bold text-primary truncate group-hover:underline">{clan.link1}</p>
                  </div>
                </a>
              )}
              {clan?.link2 && (
                <a
                  href={clan.link2}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-background rounded-lg border border-primary/30 hover:border-primary hover:bg-primary/5 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-primary/20 text-primary flex-shrink-0">
                    <LinkIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground font-bold mb-0.5">TikTok</p>
                    <p className="text-sm font-bold text-primary truncate group-hover:underline">{clan.link2}</p>
                  </div>
                </a>
              )}
              {clan?.link3 && (
                <a
                  href={clan.link3}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-background rounded-lg border border-primary/30 hover:border-primary hover:bg-primary/5 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-primary/20 text-primary flex-shrink-0">
                    <LinkIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground font-bold mb-0.5">Instagram</p>
                    <p className="text-sm font-bold text-primary truncate group-hover:underline">{clan.link3}</p>
                  </div>
                </a>
              )}
            </div>
          )}

          {clan?.description && (
            <div className="mt-10">
              <h3 className="text-xl font-bold font-display mb-4">عن الكلان</h3>
              <div className="p-6 bg-background rounded-lg border border-border leading-relaxed text-muted-foreground">
                {clan.description}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function ClanForm({ clan, onSuccess }: { clan: any, onSuccess: () => void }) {
  const updateClan = useUpdateClan();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: ClanUpdate = {
      name: fd.get("name") as string,
      tag: fd.get("tag") as string,
      motto: fd.get("motto") as string,
      description: fd.get("description") as string,
      region: fd.get("region") as string,
      founded: fd.get("founded") as string,
      link1: fd.get("link1") as string,
      link2: fd.get("link2") as string,
      link3: fd.get("link3") as string,
    };

    updateClan.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetClanQueryKey() });
        toast({ title: "تم تحديث بيانات الكلان بنجاح" });
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="grid gap-2 col-span-2">
          <Label htmlFor="name">اسم الكلان</Label>
          <Input id="name" name="name" defaultValue={clan?.name} required className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="tag">الشعار (Tag)</Label>
          <Input id="tag" name="tag" defaultValue={clan?.tag} required className="bg-background uppercase" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="motto">المنهج / الشعار اللفظي</Label>
        <Input id="motto" name="motto" defaultValue={clan?.motto} className="bg-background" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="region">المنطقة الخادم</Label>
          <Input id="region" name="region" defaultValue={clan?.region} className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="founded">تاريخ التأسيس</Label>
          <Input id="founded" name="founded" type="date" defaultValue={clan?.founded} className="bg-background" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">وصف الكلان</Label>
        <Textarea id="description" name="description" defaultValue={clan?.description} className="bg-background resize-none h-24" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="link1">رابط Discord</Label>
        <Input id="link1" name="link1" type="url" placeholder="https://..." defaultValue={clan?.link1 ?? ""} className="bg-background" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="link2">رابط TikTok</Label>
        <Input id="link2" name="link2" type="url" placeholder="https://..." defaultValue={clan?.link2 ?? ""} className="bg-background" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="link3">رابط Instagram</Label>
        <Input id="link3" name="link3" type="url" placeholder="https://..." defaultValue={clan?.link3 ?? ""} className="bg-background" />
      </div>
      <div className="pt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onSuccess}>إلغاء</Button>
        <Button type="submit" disabled={updateClan.isPending}>
          حفظ التغييرات
        </Button>
      </div>
    </form>
  );
}