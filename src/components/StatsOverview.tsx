import React from "react";
import { Player, Match, MatchStatus } from "../types";
import { 
  Trophy, 
  Calendar, 
  Users, 
  Activity, 
  Clock, 
  MapPin, 
  ChevronRight, 
  TrendingUp, 
  Play, 
  CheckCircle2 
} from "lucide-react";

interface StatsOverviewProps {
  players: Player[];
  matches: Match[];
  onSelectTab: (tab: string) => void;
  onStartMatch: (match: Match) => void;
}

export default function StatsOverview({ players, matches, onSelectTab, onStartMatch }: StatsOverviewProps) {
  // Aggregate statistics
  const totalMatches = matches.length;
  const completedMatches = matches.filter(m => m.status === MatchStatus.COMPLETED);
  const scheduledMatches = matches.filter(m => m.status === MatchStatus.SCHEDULED);
  const liveMatches = matches.filter(m => m.status === MatchStatus.LIVE);

  const availablePlayersCount = players.filter(p => p.availability === "Available").length;

  // Club totals
  const totalRuns = players.reduce((sum, p) => sum + p.runsScored, 0);
  const totalWickets = players.reduce((sum, p) => sum + p.wicketsTaken, 0);

  // Find the next scheduled match
  const nextMatch = scheduledMatches
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-board p-6 rounded-2xl border border-emerald-800 shadow-lg text-white">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-6">
          <Trophy className="w-64 h-64 text-emerald-300" />
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/50 text-emerald-200 text-xs font-bold tracking-wider uppercase mb-3 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Koduru Ground Crew Portal
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-white uppercase leading-none">
            Koduru Evening <span className="text-emerald-300">Cricket Club</span>
          </h1>
          <p className="text-emerald-100 text-sm max-w-xl mt-2 leading-relaxed">
            Welcome to the KECC center. Track scores, coordinate evening rosters at the MPPS ground, schedule weekly derbies, and check match analytics.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-board-light p-4 rounded-xl border border-tan/10 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-chalk-dim">Total Runs</span>
            <TrendingUp className="w-4 h-4 text-light-amber" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-light-amber">{totalRuns}</div>
            <div className="text-[11px] text-chalk-dim">All-time club runs</div>
          </div>
        </div>

        <div className="bg-board-light p-4 rounded-xl border border-tan/10 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-chalk-dim">Club Wickets</span>
            <Activity className="w-4 h-4 text-rope-red" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-rope-red">{totalWickets}</div>
            <div className="text-[11px] text-chalk-dim">Bowled/Caught/LBW</div>
          </div>
        </div>

        <div className="bg-board-light p-4 rounded-xl border border-tan/10 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-chalk-dim">Roster Size</span>
            <Users className="w-4 h-4 text-tan" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-chalk">{players.length}</div>
            <div className="text-[11px] text-chalk-dim">{availablePlayersCount} active & ready</div>
          </div>
        </div>

        <div className="bg-board-light p-4 rounded-xl border border-tan/10 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-chalk-dim">Match Record</span>
            <Trophy className="w-4 h-4 text-chalk-dim" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-chalk">
              {completedMatches.length} <span className="text-xs text-chalk-dim font-sans font-normal">played</span>
            </div>
            <div className="text-[11px] text-chalk-dim">{scheduledMatches.length} upcoming scheduled</div>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Match Column */}
        <div className="lg:col-span-2 space-y-6">
          {nextMatch ? (
            <div className="bg-board-light rounded-xl border border-tan/20 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-board-light to-turf-dark px-4 py-3 border-b border-tan/15 flex items-center justify-between">
                <span className="text-xs font-bold text-tan uppercase tracking-widest flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-light-amber" /> Next Scheduled Evening Match
                </span>
                <span className="text-[11px] bg-light-amber/10 text-light-amber border border-light-amber/20 px-2.5 py-0.5 rounded-full font-bold">
                  {nextMatch.overs} Overs
                </span>
              </div>
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-chalk-dim uppercase tracking-wider">VS OPPONENT</div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-chalk tracking-wide uppercase mt-1">
                      {nextMatch.opponent}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-chalk-dim mt-2">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-tan" /> {nextMatch.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-tan" /> {nextMatch.time}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-tan" /> {nextMatch.venue}</span>
                    </div>
                  </div>
                  
                  <div className="flex sm:flex-col gap-2">
                    <button
                      onClick={() => onStartMatch(nextMatch)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-board hover:bg-emerald-800 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" /> Start Live Score
                    </button>
                    <button
                      onClick={() => onSelectTab("players")}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-transparent hover:bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold rounded-lg text-xs transition cursor-pointer"
                    >
                      Check Availability
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-board-light p-6 rounded-xl border border-dashed border-tan/20 text-center">
              <Calendar className="w-10 h-10 text-chalk-dim mx-auto mb-2" />
              <h3 className="font-bold text-chalk text-sm">No Upcoming Matches Scheduled</h3>
              <p className="text-xs text-chalk-dim mt-1">Ready to book an evening derby at the Koduru ground?</p>
              <button
                onClick={() => onSelectTab("schedule")}
                className="mt-3 inline-flex items-center gap-1 text-xs text-tan font-bold hover:underline"
              >
                Schedule Match <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Recent Results */}
          <div className="bg-board-light p-5 rounded-xl border border-tan/10 shadow-lg">
            <div className="flex items-center justify-between mb-4 border-b border-tan/10 pb-3">
              <h2 className="font-display text-xl font-bold tracking-wider text-tan uppercase flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-tan" /> Recent Completed Match Scorecards
              </h2>
              <button
                onClick={() => onSelectTab("saved")}
                className="text-xs font-semibold text-chalk-dim hover:text-chalk transition"
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {matches.filter(m => m.status === MatchStatus.COMPLETED).length > 0 ? (
                matches
                  .filter(m => m.status === MatchStatus.COMPLETED)
                  .map(m => (
                    <div 
                      key={m.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-board/30 rounded-lg border border-tan/5 hover:border-tan/15 transition gap-3"
                    >
                      <div>
                        <div className="text-[11px] text-chalk-dim font-mono">{m.date} · {m.venue}</div>
                        <h4 className="font-semibold text-chalk text-sm mt-0.5">
                          KECC vs <span className="text-tan">{m.opponent}</span>
                        </h4>
                        <div className="text-xs text-light-amber font-semibold mt-1">
                          🏆 {m.result || "Completed"}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onSelectTab("scorecard");
                          // Scorecard selection can be routed or triggered in state
                        }}
                        className="inline-flex items-center justify-center px-3 py-1.5 bg-chalk/5 hover:bg-chalk/10 text-chalk border border-chalk/10 font-medium text-xs rounded-lg transition"
                      >
                        Scorecard <ChevronRight className="w-3 h-3 ml-1" />
                      </button>
                    </div>
                  ))
              ) : (
                <div className="text-center py-6 text-chalk-dim text-xs italic">
                  No completed matches recorded yet. Score a match to see results here!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links / Top Performers Panel */}
        <div className="space-y-6">
          <div className="bg-board-light p-5 rounded-xl border border-tan/10 shadow-lg">
            <h3 className="font-display text-xl font-bold tracking-wider text-tan uppercase border-b border-tan/10 pb-3 mb-4">
              🔥 KECC Top Batsmen
            </h3>
            <div className="space-y-3">
              {players
                .slice()
                .sort((a, b) => b.runsScored - a.runsScored)
                .slice(0, 3)
                .map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-board/25 rounded-lg border border-tan/5">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-tan-dim w-4">{idx + 1}</span>
                      <div>
                        <div className="text-xs font-semibold text-chalk">{p.name}</div>
                        <div className="text-[10px] text-chalk-dim">{p.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-light-amber">{p.runsScored} runs</div>
                      <div className="text-[9px] text-chalk-dim">Best: {p.highestScore}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-board-light p-5 rounded-xl border border-tan/10 shadow-lg">
            <h3 className="font-display text-xl font-bold tracking-wider text-tan uppercase border-b border-tan/10 pb-3 mb-4">
              🎯 KECC Top Bowlers
            </h3>
            <div className="space-y-3">
              {players
                .slice()
                .sort((a, b) => b.wicketsTaken - a.wicketsTaken)
                .slice(0, 3)
                .map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-board/25 rounded-lg border border-tan/5">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-tan-dim w-4">{idx + 1}</span>
                      <div>
                        <div className="text-xs font-semibold text-chalk">{p.name}</div>
                        <div className="text-[10px] text-chalk-dim">{p.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-rope-red">{p.wicketsTaken} wickets</div>
                      <div className="text-[9px] text-chalk-dim">{p.matchesPlayed} games</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
