export type RoundState = {
  round: number;
  prompt: string;
  status: "lobby" | "collecting" | "reveal" | "finished";
};

export type GameState = {
  gameCode: string;
  hostKey: string;
  createdAt: number;
  round: RoundState;
  players: Array<{ playerId: string; name: string; joinedAt: number }>;
  submissions: Array<{ playerId: string; text: string; ts: number }>;
  scoreboard: Record<string, number>; // playerId -> points
};
