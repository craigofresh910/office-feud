import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { loadGame, saveGame } from "../lib/state";
import { makeBus } from "../lib/bus";
import type { GameState } from "../lib/types";

export default function Host() {
  const { code = "" } = useParams();
  const [sp] = useSearchParams();
  const hostKey = sp.get("k") || "";

  const [st, setSt] = useState<GameState | null>(null);
  const bus = useMemo(() => makeBus(code), [code]);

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

  if (!st) {
    return (
      <div className="min-h-full bg-slate-950 text-slate-100 p-6">No local game state for {code}. (MVP is same-device only.)</div>
    );
  }

  if (st.hostKey !== hostKey) {
    return (
      <div className="min-h-full bg-slate-950 text-slate-100 p-6">
        Unauthorized host link.
      </div>
    );
  }

  const update = (fn: (g: GameState) => GameState) => {
    const next = fn(structuredClone(st));
    saveGame(next);
    setSt(next);
    bus.post("sync");
  };

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-slate-400">Host</div>
            <h1 className="mt-1 text-2xl font-bold">Game {st.gameCode}</h1>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs text-slate-400">Players join at</div>
            <div className="text-sm font-semibold">/join → code {st.gameCode}</div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Round control</div>

            <label className="mt-4 block text-xs uppercase tracking-widest text-slate-400">Prompt</label>
            <textarea
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 p-3"
              rows={4}
              value={st.round.prompt}
              onChange={(e) => update((g) => ((g.round.prompt = e.target.value), g))}
              placeholder="Name something that makes meetings go off the rails…"
            />

            <div className="mt-3 flex gap-2">
              <button
                className="rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950"
                onClick={() =>
                  update((g) => {
                    g.round.round = Math.max(1, g.round.round + 1);
                    g.round.status = "collecting";
                    g.submissions = [];
                    return g;
                  })
                }
              >
                Start round
              </button>
              <button
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10"
                onClick={() => update((g) => ((g.round.status = "reveal"), g))}
              >
                Reveal
              </button>
              <button
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10"
                onClick={() => update((g) => ((g.round.status = "lobby"), g))}
              >
                Back to lobby
              </button>
            </div>

            <div className="mt-4 text-xs text-slate-400">Status: {st.round.status}</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Players ({st.players.length})</div>
            <div className="mt-3 grid gap-2">
              {st.players.map((p) => (
                <div key={p.playerId} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2">
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-slate-400">{p.playerId}</div>
                  </div>
                  <div className="text-lg font-bold text-cyan-300">{st.scoreboard[p.playerId] ?? 0}</div>
                </div>
              ))}
              {st.players.length === 0 ? <div className="text-sm text-slate-400">No players yet.</div> : null}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-semibold">Submissions ({st.submissions.length})</div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {st.submissions.map((s, idx) => {
              const p = st.players.find((x) => x.playerId === s.playerId);
              return (
                <div key={idx} className="rounded-xl border border-white/10 bg-slate-950/30 p-3">
                  <div className="text-xs text-slate-400">{p?.name ?? s.playerId}</div>
                  <div className="mt-1 text-lg font-semibold">{s.text}</div>
                  <div className="mt-2 flex gap-2">
                    <button
                      className="rounded-lg bg-emerald-500 px-3 py-1 text-sm font-semibold text-slate-950"
                      onClick={() =>
                        update((g) => {
                          g.scoreboard[s.playerId] = (g.scoreboard[s.playerId] ?? 0) + 10;
                          return g;
                        })
                      }
                    >
                      +10
                    </button>
                    <button
                      className="rounded-lg bg-amber-400 px-3 py-1 text-sm font-semibold text-slate-950"
                      onClick={() =>
                        update((g) => {
                          g.scoreboard[s.playerId] = (g.scoreboard[s.playerId] ?? 0) + 5;
                          return g;
                        })
                      }
                    >
                      +5
                    </button>
                    <button
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-sm font-semibold hover:bg-white/10"
                      onClick={() =>
                        update((g) => {
                          g.submissions = g.submissions.filter((_, i) => i !== idx);
                          return g;
                        })
                      }
                    >
                      remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
