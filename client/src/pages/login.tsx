import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, KeyRound, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();
  const [key, setKey] = useState("");
  const login = useLogin();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key) return;
    
    try {
      await login.mutateAsync(key);
      toast({ title: "Authenticated successfully" });
      setLocation("/");
    } catch (err: any) {
      toast({ 
        title: "Access Denied", 
        description: err.message || "Invalid tester key", 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-background">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] opacity-50" />
      </div>

      <Link 
        href="/" 
        className="absolute top-8 left-8 text-muted-foreground hover:text-foreground flex items-center gap-2 font-medium z-10 hover-elevate transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 glass-panel rounded-2xl z-10 mx-4"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(20,184,118,0.2)]">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Tester Access</h1>
          <p className="text-muted-foreground mt-2">Enter your special key to manage the leaderboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Access Key
            </label>
            <Input 
              type="password" 
              placeholder="Enter tester key..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="h-12 bg-background border-border text-lg focus-visible:ring-primary focus-visible:border-primary"
            />
          </div>

          <Button 
            type="submit" 
            disabled={!key || login.isPending}
            className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-lg shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
          >
            {login.isPending ? "Authenticating..." : "Login"}
          </Button>
        </form>

      </motion.div>
    </div>
  );
}
