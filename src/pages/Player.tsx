import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { makeBus } from "../lib/bus";
import { loadGame, saveGame } from "../lib/state";
import { loadProfile, saveProfile } from "../lib/storage";
import { randomId } from "../lib/id";
import type { GameState } from "../lib/types";

export default function Player() {
  const { code = "" } = useParams();
  const bus = useMemo(() => makeBus(code), [code]);

  const [st, setSt] = useState<GameState | null>(null);
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState("");

  const profile = loadProfile();

  useEffect(() => {
    const g = loadGame(code);
    if (g) setSt(g);
  }, [code]);

  useEffect(() => {
    return bus.on(() => {
      const g = loadGame(code);
      if (g) setSt(g);
    });
  }, [bus, code]);

  const ensurePlayer = () => {
    let p = loadProfile();
    if (!p) {
      p = { playerId: randomId("p_"), name: "" };
    }
    if (!p.name) p.name = name.trim();
    saveProfile(p);

    if (!st) return;
    const g = structuredClone(st);
    if (!g.players.some((x) => x.playerId === p!.playerId)) {
      g.players.push({ playerId: p.playerId, name: p.name, joinedAt: Date.now() });
      g.scoreboard[p.playerId] = g.scoreboard[p.playerId] ?? 0;
      saveGame(g);
      setSt(g);
      bus.post("sync");
    }
  };

  if (!st) {
    return <div className="min-h-full bg-slate-950 text-slate-100 p-6">No local game state for {code}. (MVP is same-device only.)</div>;
  }

  const canSubmit = st.round.status === "collecting";

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="text-xs uppercase tracking-widest text-slate-400">Player</div>
        <h1 className="mt-1 text-2xl font-bold">Game {st.gameCode}</h1>

        {!profile?.name ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Set your name</div>
            <input
              className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3"
              placeholder="Player name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button
              className="mt-3 w-full rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
              disabled={!name.trim()}
              onClick={ensurePlayer}
            >
              Join
            </button>
          </div>
        ) : null}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-slate-400">Round {st.round.round || 0}</div>
          <div className="mt-2 text-lg font-semibold">{st.round.prompt || "Waiting in lobby…"}</div>
          <div className="mt-2 text-xs text-slate-400">Status: {st.round.status}</div>

          <label className="mt-4 block text-xs uppercase tracking-widest text-slate-400">Your answer</label>
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={canSubmit ? "Type your answer…" : "Round not accepting answers"}
            disabled={!canSubmit}
          />
          <button
            className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
            disabled={!canSubmit || !answer.trim() || !loadProfile()?.name}
            onClick={() => {
              const p = loadProfile();
              if (!p?.name) return;
              const g = structuredClone(st);
              g.submissions.push({ playerId: p.playerId, text: answer.trim(), ts: Date.now() });
              saveGame(g);
              setSt(g);
              setAnswer("");
              bus.post("sync");
            }}
          >
            Submit
          </button>
        </div>

        <div className="mt-6 text-xs text-slate-500">
          MVP note: this version uses local browser state + BroadcastChannel (same-device / same-browser tabs). Next step is realtime backend.
        </div>
      </div>
    </div>
  );
}
