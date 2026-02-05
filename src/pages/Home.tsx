import { useNavigate } from "react-router-dom";
import { createGame } from "../lib/state";

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-xs uppercase tracking-widest text-slate-400">Office Feud</div>
          <h1 className="mt-2 text-3xl font-bold">Family Feud for the job.</h1>
          <p className="mt-2 text-slate-300">
            Host from your laptop. Players join from their phones. Fast setup. No friction.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
              onClick={() => {
                const g = createGame();
                nav(`/host/${g.gameCode}?k=${encodeURIComponent(g.hostKey)}`);
              }}
            >
              Create game (Host)
            </button>

            <button
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10"
              onClick={() => nav("/join")}
            >
              Join game (Player)
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {["Lobby", "Round", "Score"].map((t) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm font-semibold">{t}</div>
              <div className="mt-1 text-xs text-slate-400">MVP flow</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
