import { randomCode, randomId } from "./id";
import type { GameState } from "./types";

const KEY_PREFIX = "officefeud:game:";

export function gameKey(code: string) {
  return `${KEY_PREFIX}${code}`;
}

export function createGame(): GameState {
  const gameCode = randomCode(6);
  const hostKey = randomId("host_");
  const now = Date.now();
  const st: GameState = {
    gameCode,
    hostKey,
    createdAt: now,
    round: { round: 0, prompt: "", status: "lobby" },
    players: [],
    submissions: [],
    scoreboard: {},
  };
  saveGame(st);
  return st;
}

export function loadGame(code: string): GameState | null {
  try {
    const raw = localStorage.getItem(gameKey(code));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveGame(st: GameState) {
  localStorage.setItem(gameKey(st.gameCode), JSON.stringify(st));
}
