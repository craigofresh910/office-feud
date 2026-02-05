import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Join() {
  const [code, setCode] = useState("");
  const nav = useNavigate();

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-md px-4 py-10">
        <h1 className="text-2xl font-bold">Join a game</h1>
        <p className="mt-2 text-sm text-slate-300">Enter the 6-character code from the host screen.</p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <label className="text-xs uppercase tracking-widest text-slate-400">Game code</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg tracking-widest"
            placeholder="AB12CD"
            inputMode="text"
            autoCapitalize="characters"
          />

          <button
            className="mt-4 w-full rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
            disabled={code.length < 4}
            onClick={() => nav(`/player/${code}`)}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
