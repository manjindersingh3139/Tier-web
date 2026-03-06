import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertPlayerSchema, type Player } from "@shared/schema";
import { useCreatePlayer, useUpdatePlayer } from "@/hooks/use-players";
import { useToast } from "@/hooks/use-toast";

// Extends insert schema with coercion for numbers
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  tier: z.string().min(1, "Tier is required"),
  region: z.string().min(1, "Region is required"),
  points: z.coerce.number().int().min(0, "Points must be positive"),
  gameMode: z.string().min(1, "Game Mode is required"),
  tag: z.string().optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

export const TIERS = ["HT1", "HT2", "HT3", "HT4", "HT5", "LT1", "LT2", "LT3", "LT4", "LT5"];
export const GAME_MODES = [
  "Overall",
  "Mace PvP",
  "Sword PvP",
  "Nethpot",
  "Axe",
  "Crystal",
  "SMP",
  "Daipot"
];

interface PlayerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  player?: Player | null; // If passed, edit mode. If null, create mode.
}

export function PlayerDialog({ open, onOpenChange, player }: PlayerDialogProps) {
  const { toast } = useToast();
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  
  const isEditing = !!player;

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      tier: TIERS[0],
      region: "Global",
      points: 0,
      gameMode: GAME_MODES[0],
      tag: ""
    }
  });

  const tierValue = watch("tier");
  const gameModeValue = watch("gameMode");

  useEffect(() => {
    if (open) {
      if (player) {
        reset({
          name: player.name,
          tier: player.tier,
          region: player.region,
          points: player.points,
          gameMode: player.gameMode,
          tag: player.tag || "",
        });
      } else {
        reset({
          name: "",
          tier: TIERS[0],
          region: "Global",
          points: 0,
          gameMode: GAME_MODES[0],
          tag: ""
        });
      }
    }
  }, [open, player, reset]);

  const onSubmit = async (data: FormValues) => {
    try {
      if (isEditing && player) {
        await updatePlayer.mutateAsync({ id: player.id, ...data });
        toast({ title: "Player updated successfully" });
      } else {
        await createPlayer.mutateAsync(data);
        toast({ title: "Player added successfully" });
      }
      onOpenChange(false);
    } catch (error: any) {
      toast({ 
        title: `Failed to ${isEditing ? 'update' : 'add'} player`,
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const isPending = createPlayer.isPending || updatePlayer.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card border-border/50 shadow-2xl shadow-black/50">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-foreground">
            {isEditing ? "Edit Player" : "Add Player"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Player Name</label>
            <Input 
              {...register("name")} 
              placeholder="e.g. Dream, Technoblade" 
              className="bg-background border-border focus-visible:ring-primary"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Game Mode</label>
              <Select value={gameModeValue} onValueChange={(v) => setValue("gameMode", v)}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select Mode" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {GAME_MODES.map(mode => (
                    <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Tier</label>
              <Select value={tierValue} onValueChange={(v) => setValue("tier", v)}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select Tier" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {TIERS.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Region</label>
              <Input 
                {...register("region")} 
                placeholder="e.g. NA, EU, Global" 
                className="bg-background border-border focus-visible:ring-primary"
              />
              {errors.region && <p className="text-xs text-destructive">{errors.region.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Points / Elo</label>
              <Input 
                type="number" 
                {...register("points")} 
                className="bg-background border-border focus-visible:ring-primary"
              />
              {errors.points && <p className="text-xs text-destructive">{errors.points.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Custom Tag</label>
            <Input 
              {...register("tag")} 
              placeholder="e.g. Combat Grandmaster" 
              className="bg-background border-border focus-visible:ring-primary"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="border-border hover:bg-muted"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6 shadow-lg shadow-primary/20"
            >
              {isPending ? "Saving..." : "Save Player"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
