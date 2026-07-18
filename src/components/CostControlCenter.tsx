import React, { useState, useEffect } from "react";
import { Player, Match, Scorecard } from "../types";
import { 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  DollarSign, 
  Zap, 
  TrendingUp, 
  X, 
  BellRing,
  HelpCircle,
  AlertTriangle
} from "lucide-react";

interface CostControlCenterProps {
  players: Player[];
  matches: Match[];
  scorecards: Scorecard[];
  plan: "free" | "cost-based";
  setPlan: (plan: "free" | "cost-based") => void;
  isOpen: boolean;
  onClose: () => void;
  onForceTriggerAlarm?: () => void;
}

export default function CostControlCenter({
  players,
  matches,
  scorecards,
  plan,
  setPlan,
  isOpen,
  onClose
}: CostControlCenterProps) {
  const [alarmActive, setAlarmActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [alarmReason, setAlarmReason] = useState<string>("");
  const [doubleConfirm, setDoubleConfirm] = useState(false);
  
  // Limits definitions
  const PLAYER_LIMIT = 16;
  const MATCH_LIMIT = 4;
  const SCORECARD_LIMIT = 2;

  const currentPlayersCount = players.length;
  const currentMatchesCount = matches.length;
  const currentScorecardsCount = scorecards.length;

  const playerProgress = (currentPlayersCount / PLAYER_LIMIT) * 100;
  const matchProgress = (currentMatchesCount / MATCH_LIMIT) * 100;
  const scorecardProgress = (currentScorecardsCount / SCORECARD_LIMIT) * 100;

  // Sound generator
  const triggerAudioAlarm = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      let count = 0;
      const interval = setInterval(() => {
        if (count > 8 || !alarmActive) {
          clearInterval(interval);
          return;
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = "sawtooth";
        osc.frequency.value = count % 2 === 0 ? 980 : 720;
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
        count++;
      }, 400);
    } catch (e) {
      console.warn("Web Audio API not supported in this frame environment.", e);
    }
  };

  // Check if limits exceeded on mount or data changes when on Free plan
  useEffect(() => {
    if (plan === "free") {
      if (currentPlayersCount > PLAYER_LIMIT) {
        setAlarmActive(true);
        setAlarmReason(`Registered players limit exceeded (${currentPlayersCount}/${PLAYER_LIMIT}). Clean up roster files or upgrade plan to avoid sync failure.`);
      } else if (currentMatchesCount > MATCH_LIMIT) {
        setAlarmActive(true);
        setAlarmReason(`Scheduled matches limit exceeded (${currentMatchesCount}/${MATCH_LIMIT}). Delete old schedules or switch plan to activate extended database storage.`);
      } else if (currentScorecardsCount > SCORECARD_LIMIT) {
        setAlarmActive(true);
        setAlarmReason(`Scorecard histories limit exceeded (${currentScorecardsCount}/${SCORECARD_LIMIT}). Clear history logs or activate Cost-Based plan.`);
      } else {
        setAlarmActive(false);
      }
    }
  }, [currentPlayersCount, currentMatchesCount, currentScorecardsCount, plan]);

  // Trigger audio loop whenever alarm state changes to active
  useEffect(() => {
    if (alarmActive) {
      triggerAudioAlarm();
    }
  }, [alarmActive]);

  const handleTogglePlan = (checked: boolean) => {
    if (checked) {
      // Trigger warning alarm immediately
      setAlarmActive(true);
      setAlarmReason("ATTENTION: You are entering a Cost-Based Plan ($1.50/mo or $0.05/min simulation runs). Accidental credit charges may apply to your ground manager account!");
      setDoubleConfirm(true);
    } else {
      setPlan("free");
      setAlarmActive(false);
      setDoubleConfirm(false);
    }
  };

  const confirmCostPlan = () => {
    setPlan("cost-based");
    setAlarmActive(false);
    setDoubleConfirm(false);
  };

  const cancelAndRevert = () => {
    setPlan("free");
    setAlarmActive(false);
    setDoubleConfirm(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      {/* Alarm Warning Flashing Overlay Container */}
      <div className={`relative w-full max-w-xl rounded-2xl p-6 shadow-2xl transition duration-300 border-3 ${
        alarmActive 
          ? "bg-slate-900 border-rose-600 animate-pulse" 
          : "bg-board border-tan/10"
      }`}>
        
        {/* Header with Exit Button */}
        <div className="flex items-center justify-between border-b border-tan/10 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className={`w-6 h-6 ${alarmActive ? "text-rose-500 animate-bounce" : "text-tan"}`} />
            <div>
              <h2 className="font-display text-xl font-bold text-white uppercase tracking-wider">
                Cost & Subscription Guard
              </h2>
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-tan-dim block">
                Billing & Cloud Resource Monitor
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-chalk-dim hover:text-white transition p-1 bg-white/5 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ALARM SIREN WARNING BOX */}
        {alarmActive && (
          <div className="mb-5 bg-rose-950/40 border-2 border-rose-600/80 rounded-xl p-4 text-center space-y-3 animate-fadeIn">
            <div className="flex items-center justify-center gap-2 text-rose-500 font-bold uppercase tracking-wider font-mono text-sm">
              <BellRing className="w-5 h-5 animate-spin-slow" /> WARNING: ALARM TRIGGERED 🚨
            </div>
            <p className="text-xs text-rose-200 font-medium leading-relaxed font-sans">
              {alarmReason}
            </p>
            
            {/* Audio Alert Controls */}
            <div className="flex items-center justify-center gap-4 pt-1">
              <button 
                onClick={triggerAudioAlarm}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-[10px] uppercase rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Test Sound Alarm 📢
              </button>
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`px-3 py-1 font-mono font-bold text-[10px] uppercase rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer ${
                  soundEnabled ? "bg-slate-800 text-chalk-dim hover:bg-slate-700" : "bg-rose-900/60 text-rose-300"
                }`}
              >
                {soundEnabled ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {soundEnabled ? "Mute Siren" : "Unmute Siren"}
              </button>
            </div>
          </div>
        )}

        {/* FREE PLAN vs COST BASED SELECTOR TOGGLE */}
        <div className="bg-slate-950/40 border border-tan/10 rounded-xl p-4 space-y-4 mb-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1">
                <Zap className="w-4 h-4 text-amber-400" /> Active Service plan
              </div>
              <p className="text-[10px] text-chalk-dim">Switch to activate unlimited resources and database cloud synchronizers.</p>
            </div>
            
            {/* Toggle Switch */}
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold font-mono ${plan === "free" ? "text-emerald-400" : "text-chalk-dim"}`}>FREE TIER</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={plan === "cost-based"}
                  onChange={(e) => handleTogglePlan(e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-emerald-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
              <span className={`text-[10px] font-bold font-mono ${plan === "cost-based" ? "text-rose-400" : "text-chalk-dim"}`}>COST-BASED</span>
            </div>
          </div>

          {doubleConfirm && (
            <div className="bg-amber-950/40 border border-amber-600 rounded-lg p-3 space-y-3.5 animate-fadeIn">
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide flex items-center gap-1 font-mono">
                <AlertTriangle className="w-4 h-4" /> Triple-Check Confirmation required
              </div>
              <p className="text-[10px] text-chalk-dim leading-relaxed">
                By enabling the cost-based plan, you will bypass all free-tier quotas and be charged based on your database operations. This will unlock up to 100 players, infinite scheduled fixtures, and automatic cloud backup.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={cancelAndRevert}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold text-[10px] uppercase transition cursor-pointer"
                >
                  Cancel & Return to Free
                </button>
                <button
                  onClick={confirmCostPlan}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded font-mono font-bold text-[10px] uppercase transition flex items-center gap-1 cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5" /> Accept & Upgrade
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FREE TIER STORAGE & RECREATIONAL QUOTA progress bars */}
        <div className="space-y-4">
          <div className="text-[10px] uppercase font-bold tracking-widest text-tan-dim block font-mono border-b border-tan/5 pb-1">
            Free Limits & Usage Meter
          </div>

          {/* 1. Players Registry Limit */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-white">Registered Players</span>
              <span className={`font-mono font-bold ${currentPlayersCount > PLAYER_LIMIT ? "text-rose-500 animate-pulse" : "text-chalk-dim"}`}>
                {currentPlayersCount} / {PLAYER_LIMIT} limit
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                style={{ width: `${Math.min(100, playerProgress)}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  currentPlayersCount > PLAYER_LIMIT ? "bg-rose-600 animate-pulse" : "bg-emerald-500"
                }`}
              />
            </div>
          </div>

          {/* 2. Matches Schedule Limit */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-white">Scheduled Match Fixtures</span>
              <span className={`font-mono font-bold ${currentMatchesCount > MATCH_LIMIT ? "text-rose-500 animate-pulse" : "text-chalk-dim"}`}>
                {currentMatchesCount} / {MATCH_LIMIT} limit
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                style={{ width: `${Math.min(100, matchProgress)}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  currentMatchesCount > MATCH_LIMIT ? "bg-rose-600 animate-pulse" : "bg-emerald-500"
                }`}
              />
            </div>
          </div>

          {/* 3. Completed Scorecard Logs Limit */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-white">Scorecard History Logs</span>
              <span className={`font-mono font-bold ${currentScorecardsCount > SCORECARD_LIMIT ? "text-rose-500 animate-pulse" : "text-chalk-dim"}`}>
                {currentScorecardsCount} / {SCORECARD_LIMIT} limit
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                style={{ width: `${Math.min(100, scorecardProgress)}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  currentScorecardsCount > SCORECARD_LIMIT ? "bg-rose-600 animate-pulse" : "bg-emerald-500"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Informative Footer */}
        <div className="mt-6 pt-4 border-t border-tan/10 text-[10px] text-chalk-dim leading-relaxed flex items-start gap-1.5 font-mono">
          <HelpCircle className="w-4 h-4 text-tan shrink-0" />
          <span>
            To clean up or reset your data back within the safe free tier limits, use the bulk registries in the Squads or Scheduler tab, or clean scorecards inside the Scorecards panel.
          </span>
        </div>
      </div>
    </div>
  );
}
