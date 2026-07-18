import React, { useState, useEffect } from "react";
import { Player } from "../types";
import { 
  ClipboardSignature, 
  HelpCircle, 
  Trash2, 
  Download, 
  Play, 
  Sparkles, 
  TrendingUp
} from "lucide-react";

interface CheatSheetProps {
  players: Player[];
}

interface CheatRow {
  bowler: string;
  nonStriker: string;
  striker: string;
  balls: string[]; // 6 slots
}

export default function CheatSheet({ players }: CheatSheetProps) {
  const [oversCount, setOversCount] = useState(8);
  const [battingSideName, setBattingSideName] = useState("Kishore XI");
  const [bowlingSideName, setBowlingSideName] = useState("Basha XI");
  
  // Grid state
  const [rows, setRows] = useState<CheatRow[]>([]);
  const [isGenerated, setIsGenerated] = useState(false);

  // Initialize empty rows
  const handleGenerate = () => {
    const emptyRows = Array.from({ length: oversCount }, () => ({
      bowler: "",
      nonStriker: "",
      striker: "",
      balls: ["", "", "", "", "", ""]
    }));
    setRows(emptyRows);
    setIsGenerated(true);
  };

  const handleClear = () => {
    if (!window.confirm("Are you sure you want to clear the entire cheat sheet?")) return;
    setRows([]);
    setIsGenerated(false);
  };

  const handleCellChange = (rowIndex: number, ballIndex: number, val: string) => {
    const updated = [...rows];
    updated[rowIndex].balls[ballIndex] = val;
    setRows(updated);
  };

  const handleMetaChange = (rowIndex: number, field: "bowler" | "nonStriker" | "striker", val: string) => {
    const updated = [...rows];
    updated[rowIndex][field] = val;
    setRows(updated);
  };

  // Parsing short codes for gully cricket
  const parseBall = (code: string) => {
    const clean = code.trim().toLowerCase();
    if (clean === "") return null;

    if (clean === "w" || clean === "wk" || clean === "out") {
      return { type: "w", runs: 0, wkt: true, chargeBowler: true, creditBatter: false };
    }

    // Wide ball check (e.g. wd, wd2, wd3)
    let m = clean.match(/^wd(\d*)$/);
    if (m) {
      const extraRuns = parseInt(m[1] || "0", 10);
      return { type: "wd", runs: 1 + extraRuns, wkt: false, chargeBowler: true, creditBatter: false };
    }

    // No ball check (e.g. nb, nb1, nb2)
    m = clean.match(/^nb(\d*)$/);
    if (m) {
      const extraRuns = parseInt(m[1] || "0", 10);
      return { type: "nb", runs: 1 + extraRuns, wkt: false, chargeBowler: true, creditBatter: false };
    }

    // Bye check (e.g. b1, b2, b3)
    m = clean.match(/^b(\d+)$/);
    if (m) {
      const runs = parseInt(m[1], 10);
      return { type: "b", runs, wkt: false, chargeBowler: false, creditBatter: false };
    }

    // Leg bye check (e.g. lb1, lb2, lb3)
    m = clean.match(/^lb(\d+)$/);
    if (m) {
      const runs = parseInt(m[1], 10);
      return { type: "lb", runs, wkt: false, chargeBowler: false, creditBatter: false };
    }

    // Standard runs
    if (/^[0-6]$/.test(clean)) {
      const runs = parseInt(clean, 10);
      return { type: "runs", runs, wkt: false, chargeBowler: true, creditBatter: true };
    }

    return { type: "unknown", runs: 0, wkt: false, chargeBowler: false, creditBatter: false };
  };

  // Compile totals
  const calculateTotals = () => {
    let score = 0;
    let wkts = 0;
    let extras = { wd: 0, nb: 0, b: 0, lb: 0 };
    
    // Tally by players
    const bowlerStats: { [name: string]: { runs: number; wickets: number; balls: number } } = {};
    const batterStats: { [name: string]: { runs: number; balls: number } } = {};

    rows.forEach(row => {
      let activeStriker = row.striker;
      let activeNonStriker = row.nonStriker;

      if (row.bowler && !bowlerStats[row.bowler]) {
        bowlerStats[row.bowler] = { runs: 0, wickets: 0, balls: 0 };
      }

      row.balls.forEach(ballCode => {
        const p = parseBall(ballCode);
        if (!p || p.type === "unknown") return;

        score += p.runs;
        if (p.wkt) {
          wkts += 1;
        }

        // Tally Extras
        if (p.type === "wd") extras.wd += p.runs;
        if (p.type === "nb") extras.nb += p.runs;
        if (p.type === "b") extras.b += p.runs;
        if (p.type === "lb") extras.lb += p.runs;

        // Tally Bowlers
        if (row.bowler) {
          const stats = bowlerStats[row.bowler];
          if (p.chargeBowler) {
            stats.runs += p.runs;
          }
          if (p.wkt) {
            stats.wickets += 1;
          }
          if (p.type !== "wd" && p.type !== "nb") {
            stats.balls += 1;
          }
        }

        // Tally Batters
        if (activeStriker) {
          if (!batterStats[activeStriker]) {
            batterStats[activeStriker] = { runs: 0, balls: 0 };
          }
          const stats = batterStats[activeStriker];
          if (p.creditBatter) {
            stats.runs += p.runs;
          }
          if (p.type !== "wd" && p.type !== "nb") {
            stats.balls += 1;
          }
        }

        // Strike Swap logic for singles/threes
        if ((p.type === "runs" || p.type === "b" || p.type === "lb") && (p.runs % 2 === 1)) {
          const temp = activeStriker;
          activeStriker = activeNonStriker;
          activeNonStriker = temp;
        }
      });
    });

    return { score, wkts, extras, bowlerStats, batterStats };
  };

  const totals = calculateTotals();

  // Export Cheat Sheet as a Raw Text report
  const handleExportText = () => {
    let report = `=== KODURU EVENING CRICKET CLUB ===\n`;
    report += `Ground-side Cheat Sheet Report\n`;
    report += `Batting Team: ${battingSideName} | Bowling Team: ${bowlingSideName}\n`;
    report += `Overs Played: ${oversCount}\n\n`;

    rows.forEach((r, idx) => {
      report += `Over ${idx + 1} | Bowler: ${r.bowler || "-"} | Batters: ${r.striker || "-"} & ${r.nonStriker || "-"} | Balls: ${r.balls.map(b => b || ".").join(" ")}\n`;
    });

    report += `\n--- MATCH STATS SUMMARIES ---\n`;
    report += `Total Score: ${totals.score}/${totals.wkts} in ${oversCount} overs\n`;
    report += `Extras: ${totals.extras.wd + totals.extras.nb + totals.extras.b + totals.extras.lb} (Wd: ${totals.extras.wd}, Nb: ${totals.extras.nb}, B: ${totals.extras.b}, Lb: ${totals.extras.lb})\n\n`;

    report += `Batting Performance Tally:\n`;
    Object.entries(totals.batterStats).forEach(([name, b]) => {
      const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0";
      report += `- ${name}: ${b.runs} runs off ${b.balls} balls (S/R: ${sr})\n`;
    });

    report += `\nBowling Figures Tally:\n`;
    Object.entries(totals.bowlerStats).forEach(([name, b]) => {
      const ov = `${Math.floor(b.balls / 6)}.${b.balls % 6}`;
      const econ = b.balls > 0 ? (b.runs / (b.balls / 6)).toFixed(2) : "0.00";
      report += `- ${name}: ${ov} ov, ${b.runs} runs, ${b.wickets} wkts (Econ: ${econ})\n`;
    });

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kecc-cheatsheet-${Date.now()}.txt`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-board-light p-5 rounded-xl border border-tan/15 shadow-lg">
        <h2 className="font-display text-2xl font-bold uppercase text-tan flex items-center gap-1.5 border-b border-tan/10 pb-2.5 mb-3">
          <ClipboardSignature className="w-5 h-5 text-tan" /> Pitch-side Cheat Sheet
        </h2>
        <p className="text-xs text-chalk-dim leading-relaxed">
           واقف / Standard paper scoresheet replacement. Tap directly in the ball boxes as balls are bowled. 
          Use standard codes below to automatically compute bowler and batsman statistics.
        </p>

        {/* Short-codes Legend */}
        <div className="mt-4 p-3.5 bg-board/40 rounded-lg border border-tan/10 text-[11px] text-chalk-dim grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div><strong className="text-chalk font-mono">0 - 6</strong>: runs off bat</div>
          <div><strong className="text-rose-400 font-mono">W</strong>: wicket fall</div>
          <div><strong className="text-light-amber font-mono">wd / wd2</strong>: wides</div>
          <div><strong className="text-tan font-mono">b2 / lb1</strong>: byes / leg byes</div>
        </div>
      </div>

      {/* Generator Inputs */}
      <div className="bg-board-light p-4 rounded-xl border border-tan/10 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-chalk-dim mb-1 font-mono">Total Overs</label>
            <input
              type="number"
              min="1"
              max="20"
              value={oversCount}
              onChange={e => setOversCount(Math.max(1, parseInt(e.target.value) || 8))}
              className="w-full bg-white text-chalk px-3 py-1.5 border border-tan/20 rounded text-xs outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-chalk-dim mb-1 font-mono">Batting Team</label>
            <input
              type="text"
              value={battingSideName}
              onChange={e => setBattingSideName(e.target.value)}
              className="w-full bg-white text-chalk px-3 py-1.5 border border-tan/20 rounded text-xs outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-chalk-dim mb-1 font-mono">Bowling Team</label>
            <input
              type="text"
              value={bowlingSideName}
              onChange={e => setBowlingSideName(e.target.value)}
              className="w-full bg-white text-chalk px-3 py-1.5 border border-tan/20 rounded text-xs outline-none"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={handleGenerate}
              className="flex-1 py-1.5 bg-tan hover:bg-emerald-800 text-white font-bold text-xs uppercase rounded transition cursor-pointer"
            >
              Generate Grid
            </button>
            {isGenerated && (
              <button
                onClick={handleClear}
                className="p-1.5 bg-turf hover:bg-rose-50 text-chalk hover:text-rose-600 border border-transparent hover:border-rose-100 rounded transition cursor-pointer"
                title="Reset Sheet"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GRID DISPLAY */}
      {isGenerated ? (
        <div className="space-y-6 animate-fadeIn">
          {/* Scrollable grid sheets */}
          <div className="overflow-x-auto bg-white rounded-xl border border-tan/15 shadow-2xl">
            <table className="w-full min-width-[840px] text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="bg-turf text-emerald-950 border-b border-tan/20 text-[10px] uppercase font-bold">
                  <th className="p-2.5 text-center w-12">Over</th>
                  <th className="p-2.5 w-36">Bowler</th>
                  <th className="p-2.5 w-32">Non-Striker</th>
                  <th className="p-2.5 w-32">Striker</th>
                  <th className="p-2.5 text-center" colSpan={6}>Balls (1 to 6)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tan/5">
                {rows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-emerald-50/30 transition">
                    <td className="p-2.5 text-center font-bold text-emerald-800 text-sm">
                      {ri + 1}
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        placeholder="Select Bowler"
                        value={row.bowler}
                        onChange={e => handleMetaChange(ri, "bowler", e.target.value)}
                        className="w-full bg-white border border-tan/15 text-chalk rounded px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                        list="bowler-suggestions"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        placeholder="Non-Striker"
                        value={row.nonStriker}
                        onChange={e => handleMetaChange(ri, "nonStriker", e.target.value)}
                        className="w-full bg-white border border-tan/15 text-chalk rounded px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                        list="player-suggestions"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        placeholder="Striker"
                        value={row.striker}
                        onChange={e => handleMetaChange(ri, "striker", e.target.value)}
                        className="w-full bg-white border border-tan/15 text-chalk rounded px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                        list="player-suggestions"
                      />
                    </td>
                    {row.balls.map((b, bi) => (
                      <td key={bi} className="p-2 text-center w-12">
                        <input
                          type="text"
                          maxLength={3}
                          value={b}
                          onChange={e => handleCellChange(ri, bi, e.target.value)}
                          className="w-8 h-8 bg-white text-center text-chalk border border-tan/25 rounded text-xs font-bold outline-none focus:ring-1 focus:ring-emerald-500 uppercase"
                          placeholder="-"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Suggestions lists */}
            <datalist id="player-suggestions">
              {players.map(p => <option key={p.id} value={p.name} />)}
            </datalist>
            <datalist id="bowler-suggestions">
              {players.map(p => <option key={p.id} value={p.name} />)}
            </datalist>
          </div>

          {/* CALCULATED OUTPUT STATISTICS */}
          <div className="bg-board-light p-5 rounded-xl border border-tan/15 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-tan/10 pb-3">
              <div>
                <span className="text-[10px] text-chalk-dim font-mono uppercase tracking-widest">Calculated Pitch Totals</span>
                <div className="font-display text-4xl font-bold text-emerald-800 mt-1">
                  {totals.score}<span className="text-xl text-chalk-dim">/{totals.wkts}</span>
                  <span className="text-xs text-chalk-dim font-sans font-normal ml-2">in {oversCount} overs</span>
                </div>
                <div className="text-[10px] text-chalk-dim mt-0.5 font-mono">
                  Extras: {totals.extras.wd + totals.extras.nb + totals.extras.b + totals.extras.lb} (wd: {totals.extras.wd}, nb: {totals.extras.nb}, b: {totals.extras.b}, lb: {totals.extras.lb})
                </div>
              </div>

              <button
                onClick={handleExportText}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent border border-emerald-300 text-emerald-800 hover:bg-emerald-50 rounded-lg text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Scorecard
              </button>
            </div>

            {/* Batsmen & Bowlers Summaries grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Batting Tally */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-tan uppercase tracking-wider font-mono">Batting Tallies</div>
                {Object.keys(totals.batterStats).length > 0 ? (
                  <div className="overflow-x-auto rounded border border-tan/10">
                    <table className="w-full text-[11px] text-left">
                      <thead>
                        <tr className="bg-turf text-emerald-950 border-b border-tan/15">
                          <th className="p-2">Batter</th>
                          <th className="p-2 text-right">Runs</th>
                          <th className="p-2 text-right">Balls</th>
                          <th className="p-2 text-right">S/R</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-tan/5">
                        {Object.entries(totals.batterStats).map(([name, b]) => {
                          const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0";
                          return (
                            <tr key={name} className="hover:bg-emerald-50/40 transition">
                              <td className="p-2 font-bold text-chalk">{name}</td>
                              <td className="p-2 text-right font-semibold text-emerald-700">{b.runs}</td>
                              <td className="p-2 text-right font-mono text-chalk-dim">{b.balls}</td>
                              <td className="p-2 text-right font-mono text-chalk-dim">{sr}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 bg-turf-dark/40 border border-dashed border-tan/10 rounded text-center text-xs text-chalk-dim italic">
                    Enter striker names and runs to generate individual tallies.
                  </div>
                )}
              </div>

              {/* Bowling Tally */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-tan uppercase tracking-wider font-mono">Bowling Tallies</div>
                {Object.keys(totals.bowlerStats).length > 0 ? (
                  <div className="overflow-x-auto rounded border border-tan/10">
                    <table className="w-full text-[11px] text-left">
                      <thead>
                        <tr className="bg-turf text-emerald-950 border-b border-tan/15">
                          <th className="p-2">Bowler</th>
                          <th className="p-2 text-right">Overs</th>
                          <th className="p-2 text-right">Runs</th>
                          <th className="p-2 text-right">Wickets</th>
                          <th className="p-2 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-tan/5">
                        {Object.entries(totals.bowlerStats).map(([name, b]) => {
                          const ov = `${Math.floor(b.balls / 6)}.${b.balls % 6}`;
                          const econ = b.balls > 0 ? (b.runs / (b.balls / 6)).toFixed(2) : "0.00";
                          return (
                            <tr key={name} className="hover:bg-emerald-50/40 transition">
                              <td className="p-2 font-bold text-chalk">{name}</td>
                              <td className="p-2 text-right font-mono text-chalk-dim">{ov}</td>
                              <td className="p-2 text-right font-semibold text-chalk">{b.runs}</td>
                              <td className="p-2 text-right font-bold text-rose-600">{b.wickets}</td>
                              <td className="p-2 text-right font-mono text-chalk-dim">{econ}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 bg-turf-dark/40 border border-dashed border-tan/10 rounded text-center text-xs text-chalk-dim italic">
                    Enter bowler names and deliveries to generate bowling analysis.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-board-light p-12 rounded-xl border border-dashed border-tan/15 text-center text-chalk-dim">
          <ClipboardSignature className="w-12 h-12 mx-auto text-chalk-dim mb-2" />
          <p className="text-sm font-semibold">Ready to record live on the boundary line?</p>
          <p className="text-xs text-chalk-dim mt-1">Select your overs limit above and generate the interactive scorecard grid.</p>
          <button
            onClick={handleGenerate}
            className="mt-4 px-4 py-2 bg-tan hover:bg-emerald-800 text-white font-bold text-xs uppercase rounded transition cursor-pointer"
          >
            Create Roster Grid
          </button>
        </div>
      )}
    </div>
  );
}
