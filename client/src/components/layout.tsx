import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Trophy, MessageSquare, LogIn, LogOut, Shield } from "lucide-react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: auth, isLoading } = useAuth();
  const logout = useLogout();
  const { toast } = useToast();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Logged out successfully" });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass-panel border-b-0 border-b-border/50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
              <span className="font-display font-black text-2xl tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-primary to-cyan-400">
                MCTIERS
              </span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1 ml-4">
              <Link 
                href="/" 
                className={`px-4 py-2 rounded-md font-medium transition-colors hover-elevate ${location === "/" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  Leaderboards
                </div>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="https://discord.gg/F7wTHPvrB" 
              target="_blank" 
              rel="noreferrer"
              className="hidden sm:flex px-4 py-2 items-center gap-2 rounded-md font-medium text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors border border-indigo-500/20 hover-elevate"
            >
              <MessageSquare className="w-4 h-4" />
              Discord
            </a>

            {!isLoading && (
              auth?.user ? (
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    Tester Active
                  </div>
                  <button 
                    onClick={handleLogout}
                    disabled={logout.isPending}
                    className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors hover-elevate"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link 
                  href="/login" 
                  className="px-4 py-2 rounded-md text-sm font-semibold flex items-center gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border transition-colors hover-elevate"
                >
                  <LogIn className="w-4 h-4" />
                  Tester Login
                </Link>
              )
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>
      
      <footer className="border-t border-border py-8 mt-12 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-muted-foreground text-sm">
          <p>© {new Date().getFullYear()} MCTiers Clone. Competitive Minecraft PvP Rankings.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary transition-colors">Rules</a>
            <a href="#" className="hover:text-primary transition-colors">Appeals</a>
            <a href="#" className="hover:text-primary transition-colors">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
