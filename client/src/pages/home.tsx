import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { usePlayers, useDeletePlayer, usePlayerStats } from "@/hooks/use-players";
import { TIERS, GAME_MODES, PlayerDialog } from "@/components/player-dialog";
import { TierBadge } from "@/components/tier-badge";
import { Player } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Trophy, Loader2, Globe, Search, Sword, Flame, Wind, Sparkles, Swords, Server, Zap, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

const GAMEMODE_ICONS: Record<string, React.ReactNode> = {
  "Mace PvP":  <Swords className="w-4 h-4" />,
  "Sword PvP": <Sword className="w-4 h-4" />,
  "Nethpot":   <Flame className="w-4 h-4" />,
  "Axe":       <Wind className="w-4 h-4" />,
  "Crystal":   <Sparkles className="w-4 h-4" />,
  "SMP":       <Server className="w-4 h-4" />,
  "Daipot":    <Zap className="w-4 h-4" />,
  "Overall":   <Trophy className="w-4 h-4" />,
};

function PlayerProfileDialog({ name, rank, open, onOpenChange }: { name: string | null, rank: number, open: boolean, onOpenChange: (open: boolean) => void }) {
  const { data: stats, isLoading } = usePlayerStats(name || "");

  const totalPoints = stats?.reduce((sum, s) => sum + s.points, 0) ?? 0;
  const firstStat = stats?.[0];
  const region = firstStat?.region ?? "";
  const tag = firstStat?.tag ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[360px] p-0 border-border/50 bg-card overflow-hidden rounded-2xl">
        <VisuallyHidden><DialogTitle>{name} Profile</DialogTitle></VisuallyHidden>
        <div className="flex flex-col items-center pt-10 pb-6 px-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full border-4 border-primary/60 shadow-[0_0_20px_rgba(20,184,118,0.3)] overflow-hidden mb-3 bg-muted">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <img
                src={`https://minotar.net/helm/${name}/80.png`}
                alt={name ?? "Player"}
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = 'https://minotar.net/helm/Steve/80.png'; }}
              />
            )}
          </div>

          {/* Name */}
          <h2 className="text-2xl font-display font-black text-white tracking-tight mb-1">{name}</h2>

          {/* Tag */}
          {tag && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold mb-1">
              <Tag className="w-3 h-3" />
              {tag}
            </div>
          )}

          {/* Region */}
          {region && (
            <span className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-5">{region}</span>
          )}

          {isLoading ? (
            <div className="py-6 text-center w-full">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
            </div>
          ) : (
            <div className="w-full space-y-4">
              {/* POSITION */}
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-2">Position</p>
                <div className="flex items-center gap-3 bg-muted/30 border border-border/60 rounded-xl px-4 py-3">
                  <span className="text-lg font-display font-black text-amber-400">#{rank}.</span>
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-white uppercase tracking-wide text-sm flex-1">Overall</span>
                  <span className="text-xs text-muted-foreground font-semibold">({totalPoints.toLocaleString()} pts)</span>
                </div>
              </div>

              {/* TIERS */}
              {stats && stats.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-2">Tiers</p>
                  <div className="bg-muted/20 border border-border/40 rounded-xl p-3">
                    <div className="flex flex-wrap gap-3 justify-start">
                      {stats.map(stat => (
                        <div key={stat.id} className="flex flex-col items-center gap-1">
                          <div className="w-9 h-9 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground shadow-sm">
                            {GAMEMODE_ICONS[stat.gameMode] ?? <Trophy className="w-4 h-4" />}
                          </div>
                          <TierBadge tier={stat.tier} className="text-[9px] px-1.5 py-0 min-w-[32px]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Home() {
  const { data: auth } = useAuth();
  const [selectedMode, setSelectedMode] = useState(GAME_MODES[0]);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: players, isLoading } = usePlayers(
    selectedTier || undefined, 
    selectedMode
  );
  
  const deletePlayer = useDeletePlayer();
  
  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileRank, setProfileRank] = useState<number>(1);

  const openCreateDialog = () => {
    setEditingPlayer(null);
    setDialogOpen(true);
  };

  const openEditDialog = (player: Player) => {
    setEditingPlayer(player);
    setDialogOpen(true);
  };

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from the leaderboard?`)) {
      deletePlayer.mutate(id);
    }
  };

  // Filter and sort players purely on frontend to ensure fast snappy UI and correct ordering
  const displayPlayers = (players || [])
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => b.points - a.points); // Highest points first

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8 w-full flex-1 flex flex-col">
        
        {/* Hero Section */}
        <div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight text-white mb-3 flex items-center justify-center md:justify-start gap-3">
              <Trophy className="w-10 h-10 text-primary" />
              Minecraft Rankings
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg">
              The official competitive tier list for top Minecraft combat players globally. 
              Track Elo, review tiers, and see who reigns supreme.
            </p>
          </div>
          
          {auth?.user && (
            <Button 
              onClick={openCreateDialog}
              className="bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Player
            </Button>
          )}
        </div>

        {/* Game Mode Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-6 gap-2 hide-scrollbar">
          {GAME_MODES.map(mode => (
            <button
              key={mode}
              onClick={() => { setSelectedMode(mode); setSelectedTier(null); }}
              className={`px-5 py-3 rounded-xl font-display font-bold text-sm whitespace-nowrap transition-all duration-300 ${
                selectedMode === mode 
                  ? "bg-card border border-primary/50 text-primary shadow-[0_0_15px_rgba(20,184,118,0.15)]" 
                  : "bg-background border border-border text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Tier Sidebar / Topbar */}
          <div className="w-full lg:w-64 shrink-0 flex flex-col gap-3">
            <div className="bg-card/50 border border-border rounded-xl p-4 sticky top-24">
              <h3 className="font-display font-bold text-lg mb-4 text-white">Filter by Tier</h3>
              
              <button
                onClick={() => setSelectedTier(null)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-all mb-2 ${
                  selectedTier === null 
                    ? "bg-primary/20 text-primary border border-primary/30" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                }`}
              >
                All Tiers
              </button>

              <div className="space-y-1">
                {TIERS.map(tier => (
                  <button
                    key={tier}
                    onClick={() => setSelectedTier(tier)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      selectedTier === tier 
                        ? "bg-muted text-foreground border border-border" 
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground border border-transparent"
                    }`}
                  >
                    <span>{tier}</span>
                    <TierBadge tier={tier} className="scale-90" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Table Area */}
          <div className="flex-1 w-full min-w-0 flex flex-col gap-4">
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder={`Search players in ${selectedMode}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 h-12 bg-card/50 border-border text-base rounded-xl focus-visible:ring-primary focus-visible:border-primary"
              />
            </div>

            {/* Table Container */}
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-muted-foreground bg-black/40 border-b border-border">
                    <tr>
                      <th className="px-6 py-4 font-semibold w-16">Rank</th>
                      <th className="px-6 py-4 font-semibold">Player</th>
                      <th className="px-6 py-4 font-semibold">Tier</th>
                      <th className="px-6 py-4 font-semibold">Region</th>
                      <th className="px-6 py-4 font-semibold text-right">Points</th>
                      {auth?.user && <th className="px-6 py-4 font-semibold text-right w-24">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    <AnimatePresence mode="popLayout">
                      {isLoading ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                          </td>
                        </tr>
                      ) : displayPlayers.length === 0 ? (
                        <motion.tr
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <td colSpan={6} className="px-6 py-16 text-center">
                            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                              <Search className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-bold text-foreground mb-1">No players found</h3>
                            <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
                          </td>
                        </motion.tr>
                      ) : (
                        displayPlayers.map((player, index) => (
                          <motion.tr 
                            key={player.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: index * 0.03 }}
                            className="hover:bg-muted/30 transition-colors group"
                          >
                            <td className="px-6 py-4 font-display font-bold text-muted-foreground">
                              #{index + 1}
                            </td>
                            <td className="px-6 py-4 font-bold text-white text-base">
                              <button 
                                onClick={() => { setProfileName(player.name); setProfileRank(index + 1); }}
                                className="flex items-center gap-3 hover:text-primary transition-colors text-left"
                              >
                                <img 
                                  src={`https://minotar.net/helm/${player.name}/32.png`} 
                                  alt={`${player.name} head`}
                                  className="w-8 h-8 rounded-md shadow-md border border-border"
                                  onError={(e) => { e.currentTarget.src = 'https://minotar.net/helm/Steve/32.png' }}
                                />
                                <div className="flex flex-col">
                                  <span>{player.name}</span>
                                  {player.tag && (
                                    <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20 w-fit">
                                      {player.tag}
                                    </span>
                                  )}
                                </div>
                              </button>
                            </td>
                            <td className="px-6 py-4">
                              <TierBadge tier={player.tier} />
                            </td>
                            <td className="px-6 py-4 text-muted-foreground flex items-center gap-2">
                              <Globe className="w-4 h-4 opacity-50" />
                              {player.region}
                            </td>
                            <td className="px-6 py-4 font-display font-bold text-right text-primary">
                              {player.points.toLocaleString()}
                            </td>
                            {auth?.user && (
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    onClick={() => openEditDialog(player)}
                                    className="h-8 w-8 text-muted-foreground hover:text-white hover:bg-primary/20"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    onClick={() => handleDelete(player.id, player.name)}
                                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/20"
                                    disabled={deletePlayer.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            )}
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
            
          </div>
        </div>
      </div>
      
      <PlayerDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        player={editingPlayer} 
      />

      <PlayerProfileDialog
        name={profileName}
        rank={profileRank}
        open={!!profileName}
        onOpenChange={(open) => !open && setProfileName(null)}
      />
    </Layout>
  );
}
