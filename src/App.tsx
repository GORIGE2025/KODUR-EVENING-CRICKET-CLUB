import React, { useState, useEffect } from "react";
import { Player, Match, Scorecard, MatchStatus } from "./types";
import { INITIAL_PLAYERS, INITIAL_MATCHES, DEMO_SCORECARD } from "./data";
import StatsOverview from "./components/StatsOverview";
import PlayerManager from "./components/PlayerManager";
import MatchScheduler from "./components/MatchScheduler";
import LiveScorer from "./components/LiveScorer";
import CheatSheet from "./components/CheatSheet";
import ScorecardView from "./components/ScorecardView";
import CostControlCenter from "./components/CostControlCenter";
import { 
  Trophy, 
  Calendar, 
  Users, 
  Tv, 
  ClipboardSignature, 
  History, 
  Home, 
  Clock, 
  PhoneCall,
  ShieldAlert,
  DollarSign
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  
  // Billing Plan states & Cost Limit Center State
  const [plan, setPlan] = useState<"free" | "cost-based">("free");
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);
  
  // Roster, scheduled matches, and scorecard histories loaded from LocalStorage
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [scorecards, setScorecards] = useState<Scorecard[]>([]);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [selectedScorecardId, setSelectedScorecardId] = useState<string | null>(null);

  // Field Clock simulation
  const [clockTime, setClockTime] = useState<string>("");

  useEffect(() => {
    // Sync field clock
    const updateClock = () => {
      const now = new Date();
      setClockTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load state on mount
  useEffect(() => {
    const storedPlayers = localStorage.getItem("kecc_players");
    const storedMatches = localStorage.getItem("kecc_matches");
    const storedScorecards = localStorage.getItem("kecc_scorecards");
    const storedPlan = localStorage.getItem("kecc_plan");

    if (storedPlan === "cost-based") {
      setPlan("cost-based");
    } else {
      setPlan("free");
    }

    if (storedPlayers) {
      setPlayers(JSON.parse(storedPlayers));
    } else {
      setPlayers(INITIAL_PLAYERS);
      localStorage.setItem("kecc_players", JSON.stringify(INITIAL_PLAYERS));
    }

    if (storedMatches) {
      setMatches(JSON.parse(storedMatches));
    } else {
      setMatches(INITIAL_MATCHES);
      localStorage.setItem("kecc_matches", JSON.stringify(INITIAL_MATCHES));
    }

    if (storedScorecards) {
      setScorecards(JSON.parse(storedScorecards));
    } else {
      const initialCards = [(DEMO_SCORECARD as any) as Scorecard];
      setScorecards(initialCards);
      localStorage.setItem("kecc_scorecards", JSON.stringify(initialCards));
    }
  }, []);

  // Helpers to update LocalStorage on state change
  const updatePlayersState = (newPlayers: Player[]) => {
    setPlayers(newPlayers);
    localStorage.setItem("kecc_players", JSON.stringify(newPlayers));
  };

  const updateMatchesState = (newMatches: Match[]) => {
    setMatches(newMatches);
    localStorage.setItem("kecc_matches", JSON.stringify(newMatches));
  };

  const updateScorecardsState = (newCards: Scorecard[]) => {
    setScorecards(newCards);
    localStorage.setItem("kecc_scorecards", JSON.stringify(newCards));
  };

  const updatePlanState = (newPlan: "free" | "cost-based") => {
    setPlan(newPlan);
    localStorage.setItem("kecc_plan", newPlan);
  };

  // --- ACTIONS HANDLERS ---
  
  // Add registered player
  const handleAddPlayer = (p: Player) => {
    updatePlayersState([...players, p]);
  };

  const handleBulkAddPlayers = (newPlayers: Player[], replace: boolean) => {
    if (replace) {
      updatePlayersState(newPlayers);
    } else {
      const existingNames = new Set(players.map(p => p.name.toLowerCase()));
      const filtered = newPlayers.filter(p => !existingNames.has(p.name.toLowerCase()));
      updatePlayersState([...players, ...filtered]);
    }
  };

  // Modify stats/availability
  const handleUpdatePlayer = (p: Player) => {
    const updated = players.map(item => item.id === p.id ? p : item);
    updatePlayersState(updated);
  };

  // Remove player
  const handleDeletePlayer = (id: string) => {
    if (!window.confirm("Are you sure you want to remove this player from the club roster?")) return;
    updatePlayersState(players.filter(p => p.id !== id));
  };

  // Schedule Match
  const handleAddMatch = (m: Match) => {
    updateMatchesState([...matches, m]);
  };

  const handleBulkAddMatches = (newMatches: Match[], replace: boolean) => {
    if (replace) {
      updateMatchesState(newMatches);
    } else {
      const existingIds = new Set(matches.map(m => m.id));
      const filtered = newMatches.filter(m => !existingIds.has(m.id));
      updateMatchesState([...matches, ...filtered]);
    }
  };

  // Remove Scheduled Match
  const handleDeleteMatch = (id: string) => {
    if (!window.confirm("Are you sure you want to cancel and delete this match fixture?")) return;
    updateMatchesState(matches.filter(m => m.id !== id));
  };

  // Launch Active Match Live Scorer
  const handleStartMatch = (m: Match) => {
    // Update match status to live
    const updatedMatches = matches.map(item => {
      if (item.id === m.id) {
        return { ...item, status: MatchStatus.LIVE };
      }
      // Guarantee only one match is active at a time
      if (item.status === MatchStatus.LIVE) {
        return { ...item, status: MatchStatus.SCHEDULED };
      }
      return item;
    });
    
    updateMatchesState(updatedMatches);
    setActiveMatch({ ...m, status: MatchStatus.LIVE });
    setActiveTab("live");
  };

  // Save live scored card to history on completion
  const handleFinishMatch = (card: Scorecard) => {
    // 1. Save scorecard
    const updatedCards = [card, ...scorecards];
    updateScorecardsState(updatedCards);
    setSelectedScorecardId(card.id);

    // 2. Mark match as completed
    const updatedMatches = matches.map(m => {
      if (m.id === card.matchId) {
        return {
          ...m,
          status: MatchStatus.COMPLETED,
          result: card.result,
          scorecardId: card.id
        };
      }
      return m;
    });
    updateMatchesState(updatedMatches);

    // 3. Update player statistics based on the live scorecard
    const playerUpdateMap = { ...players.reduce((acc, p) => ({ ...acc, [p.name]: p }), {} as { [name: string]: Player }) };

    // Update Batsmen
    card.inn1.battingOrder.concat(card.inn2?.battingOrder || []).forEach(b => {
      if (b.batted && playerUpdateMap[b.name]) {
        const p = playerUpdateMap[b.name];
        p.matchesPlayed += 1;
        p.runsScored += b.runs;
        if (b.runs > p.highestScore) p.highestScore = b.runs;
      }
    });

    // Update Bowlers
    Object.values(card.inn1.bowlers).concat(Object.values(card.inn2?.bowlers || [])).forEach(bw => {
      if ((bw.overs > 0 || bw.runs > 0) && playerUpdateMap[bw.name]) {
        const p = playerUpdateMap[bw.name];
        p.wicketsTaken += bw.wkts;
        // If they didn't bat, we still increment matches played for bowling
        const faced = card.inn1.battingOrder.concat(card.inn2?.battingOrder || []).find(bat => bat.name === bw.name);
        if (!faced) {
          p.matchesPlayed += 1;
        }
      }
    });

    updatePlayersState(Object.values(playerUpdateMap));

    // Reset active states & Route to scorecard
    setActiveMatch(null);
    setActiveTab("scorecard");
  };

  const handleExitScorer = () => {
    if (activeMatch && !window.confirm("Exit the live scoring portal? This will pause current scoreboard state.")) return;
    setActiveMatch(null);
    setActiveTab("overview");
  };

  const handleClearHistory = () => {
    if (!window.confirm("Are you sure you want to clear all historically saved scorecards? This reset matches to default demo.")) return;
    updateScorecardsState([]);
    setSelectedScorecardId(null);
  };

  return (
    <div className="min-h-screen bg-turf-dark text-chalk font-sans flex flex-col justify-between">
      {/* Brand Header & Pitch-side Clock */}
      <header className="bg-board px-4 py-4 sm:px-8 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-white uppercase leading-none m-0">
                Koduru Evening <span className="text-emerald-300">Cricket Club</span>
              </h1>
            </div>
            <p className="text-[10px] sm:text-xs text-emerald-200 tracking-wider uppercase mt-1">
              MPPS Kondaiahgaripalli Ground Portal · Local Ground Scorecard Tracker
            </p>
          </div>

          {/* Status & Quota panels row */}
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {/* Active scoreboard status panel */}
            <div className="bg-emerald-800/40 border border-emerald-700/50 rounded-xl px-4 py-2 flex items-center gap-4 shadow-inner min-w-[210px] justify-between">
              <div className="text-left">
                <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-widest block font-mono">
                  Field Status
                </span>
                <span className="text-xs font-semibold text-white">
                  {activeMatch ? "LIVE MATCH RUNNING" : "STANDBY"}
                </span>
              </div>
              <div className="text-right font-mono text-emerald-200 text-lg font-bold flex items-center gap-1.5 leading-none">
                <Clock className="w-4 h-4 text-emerald-300" />
                {clockTime || "--:--:--"}
              </div>
            </div>

            {/* Quota & Billing Monitor Indicator */}
            <button
              onClick={() => setIsCostModalOpen(true)}
              className={`border rounded-xl px-4 py-2 flex items-center gap-3 shadow-inner transition cursor-pointer select-none text-left min-w-[170px] ${
                plan === "free" && (players.length > 16 || matches.length > 4 || scorecards.length > 2)
                  ? "bg-rose-950/40 border-rose-500/80 animate-pulse hover:bg-rose-900/40"
                  : plan === "cost-based"
                    ? "bg-amber-950/30 border-amber-600/70 hover:bg-amber-900/20"
                    : "bg-emerald-850/30 border-emerald-700/40 hover:bg-emerald-800/20 text-emerald-200"
              }`}
            >
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-widest block font-mono leading-tight ${
                  plan === "free" && (players.length > 16 || matches.length > 4 || scorecards.length > 2) 
                    ? "text-rose-400" 
                    : plan === "cost-based" 
                      ? "text-amber-400 animate-pulse" 
                      : "text-emerald-400"
                }`}>
                  Subscription Guard
                </span>
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  {plan === "free" && (players.length > 16 || matches.length > 4 || scorecards.length > 2) ? (
                    <span className="flex items-center gap-1 text-rose-400">🚨 ALARM RED</span>
                  ) : plan === "cost-based" ? (
                    <span className="flex items-center gap-1 text-amber-300 font-black">💲 COST PLAN active</span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-300">🛡️ FREE ACTIVE</span>
                  )}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Dynamic Navigation Tabs Row */}
        <nav className="max-w-7xl mx-auto flex gap-1 mt-5 overflow-x-auto pb-1 border-b border-white/10">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              activeTab === "overview" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Home className="w-3.5 h-3.5" /> Overview
          </button>

          <button
            onClick={() => setActiveTab("players")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              activeTab === "players" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Squads
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              activeTab === "schedule" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> Scheduler
          </button>

          <button
            onClick={() => setActiveTab("live")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer relative ${
              activeTab === "live" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Tv className="w-3.5 h-3.5" /> Live Scorer
            {activeMatch && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white animate-pulse"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("cheatsheet")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              activeTab === "cheatsheet" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <ClipboardSignature className="w-3.5 h-3.5" /> Boundary Sheet
          </button>

          <button
            onClick={() => setActiveTab("scorecard")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-t-lg font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
              activeTab === "scorecard" 
                ? "bg-emerald-800 text-white border-b-3 border-emerald-400" 
                : "text-emerald-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <History className="w-3.5 h-3.5" /> Scorecards
          </button>
        </nav>
      </header>

      {/* Main Panel Body */}
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-8 flex-1">
        {activeTab === "overview" && (
          <StatsOverview 
            players={players}
            matches={matches}
            onSelectTab={setActiveTab}
            onStartMatch={handleStartMatch}
          />
        )}

        {activeTab === "players" && (
          <PlayerManager 
            players={players}
            onAddPlayer={handleAddPlayer}
            onUpdatePlayer={handleUpdatePlayer}
            onDeletePlayer={handleDeletePlayer}
            onBulkAddPlayers={handleBulkAddPlayers}
          />
        )}

        {activeTab === "schedule" && (
          <MatchScheduler 
            matches={matches}
            players={players}
            onAddMatch={handleAddMatch}
            onDeleteMatch={handleDeleteMatch}
            onStartMatch={handleStartMatch}
            onBulkAddMatches={handleBulkAddMatches}
          />
        )}

        {activeTab === "live" && (
          <LiveScorer 
            activeMatch={activeMatch}
            players={players}
            onFinishMatch={handleFinishMatch}
            onExitScorer={handleExitScorer}
          />
        )}

        {activeTab === "cheatsheet" && (
          <CheatSheet 
            players={players}
          />
        )}

        {activeTab === "scorecard" && (
          <ScorecardView 
            scorecards={scorecards}
            selectedScorecardId={selectedScorecardId}
            onSelectScorecard={setSelectedScorecardId}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Footer information */}
      <footer className="bg-board text-center text-xs text-chalk-dim py-5 border-t border-tan/10 tracking-wide mt-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            Built with care for the <span className="text-tan font-bold">Koduru Evening Ground crew</span> · MPPS Ground, Koduru
          </div>
          <div className="flex items-center gap-4">
            <span>Offline-first database state synced to localStorage</span>
            <span className="text-tan">•</span>
            <span>Version 1.4.1</span>
          </div>
        </div>
      </footer>

      {/* Cost & Subscription Control Center Portal */}
      <CostControlCenter
        players={players}
        matches={matches}
        scorecards={scorecards}
        plan={plan}
        setPlan={updatePlanState}
        isOpen={isCostModalOpen}
        onClose={() => setIsCostModalOpen(false)}
      />
    </div>
  );
}
