import React, { useState, useRef } from "react";
import { Match, MatchStatus, Player, AvailabilityStatus } from "../types";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Plus, 
  Check, 
  Trophy, 
  Play, 
  Trash2, 
  Activity, 
  Users,
  Upload,
  FileJson,
  FileText,
  Layers
} from "lucide-react";

interface MatchSchedulerProps {
  matches: Match[];
  players: Player[];
  onAddMatch: (match: Match) => void;
  onDeleteMatch: (id: string) => void;
  onStartMatch: (match: Match) => void;
  onBulkAddMatches?: (newMatches: Match[], replace: boolean) => void;
}

export default function MatchScheduler({ 
  matches, 
  players, 
  onAddMatch, 
  onDeleteMatch, 
  onStartMatch,
  onBulkAddMatches
}: MatchSchedulerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("KECC Weekly Derby");
  const [opponent, setOpponent] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("17:30");
  const [venue, setVenue] = useState("MPPS Ground, Koduru");
  const [overs, setOvers] = useState(10);

  // Match Custom Upload States
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (content: string) => {
    try {
      setUploadError(null);
      setUploadSuccess(false);
      const parsed = JSON.parse(content);
      
      if (!Array.isArray(parsed)) {
        throw new Error("Uploaded match schedule data must be a valid JSON array.");
      }
      
      const conformingMatches: Match[] = parsed.map((item: any, index: number) => {
        if (!item.opponent || !item.date) {
          throw new Error(`Match fixture entry at index ${index} must have 'opponent' and 'date' fields.`);
        }
        return {
          id: item.id || `m_up_${Date.now()}_${index}`,
          title: item.title ? String(item.title).trim() : "KECC Friendly Match",
          opponent: String(item.opponent).trim(),
          date: String(item.date).trim(),
          time: item.time ? String(item.time).trim() : "17:30",
          venue: item.venue ? String(item.venue).trim() : "MPPS Ground, Koduru",
          overs: typeof item.overs === 'number' ? item.overs : 10,
          status: Object.values(MatchStatus).includes(item.status) ? item.status : MatchStatus.SCHEDULED,
          result: item.result ? String(item.result).trim() : undefined,
          scorecardId: item.scorecardId ? String(item.scorecardId).trim() : undefined
        };
      });

      if (onBulkAddMatches) {
        onBulkAddMatches(conformingMatches, replaceMode);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 6000);
      } else {
        throw new Error("Bulk matches upload interface not connected to state registry.");
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to process the matches JSON file.");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          handleFileUpload(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          handleFileUpload(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opponent.trim() || !date) return;

    const newMatch: Match = {
      id: "m_" + Date.now(),
      title: title.trim(),
      opponent: opponent.trim(),
      date,
      time,
      venue: venue.trim(),
      overs,
      status: MatchStatus.SCHEDULED
    };

    onAddMatch(newMatch);
    setOpponent("");
    setDate("");
    setShowAddForm(false);
  };

  // Sort matches by date
  const sortedMatches = matches.slice().sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const availablePlayers = players.filter(p => p.availability === AvailabilityStatus.AVAILABLE);
  const tentativePlayers = players.filter(p => p.availability === AvailabilityStatus.TENTATIVE);

  return (
    <div className="space-y-6">
      {/* Header and Toggle Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold uppercase tracking-wider text-tan">
            📅 Match Scheduler & Venues
          </h2>
          <p className="text-xs text-chalk-dim mt-0.5">
            Plan weekend derbies, record pitch coordinates, and review available club squads.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-tan hover:bg-emerald-800 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Schedule New Match
        </button>
      </div>

      {/* Add Match Form Collapsible */}
      {showAddForm && (
        <form 
          onSubmit={handleSubmit}
          className="bg-board-light p-5 rounded-xl border border-tan/30 shadow-xl space-y-4 animate-fadeIn"
        >
          <h3 className="font-display text-lg font-bold text-chalk uppercase">Create Match Fixture</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Fixture Label</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Wednesday Evening Classic"
                className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Opponent Team</label>
              <input
                type="text"
                value={opponent}
                onChange={e => setOpponent(e.target.value)}
                placeholder="e.g. Chitvel Chargers XI"
                className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Overs per side</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={overs}
                  onChange={e => setOvers(Math.max(1, parseInt(e.target.value) || 10))}
                  className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Venue</label>
                <input
                  type="text"
                  value={venue}
                  onChange={e => setVenue(e.target.value)}
                  placeholder="e.g. MPPS Ground, Koduru"
                  className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                  required
                />
              </div>
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-2 border-t border-tan/10">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 bg-transparent text-chalk-dim hover:text-chalk hover:bg-chalk/5 border border-chalk/10 font-medium text-xs rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-tan hover:bg-emerald-800 text-white font-bold text-xs uppercase rounded-lg transition"
            >
              Add Fixture
            </button>
          </div>
        </form>
      )}

      {/* Scheduler Dashboard Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Match Lists */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-xl font-bold uppercase text-tan">Upcoming & Past Fixtures</h3>
          {sortedMatches.length > 0 ? (
            sortedMatches.map(m => {
              const isScheduled = m.status === MatchStatus.SCHEDULED;
              const isLive = m.status === MatchStatus.LIVE;
              const isCompleted = m.status === MatchStatus.COMPLETED;

              return (
                <div 
                  key={m.id}
                  className={`bg-board-light rounded-xl border p-4 shadow-md transition ${
                    isLive ? "border-light-amber bg-turf-dark/20" : "border-tan/10 hover:border-tan/20"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      {/* Badge Row */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold tracking-widest font-mono text-tan uppercase">
                          {m.title}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-chalk-dim"></span>
                        <span className="text-[10px] text-chalk-dim uppercase tracking-wider font-semibold">
                          {m.overs} Overs
                        </span>
                        {isLive && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-light-amber/15 text-light-amber border border-light-amber/30 px-2 py-0.5 rounded">
                            <Activity className="w-3 h-3 animate-pulse" /> LIVE NOW
                          </span>
                        )}
                      </div>

                      <h4 className="font-semibold text-chalk text-base">
                        KECC vs <span className="text-tan">{m.opponent}</span>
                      </h4>

                      {/* Detail row */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-chalk-dim mt-2">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-tan-dim" /> {m.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-tan-dim" /> {m.time}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-tan-dim" /> {m.venue}</span>
                      </div>

                      {isCompleted && m.result && (
                        <div className="mt-3 text-xs bg-emerald-50 p-2 rounded border border-emerald-100 text-emerald-800 font-semibold flex items-center gap-1.5">
                          <Trophy className="w-3.5 h-3.5 text-emerald-600" /> Result: {m.result}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 self-start sm:self-center">
                      {isScheduled && (
                        <button
                          onClick={() => onStartMatch(m)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-white text-white" /> Play
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteMatch(m.id)}
                        className="p-1.5 rounded bg-turf hover:bg-rose-50 text-chalk hover:text-rose-600 border border-transparent hover:border-rose-100 transition cursor-pointer"
                        title="Delete Fixture"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-board-light p-10 rounded-xl border border-dashed border-tan/15 text-center text-chalk-dim">
              <Calendar className="w-12 h-12 mx-auto mb-2 text-chalk-dim" />
              <p className="text-sm">No scheduled match fixtures found.</p>
            </div>
          )}
        </div>

        {/* Quick Squad Attendance Tracker */}
        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold uppercase text-tan">Squad Availability Checklist</h3>
          <div className="bg-board-light rounded-xl border border-tan/10 p-4 space-y-4 shadow-md">
            <div>
              <div className="text-xs font-bold text-tan uppercase tracking-wider flex items-center gap-1 mb-2">
                <Users className="w-4 h-4" /> Confirmed Available ({availablePlayers.length})
              </div>
              {availablePlayers.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {availablePlayers.map(p => (
                    <div key={p.id} className="flex items-center justify-between text-xs p-2 bg-turf-dark rounded border border-emerald-500/10">
                      <span className="font-medium text-chalk">{p.name}</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-bold uppercase">
                        IN
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-chalk-dim italic">No players confirmed available yet. Change player status under "Squads" tab.</div>
              )}
            </div>

            <div className="border-t border-tan/5 pt-3">
              <div className="text-xs font-bold text-tan uppercase tracking-wider flex items-center gap-1 mb-2">
                <Users className="w-4 h-4" /> Tentative / Unconfirmed ({tentativePlayers.length})
              </div>
              {tentativePlayers.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {tentativePlayers.map(p => (
                    <div key={p.id} className="flex items-center justify-between text-xs p-2 bg-turf-dark rounded border border-amber-500/10">
                      <span className="font-medium text-chalk">{p.name}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-bold uppercase">
                        MAYBE
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-chalk-dim italic">No unconfirmed players list.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MATCH SCHEDULES JSON BATCH UPLOAD CONTAINER */}
      <div className="bg-board-light p-5 rounded-2xl border border-tan/15 shadow-md mt-8 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-tan uppercase flex items-center gap-1.5">
            <Upload className="w-5 h-5 text-tan" /> Custom Match Schedule Bulk Uploader
          </h3>
          <p className="text-xs text-chalk-dim mt-0.5">
            Upload custom match schedule files to instantly schedule matches for the Koduru Evening Cricket Club. Supports drag and drop.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* File Drag and Drop Box */}
          <div className="lg:col-span-2">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center min-h-[140px] ${
                isDragging 
                  ? "border-emerald-500 bg-emerald-500/5" 
                  : "border-tan/20 hover:border-tan/40 bg-white"
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept=".json" 
                className="hidden" 
              />
              <FileJson className={`w-10 h-10 mb-2 transition-all ${isDragging ? "text-emerald-500 scale-110" : "text-tan-dim"}`} />
              <p className="text-xs font-bold text-chalk">
                Drag and drop your <span className="text-emerald-600">fixtures.json</span> file here, or <span className="text-emerald-600 underline cursor-pointer">browse computer</span>
              </p>
              <p className="text-[10px] text-chalk-dim mt-1">Accepts UTF-8 encoded JSON format matches array</p>
            </div>

            {/* Error and Success Indicators */}
            {uploadError && (
              <div className="mt-2.5 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-mono font-medium flex items-start gap-2 animate-fadeIn">
                <span className="font-bold">⚠️ Upload Error:</span> {uploadError}
              </div>
            )}
            {uploadSuccess && (
              <div className="mt-2.5 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
                <span>✅ KECC Matches registry synchronized successfully! {matches.length} fixtures scheduled.</span>
              </div>
            )}
          </div>

          {/* Configuration and Sample schema */}
          <div className="bg-white p-3.5 rounded-xl border border-tan/10 space-y-3 text-xs flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-tan-dim block font-mono">Upload Options</span>
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="replaceMatchesCheck" 
                  checked={replaceMode} 
                  onChange={(e) => setReplaceMode(e.target.checked)}
                  className="rounded border-tan/20 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer" 
                />
                <label htmlFor="replaceMatchesCheck" className="text-xs font-bold text-chalk cursor-pointer select-none">
                  Overwrite existing schedule
                </label>
              </div>
              <p className="text-[10px] text-chalk-dim leading-relaxed">
                Check to wipe current scheduled matches list and replace entirely. Leave unchecked to safely append new match fixtures.
              </p>
            </div>

            {/* Sample template */}
            <div className="bg-slate-50 p-2 rounded border border-tan/5 font-mono text-[9px] text-chalk-dim">
              <div className="font-bold text-chalk border-b border-tan/5 pb-1 mb-1 flex items-center gap-1">
                <FileText className="w-3 h-3 text-tan" /> Expected JSON Template
              </div>
              <pre className="overflow-x-auto whitespace-pre">
{`[
  {
    "title": "Weekly Derby Match",
    "opponent": "Kuppam XI",
    "date": "2026-07-25",
    "time": "17:30",
    "venue": "MPPS Ground, Koduru",
    "overs": 12
  }
]`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
