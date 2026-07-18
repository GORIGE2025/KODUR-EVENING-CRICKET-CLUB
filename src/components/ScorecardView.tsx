import React from "react";
import { Scorecard, InningsState, BatterInnings, BowlerInnings } from "../types";
import { 
  Trophy, 
  MapPin, 
  Calendar, 
  Clock, 
  Download, 
  Share2, 
  ChevronRight, 
  Flame, 
  Info, 
  Activity, 
  History,
  Copy,
  Check,
  Image as ImageIcon,
  X
} from "lucide-react";

interface ScorecardViewProps {
  scorecards: Scorecard[];
  selectedScorecardId: string | null;
  onSelectScorecard: (id: string) => void;
  onSaveScorecard?: (card: Scorecard) => void;
  onClearHistory?: () => void;
}

export default function ScorecardView({ 
  scorecards, 
  selectedScorecardId, 
  onSelectScorecard,
  onClearHistory
}: ScorecardViewProps) {
  
  const activeCard = scorecards.find(s => s.id === selectedScorecardId) || scorecards[0];

  const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);
  const [shareText, setShareText] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const getTopPerformers = (inn: InningsState) => {
    const activeBatters = inn.battingOrder.filter(b => b.batted || b.runs > 0);
    let topBatter = null;
    if (activeBatters.length > 0) {
      topBatter = activeBatters.reduce((max, b) => b.runs > max.runs ? b : max, activeBatters[0]);
    }

    const activeBowlers = Object.values(inn.bowlers).filter(bw => bw.overs > 0 || bw.runs > 0);
    let topBowler = null;
    if (activeBowlers.length > 0) {
      topBowler = activeBowlers.reduce((max, bw) => {
        if (bw.wkts > max.wkts) return bw;
        if (bw.wkts === max.wkts && bw.runs < max.runs) return bw;
        return max;
      }, activeBowlers[0]);
    }

    return { topBatter, topBowler };
  };

  const handleOpenShareModal = (card: Scorecard) => {
    const { topBatter: tb1, topBowler: tbow1 } = getTopPerformers(card.inn1);
    const { topBatter: tb2, topBowler: tbow2 } = card.inn2 ? getTopPerformers(card.inn2) : { topBatter: null, topBowler: null };

    let text = `🏏 *KODURU EVENING CRICKET CLUB* 🏆\n`;
    text += `🔥 Match Result: *${card.result}*\n\n`;
    text += `📍 *Venue:* ${card.venue}\n`;
    text += `📅 *Date:* ${card.date}  |  🏏 *Overs:* ${card.overs} overs\n\n`;

    text += `🔵 *${card.inn1.battingTeam} (Innings 1):*\n`;
    text += `👉 *Score:* ${card.inn1.score}/${card.inn1.wkts} (${card.inn1.oversDone}.${card.inn1.ballInOver} Ovs)\n`;
    if (tb1) {
      text += `⭐ *Top Batter:* ${tb1.name} (${tb1.runs} runs, ${tb1.balls} balls)\n`;
    }
    if (tbow1) {
      const econ = tbow1.overs > 0 ? (tbow1.runs / tbow1.overs).toFixed(2) : "0.00";
      text += `⭐ *Top Bowler:* ${tbow1.name} (${tbow1.wkts} wkts for ${tbow1.runs} runs, Econ: ${econ})\n`;
    }
    text += `\n`;

    if (card.inn2) {
      text += `🟢 *${card.inn2.battingTeam} (Innings 2):*\n`;
      text += `👉 *Score:* ${card.inn2.score}/${card.inn2.wkts} (${card.inn2.oversDone}.${card.inn2.ballInOver} Ovs)\n`;
      if (tb2) {
        text += `⭐ *Top Batter:* ${tb2.name} (${tb2.runs} runs, ${tb2.balls} balls)\n`;
      }
      if (tbow2) {
        const econ = tbow2.overs > 0 ? (tbow2.runs / tbow2.overs).toFixed(2) : "0.00";
        text += `⭐ *Top Bowler:* ${tbow2.name} (${tbow2.wkts} wkts for ${tbow2.runs} runs, Econ: ${econ})\n`;
      }
      text += `\n`;
    }

    text += `📊 Generated with KECC Scorer App\n`;
    text += `#cricket #koduru #matchresult #kecc`;

    setShareText(text);
    setIsShareModalOpen(true);
    setCopied(false);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWebShare = async (card: Scorecard) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: card.title,
          text: shareText,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      handleCopyToClipboard();
    }
  };

  const handleExportImage = (card: Scorecard) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw high quality background gradient (deep emerald theme)
    const grad = ctx.createLinearGradient(0, 0, 1000, 1000);
    grad.addColorStop(0, "#022c22"); // Deep emerald
    grad.addColorStop(0.5, "#064e3b"); // Turf green
    grad.addColorStop(1, "#022c22"); // Deep emerald
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1000, 1000);

    // Draw grid overlay/diagonal stripes
    ctx.strokeStyle = "rgba(16, 185, 129, 0.08)";
    ctx.lineWidth = 15;
    for (let i = -500; i < 1500; i += 80) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 500, 1000);
      ctx.stroke();
    }

    // Draw gold borders
    ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 940, 940);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
    ctx.lineWidth = 4;
    // Top-left corner
    ctx.beginPath(); ctx.moveTo(25, 60); ctx.lineTo(25, 25); ctx.lineTo(60, 25); ctx.stroke();
    // Top-right corner
    ctx.beginPath(); ctx.moveTo(975, 60); ctx.lineTo(975, 25); ctx.lineTo(940, 25); ctx.stroke();
    // Bottom-left corner
    ctx.beginPath(); ctx.moveTo(25, 940); ctx.lineTo(25, 975); ctx.lineTo(60, 975); ctx.stroke();
    // Bottom-right corner
    ctx.beginPath(); ctx.moveTo(975, 940); ctx.lineTo(975, 975); ctx.lineTo(940, 975); ctx.stroke();

    // Draw vector Gold Trophy
    ctx.save();
    ctx.translate(500, 95);
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    
    // Cup shape
    ctx.beginPath();
    ctx.moveTo(-15, -20);
    ctx.quadraticCurveTo(-15, 5, 0, 15);
    ctx.quadraticCurveTo(15, 5, 15, -20);
    ctx.closePath();
    ctx.fill();

    // Stem & Base
    ctx.beginPath();
    ctx.moveTo(-4, 15);
    ctx.lineTo(-4, 25);
    ctx.lineTo(-12, 25);
    ctx.lineTo(-12, 29);
    ctx.lineTo(12, 29);
    ctx.lineTo(12, 25);
    ctx.lineTo(4, 25);
    ctx.lineTo(4, 15);
    ctx.closePath();
    ctx.fill();

    // Handles
    ctx.beginPath();
    ctx.arc(-17, -8, 8, -Math.PI / 2, Math.PI / 2, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17, -8, 8, -Math.PI / 2, Math.PI / 2, false);
    ctx.stroke();

    // Small star above trophy
    const drawStar = (cx: number, cy: number, spikes: number, outer: number, inner: number) => {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      let step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outer);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outer;
        y = cy + Math.sin(rot) * outer;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * inner;
        y = cy + Math.sin(rot) * inner;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outer);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    };
    drawStar(0, -35, 5, 7, 3);
    ctx.restore();

    // Header Texts
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px 'Inter', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.letterSpacing = "4px";
    ctx.fillText("KODURU EVENING CRICKET CLUB", 500, 160);

    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 32px 'Inter', system-ui, sans-serif";
    ctx.letterSpacing = "0px";
    ctx.fillText(card.title.toUpperCase(), 500, 210);

    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "500 15px 'Inter', system-ui, sans-serif";
    ctx.fillText(`📍 ${card.venue}   •   📅 ${card.date}   •   🏏 ${card.overs} OVERS MATCH`, 500, 250);

    const drawRoundRect = (c: CanvasRenderingContext2D, rx: number, ry: number, rw: number, rh: number, rr: number) => {
      c.beginPath();
      c.moveTo(rx + rr, ry);
      c.lineTo(rx + rw - rr, ry);
      c.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rr);
      c.lineTo(rx + rw, ry + rh - rr);
      c.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rr, ry + rh);
      c.lineTo(rx + rr, ry + rh);
      c.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rr);
      c.lineTo(rx, ry + rr);
      c.quadraticCurveTo(rx, ry, rx + rr, ry);
      c.closePath();
    };

    const drawInningsOnCanvas = (inn: InningsState, cx: number, cy: number, cw: number, ch: number, label: string) => {
      // Background card
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1;
      drawRoundRect(ctx, cx, cy, cw, ch, 16);
      ctx.fill();
      ctx.stroke();

      // Team Label
      ctx.textAlign = "left";
      ctx.fillStyle = "#fcd34d";
      ctx.font = "bold 18px 'Inter', system-ui, sans-serif";
      ctx.fillText(`${inn.battingTeam.toUpperCase()}  (${label})`, cx + 30, cy + 45);

      // Score Large
      ctx.textAlign = "right";
      ctx.fillStyle = "#34d399";
      ctx.font = "900 46px 'Inter', system-ui, sans-serif";
      ctx.fillText(`${inn.score}/${inn.wkts}`, cx + cw - 30, cy + 55);

      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.font = "500 14px 'Inter', system-ui, sans-serif";
      ctx.fillText(`(${inn.oversDone}.${inn.ballInOver} Ovs)`, cx + cw - 30, cy + 80);

      // Divider line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + 30, cy + 105);
      ctx.lineTo(cx + cw - 30, cy + 105);
      ctx.stroke();

      const { topBatter, topBowler } = getTopPerformers(inn);

      // Left column: Top Batter
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.font = "bold 11px 'Inter', system-ui, sans-serif";
      ctx.fillText("⭐ TOP BATTER", cx + 35, cy + 135);

      if (topBatter) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px 'Inter', system-ui, sans-serif";
        ctx.fillText(topBatter.name, cx + 35, cy + 165);

        ctx.fillStyle = "#34d399";
        ctx.font = "600 15px 'Inter', system-ui, sans-serif";
        const status = topBatter.out ? "Out" : "Not Out";
        ctx.fillText(`${topBatter.runs} runs off ${topBatter.balls} balls (${status})`, cx + 35, cy + 192);
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.font = "italic 14px 'Inter', system-ui, sans-serif";
        ctx.fillText("No batting stats", cx + 35, cy + 165);
      }

      // Right column: Top Bowler
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.font = "bold 11px 'Inter', system-ui, sans-serif";
      ctx.fillText("⭐ TOP BOWLER", cx + cw / 2 + 15, cy + 135);

      if (topBowler) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px 'Inter', system-ui, sans-serif";
        ctx.fillText(topBowler.name, cx + cw / 2 + 15, cy + 165);

        ctx.fillStyle = "#fca5a5";
        ctx.font = "600 15px 'Inter', system-ui, sans-serif";
        const econ = topBowler.overs > 0 ? (topBowler.runs / topBowler.overs).toFixed(2) : "0.00";
        ctx.fillText(`${topBowler.wkts} wkts for ${topBowler.runs} runs (Econ ${econ})`, cx + cw / 2 + 15, cy + 192);
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.font = "italic 14px 'Inter', system-ui, sans-serif";
        ctx.fillText("No bowling stats", cx + cw / 2 + 15, cy + 165);
      }
    };

    // Draw cards based on innings count
    if (card.inn2) {
      drawInningsOnCanvas(card.inn1, 70, 290, 860, 230, "Innings 1");
      drawInningsOnCanvas(card.inn2, 70, 540, 860, 230, "Innings 2");

      // Draw Result Banner at Y=790
      ctx.fillStyle = "#fbbf24";
      drawRoundRect(ctx, 70, 790, 860, 75, 12);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.fillStyle = "#064e3b";
      ctx.font = "bold 20px 'Inter', system-ui, sans-serif";
      ctx.fillText(`🏆  ${card.result.toUpperCase()}`, 500, 835);
    } else {
      // 1 Innings layout - expanded and centered
      drawInningsOnCanvas(card.inn1, 70, 310, 860, 290, "Innings 1");

      // Draw Result Banner at Y=640
      ctx.fillStyle = "#fbbf24";
      drawRoundRect(ctx, 70, 640, 860, 75, 12);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.fillStyle = "#064e3b";
      ctx.font = "bold 20px 'Inter', system-ui, sans-serif";
      ctx.fillText(`🏆  ${card.result.toUpperCase()}`, 500, 685);
    }

    // Branding Footer
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "italic 13px 'Inter', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Generated with Koduru Evening Cricket Club Digital Scorer Scorer • #Cricket", 500, 930);

    // Download PNG
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `kecc-card-${card.id}.png`;
      link.click();
    } catch (err) {
      console.error("Canvas export failed:", err);
    }
  };

  const handleExportText = (card: Scorecard) => {
    let report = `=== KODURU EVENING CRICKET CLUB ===\n`;
    report += `Match Report & Scorecard Summary\n`;
    report += `${card.title}\n`;
    report += `Date: ${card.date} | Venue: ${card.venue}\n`;
    report += `Overs: ${card.overs} overs per side\n`;
    report += `Result: ${card.result}\n\n`;

    const formatInnings = (inn: InningsState) => {
      let text = `--- ${inn.battingTeam} Innings ---\n`;
      text += `Score: ${inn.score}/${inn.wkts} (${inn.oversDone}.${inn.ballInOver} overs)\n\n`;
      
      text += `Batting Tallies:\n`;
      inn.battingOrder.filter(b => b.batted || b.runs > 0).forEach(b => {
        const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0";
        const status = b.out ? `(Dismissed: ${b.dismissal})` : `(Not Out)`;
        text += `- ${b.name}: ${b.runs} runs off ${b.balls} balls [4s: ${b.fours}, 6s: ${b.sixes}] ${status}\n`;
      });

      text += `\nBowling Figures:\n`;
      Object.values(inn.bowlers).filter(bw => bw.overs > 0 || bw.runs > 0).forEach(bw => {
        const econ = bw.overs > 0 ? (bw.runs / bw.overs).toFixed(2) : "0.00";
        text += `- ${bw.name}: ${bw.overs} ov, ${bw.runs} runs, ${bw.wkts} wkts (Econ: ${econ})\n`;
      });

      return text + "\n";
    };

    report += formatInnings(card.inn1);
    if (card.inn2) {
      report += formatInnings(card.inn2);
    }

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kecc-scorecard-${card.id}.txt`;
    link.click();
  };

  const renderBatterTable = (inn: InningsState) => {
    const activeBatters = inn.battingOrder.filter(b => b.batted || b.runs > 0);
    return (
      <div className="overflow-x-auto rounded-lg border border-tan/10 bg-white">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-turf text-emerald-900 border-b border-tan/15 uppercase text-[10px] font-bold">
              <th className="p-2.5">Batter</th>
              <th className="p-2.5 text-right">Runs</th>
              <th className="p-2.5 text-right">Balls</th>
              <th className="p-2.5 text-right">Fours</th>
              <th className="p-2.5 text-right">Sixes</th>
              <th className="p-2.5 text-right">SR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tan/5">
            {activeBatters.map((b, idx) => {
              const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0";
              return (
                <tr key={idx} className="hover:bg-emerald-50/50 transition">
                  <td className="p-2.5">
                    <div className="font-bold text-chalk">{b.name}</div>
                    <div className="text-[10px] text-chalk-dim italic">
                      {b.out ? b.dismissal : "not out"}
                    </div>
                  </td>
                  <td className="p-2.5 text-right font-semibold text-emerald-600 font-mono text-sm">{b.runs}</td>
                  <td className="p-2.5 text-right text-chalk font-mono">{b.balls}</td>
                  <td className="p-2.5 text-right text-chalk-dim font-mono">{b.fours}</td>
                  <td className="p-2.5 text-right text-chalk-dim font-mono">{b.sixes}</td>
                  <td className="p-2.5 text-right text-chalk-dim font-mono">{sr}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderBowlerTable = (inn: InningsState) => {
    const activeBowlers = Object.values(inn.bowlers).filter(bw => bw.overs > 0 || bw.runs > 0);
    return (
      <div className="overflow-x-auto rounded-lg border border-tan/10 bg-white">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-turf text-emerald-900 border-b border-tan/15 uppercase text-[10px] font-bold">
              <th className="p-2.5">Bowler</th>
              <th className="p-2.5 text-right">Overs</th>
              <th className="p-2.5 text-right">Runs</th>
              <th className="p-2.5 text-right">Wickets</th>
              <th className="p-2.5 text-right">Econ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tan/5">
            {activeBowlers.map((bw, idx) => {
              const econ = bw.overs > 0 ? (bw.runs / bw.overs).toFixed(2) : "0.00";
              return (
                <tr key={idx} className="hover:bg-emerald-50/50 transition">
                  <td className="p-2.5 font-bold text-chalk">{bw.name}</td>
                  <td className="p-2.5 text-right text-chalk font-mono">{bw.overs}</td>
                  <td className="p-2.5 text-right text-chalk font-mono">{bw.runs}</td>
                  <td className="p-2.5 text-right font-bold text-rose-600 font-mono text-sm">{bw.wkts}</td>
                  <td className="p-2.5 text-right text-chalk-dim font-mono">{econ}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  // Beautiful SVG Manhattan Over Chart
  const renderManhattanChart = (inn: InningsState) => {
    if (!inn.overHistory || inn.overHistory.length === 0) return null;
    
    const maxRunsInOver = Math.max(...inn.overHistory.map(o => o.runs), 6);
    const height = 120;
    const padding = 20;

    return (
      <div className="bg-turf-dark/50 rounded-xl border border-tan/10 p-4">
        <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-mono">
          <Activity className="w-4 h-4 text-emerald-700" /> Over-by-Over Runs Scored (Manhattan Chart)
        </h4>

        {/* Responsive flex box for bar graphs */}
        <div className="flex items-end justify-between gap-2.5 pt-4 border-b border-tan/20 h-32">
          {inn.overHistory.map((over, index) => {
            const barHeight = (over.runs / maxRunsInOver) * 100;
            return (
              <div key={index} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                {/* Over Stats Tooltip */}
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition duration-150 bg-emerald-950 text-emerald-200 border border-emerald-800 text-[10px] font-mono px-2 py-0.5 rounded shadow z-20 pointer-events-none whitespace-nowrap">
                  Over {over.overNum}: {over.runs} runs {over.wkt ? "• Wkt" : ""}
                </div>

                {/* Vertical Bar */}
                <div 
                  className={`w-full rounded-t transition-all duration-300 ${
                    over.wkt 
                      ? "bg-gradient-to-t from-rose-600 to-rose-400" 
                      : "bg-gradient-to-t from-emerald-700 to-emerald-500"
                  }`}
                  style={{ height: `${Math.max(barHeight, 6)}%` }}
                ></div>

                {/* Over labels */}
                <span className="text-[10px] font-mono text-chalk-dim mt-2 font-bold">{over.overNum}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Selector side panel & Scorecard view Split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Scorecard lists */}
        <div className="space-y-4 lg:col-span-1">
          <h3 className="font-display text-xl font-bold uppercase text-tan flex items-center gap-1.5">
            <History className="w-5 h-5 text-tan" /> Saved Games
          </h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {scorecards.map(s => (
              <button
                key={s.id}
                onClick={() => onSelectScorecard(s.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                  s.id === activeCard?.id 
                    ? "bg-gradient-to-r from-board-light to-turf-dark border-tan" 
                    : "bg-board-light border-tan/10 hover:border-tan/20"
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono text-chalk-dim">{s.date}</span>
                  <h4 className="font-semibold text-chalk text-sm mt-0.5 uppercase tracking-wide truncate">
                    vs {s.inn2?.battingTeam || "Opponent"}
                  </h4>
                  <div className="text-[10px] text-light-amber font-semibold mt-1 truncate">
                    🏆 {s.result}
                  </div>
                </div>
              </button>
            ))}

            {scorecards.length === 0 && (
              <div className="p-4 bg-board-light rounded-xl border border-dashed border-tan/10 text-center text-xs text-chalk-dim italic">
                No historic scorecards found. Score a game to save details here.
              </div>
            )}
          </div>

          {scorecards.length > 0 && onClearHistory && (
            <button
              onClick={onClearHistory}
              className="w-full py-1.5 bg-transparent border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-lg transition"
            >
              Clear Saved Scorecards
            </button>
          )}
        </div>

        {/* Detailed active scorecard card */}
        <div className="lg:col-span-3 space-y-6">
          {activeCard ? (
            <div className="space-y-6 animate-fadeIn">
              {/* Match Header */}
              <div className="bg-gradient-to-r from-board-light to-turf p-5 rounded-2xl border border-tan/15 shadow-xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-5">
                  <Trophy className="w-48 h-48 text-chalk" />
                </div>
                
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 bg-light-amber/15 text-light-amber border border-light-amber/20 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">
                      Scorecard Completed
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-chalk tracking-wide mt-2">
                      {activeCard.title}
                    </h2>
                    
                    <div className="flex flex-wrap items-center gap-4 text-xs text-chalk-dim mt-2.5 font-mono">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-tan" /> {activeCard.date}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-tan" /> {activeCard.venue}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-tan" /> {activeCard.overs} Overs Match</span>
                    </div>

                    <div className="mt-4 text-sm bg-emerald-50 border border-emerald-100 text-emerald-800 font-bold px-4 py-2 rounded-lg flex items-center gap-2 max-w-lg">
                      <Flame className="w-4 h-4 text-emerald-600" /> {activeCard.result}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 self-start sm:self-center">
                    <button
                      onClick={() => handleOpenShareModal(activeCard)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer shadow-sm"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Share Post
                    </button>

                    <button
                      onClick={() => handleExportImage(activeCard)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer shadow-sm"
                    >
                      <ImageIcon className="w-3.5 h-3.5" /> Export Graphic
                    </button>

                    <button
                      onClick={() => handleExportText(activeCard)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-tan hover:bg-emerald-800 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Text
                    </button>
                  </div>
                </div>
              </div>

              {/* Innings Details Container */}
              <div className="space-y-6">
                {/* Innings 1 Card */}
                <div className="bg-board-light p-5 rounded-2xl border border-tan/15 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b border-tan/10 pb-2.5">
                    <h3 className="font-display text-xl font-bold uppercase text-tan">
                      {activeCard.inn1.battingTeam} — Innings 1
                    </h3>
                    <div className="font-mono text-sm font-bold text-chalk">
                      {activeCard.inn1.score}/{activeCard.inn1.wkts} <span className="text-xs text-chalk-dim font-normal">({activeCard.inn1.oversDone}.{activeCard.inn1.ballInOver} ov)</span>
                    </div>
                  </div>
                  {renderBatterTable(activeCard.inn1)}
                  
                  <h4 className="text-xs font-bold text-tan uppercase tracking-wider font-mono pt-2">Bowling Figures</h4>
                  {renderBowlerTable(activeCard.inn1)}
                  
                  {renderManhattanChart(activeCard.inn1)}
                </div>

                {/* Innings 2 Card */}
                {activeCard.inn2 && (
                  <div className="bg-board-light p-5 rounded-2xl border border-tan/15 shadow-md space-y-4">
                    <div className="flex items-center justify-between border-b border-tan/10 pb-2.5">
                      <h3 className="font-display text-xl font-bold uppercase text-tan">
                        {activeCard.inn2.battingTeam} — Innings 2
                      </h3>
                      <div className="font-mono text-sm font-bold text-chalk">
                        {activeCard.inn2.score}/{activeCard.inn2.wkts} <span className="text-xs text-chalk-dim font-normal">({activeCard.inn2.oversDone}.{activeCard.inn2.ballInOver} ov)</span>
                      </div>
                    </div>
                    {renderBatterTable(activeCard.inn2)}
                    
                    <h4 className="text-xs font-bold text-tan uppercase tracking-wider font-mono pt-2">Bowling Figures</h4>
                    {renderBowlerTable(activeCard.inn2)}
                    
                    {renderManhattanChart(activeCard.inn2)}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-board-light p-12 rounded-xl border border-dashed border-tan/15 text-center text-chalk-dim">
              <Trophy className="w-12 h-12 mx-auto mb-2 text-chalk-dim" />
              <p className="text-sm">Select any completed match scorecard to review statistical highlights.</p>
            </div>
          )}
        </div>
      </div>

      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-sm animate-fadeIn">
          {/* Modal box */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-emerald-300" />
                <h3 className="font-bold text-xs tracking-wide uppercase font-mono">Social Share Preview</h3>
              </div>
              <button 
                onClick={() => setIsShareModalOpen(false)}
                className="text-white/80 hover:text-white hover:bg-emerald-600/35 p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <p className="text-xs text-emerald-800 font-medium bg-emerald-50 border border-emerald-100 p-3 rounded-lg leading-relaxed">
                Copy this formatted match report to post on your WhatsApp group, Twitter, Facebook, or Instagram! Emojis and formatting are ready to use.
              </p>

              <div className="relative">
                <textarea
                  readOnly
                  value={shareText}
                  className="w-full h-72 text-sm bg-slate-50 border border-slate-200 rounded-xl p-4 font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 border-t border-slate-100 p-4 flex gap-3">
              <button
                onClick={handleCopyToClipboard}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
                  copied
                    ? "bg-emerald-600 text-white border-none"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" /> Copied Post!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Message
                  </>
                )}
              </button>

              {typeof navigator !== "undefined" && navigator.share && (
                <button
                  onClick={() => activeCard && handleWebShare(activeCard)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> Share Direct
                </button>
              )}

              <button
                onClick={() => {
                  setIsShareModalOpen(false);
                  if (activeCard) handleExportImage(activeCard);
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
                title="Download formatted graphic card"
              >
                <ImageIcon className="w-4 h-4" /> Get Graphic
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
