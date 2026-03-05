import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type PlayerInput, type PlayerUpdateInput } from "@shared/routes";

export function usePlayers(tier?: string, gameMode?: string) {
  return useQuery({
    queryKey: [api.players.list.path, { tier, gameMode }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (tier) params.append("tier", tier);
      if (gameMode) params.append("gameMode", gameMode);
      
      const url = `${api.players.list.path}${params.toString() ? `?${params.toString()}` : ''}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch players");
      return api.players.list.responses[200].parse(await res.json());
    },
  });
}

export function usePlayerStats(name: string) {
  return useQuery({
    queryKey: [api.players.stats.path, name],
    queryFn: async () => {
      const url = buildUrl(api.players.stats.path, { name });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch player stats");
      return api.players.stats.responses[200].parse(await res.json());
    },
    enabled: !!name,
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PlayerInput) => {
      const validated = api.players.create.input.parse(data);
      const res = await fetch(api.players.create.path, {
        method: api.players.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create player");
      return api.players.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.players.list.path] }),
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & PlayerUpdateInput) => {
      const validated = api.players.update.input.parse(updates);
      const url = buildUrl(api.players.update.path, { id });
      const res = await fetch(url, {
        method: api.players.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Player not found");
        throw new Error("Failed to update player");
      }
      return api.players.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.players.list.path] }),
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.players.delete.path, { id });
      const res = await fetch(url, {
        method: api.players.delete.method,
        credentials: "include"
      });
      if (res.status === 404) throw new Error("Player not found");
      if (!res.ok) throw new Error("Failed to delete player");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.players.list.path] }),
  });
}
