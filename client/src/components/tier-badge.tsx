import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface TierBadgeProps extends HTMLAttributes<HTMLDivElement> {
  tier: string;
}

export function TierBadge({ tier, className, ...props }: TierBadgeProps) {
  // Determine color based on tier
  const isHT = tier.startsWith("HT");
  const level = parseInt(tier.replace(/\D/g, '')) || 0;
  
  let colorClass = "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"; // Default
  
  if (isHT) {
    switch(level) {
      case 1: colorClass = "bg-red-500/20 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]"; break;
      case 2: colorClass = "bg-orange-500/20 text-orange-400 border-orange-500/30"; break;
      case 3: colorClass = "bg-amber-500/20 text-amber-400 border-amber-500/30"; break;
      case 4: colorClass = "bg-green-500/20 text-green-400 border-green-500/30"; break;
      case 5: colorClass = "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"; break;
    }
  } else {
    switch(level) {
      case 1: colorClass = "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"; break;
      case 2: colorClass = "bg-blue-500/20 text-blue-400 border-blue-500/30"; break;
      case 3: colorClass = "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"; break;
      case 4: colorClass = "bg-violet-500/20 text-violet-400 border-violet-500/30"; break;
      case 5: colorClass = "bg-purple-500/20 text-purple-400 border-purple-500/30"; break;
    }
  }

  return (
    <div 
      className={cn(
        "px-2.5 py-0.5 rounded-md text-xs font-bold border inline-flex items-center justify-center font-display tracking-wide", 
        colorClass,
        className
      )}
      {...props}
    >
      {tier}
    </div>
  );
}
