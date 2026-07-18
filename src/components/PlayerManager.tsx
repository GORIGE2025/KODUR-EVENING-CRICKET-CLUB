import React, { useState, useRef } from "react";
import { Player, PlayerRole, BattingStyle, BowlingStyle, AvailabilityStatus } from "../types";
import { 
  Users, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  AlertCircle, 
  Plus, 
  Phone, 
  Trash2, 
  Award, 
  Target, 
  Check,
  Upload,
  FileJson,
  Layers,
  FileText
} from "lucide-react";

interface PlayerManagerProps {
  players: Player[];
  onAddPlayer: (player: Player) => void;
  onUpdatePlayer: (player: Player) => void;
  onDeletePlayer: (id: string) => void;
  onBulkAddPlayers?: (newPlayers: Player[], replace: boolean) => void;
}

export default function PlayerManager({ 
  players, 
  onAddPlayer, 
  onUpdatePlayer, 
  onDeletePlayer,
  onBulkAddPlayers 
}: PlayerManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [availFilter, setAvailFilter] = useState<string>("All");
  
  // Custom Upload States
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Player Add Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerRole, setNewPlayerRole] = useState<PlayerRole>(PlayerRole.BATSMAN);
  const [newBattingStyle, setNewBattingStyle] = useState<BattingStyle>(BattingStyle.RIGHT_HAND);
  const [newBowlingStyle, setNewBowlingStyle] = useState<BowlingStyle>(BowlingStyle.NONE);
  const [newContact, setNewContact] = useState("");

  // Edit Player Stats States
  const [editingStatsId, setEditingStatsId] = useState<string | null>(null);
  const [editRuns, setEditRuns] = useState(0);
  const [editWkts, setEditWkts] = useState(0);
  const [editHighest, setEditHighest] = useState(0);
  const [editMatches, setEditMatches] = useState(0);

  // Handle new player registration
  const handleSubmitPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    const newPlayer: Player = {
      id: "p_" + Date.now(),
      name: newPlayerName.trim(),
      role: newPlayerRole,
      battingStyle: newBattingStyle,
      bowlingStyle: newBowlingStyle,
      matchesPlayed: 0,
      runsScored: 0,
      wicketsTaken: 0,
      highestScore: 0,
      availability: AvailabilityStatus.UNDECIDED,
      contactNumber: newContact.trim() || undefined
    };

    onAddPlayer(newPlayer);
    setNewPlayerName("");
    setNewContact("");
    setShowAddForm(false);
  };

  // Toggle availability status quick selector
  const toggleAvailability = (p: Player, current: AvailabilityStatus) => {
    const sequence = [
      AvailabilityStatus.AVAILABLE,
      AvailabilityStatus.TENTATIVE,
      AvailabilityStatus.UNAVAILABLE,
      AvailabilityStatus.UNDECIDED
    ];
    const nextIdx = (sequence.indexOf(current) + 1) % sequence.length;
    onUpdatePlayer({
      ...p,
      availability: sequence[nextIdx]
    });
  };

  // Open direct stats editor
  const handleStartEditStats = (p: Player) => {
    setEditingStatsId(p.id);
    setEditRuns(p.runsScored);
    setEditWkts(p.wicketsTaken);
    setEditHighest(p.highestScore);
    setEditMatches(p.matchesPlayed);
  };

  // Save edited stats
  const handleSaveStats = (p: Player) => {
    onUpdatePlayer({
      ...p,
      runsScored: editRuns,
      wicketsTaken: editWkts,
      highestScore: editHighest,
      matchesPlayed: editMatches
    });
    setEditingStatsId(null);
  };

  // Custom File Upload Logic
  const handleFileUpload = (content: string) => {
    try {
      setUploadError(null);
      setUploadSuccess(false);
      const parsed = JSON.parse(content);
      
      if (!Array.isArray(parsed)) {
        throw new Error("Uploaded roster data must be a valid JSON array.");
      }
      
      const conformingPlayers: Player[] = parsed.map((item: any, index: number) => {
        if (!item.name) {
          throw new Error(`Player entry at index ${index} must have a 'name' field.`);
        }
        return {
          id: item.id || `p_up_${Date.now()}_${index}`,
          name: String(item.name).trim(),
          role: Object.values(PlayerRole).includes(item.role) ? item.role : PlayerRole.BATSMAN,
          battingStyle: Object.values(BattingStyle).includes(item.battingStyle) ? item.battingStyle : BattingStyle.RIGHT_HAND,
          bowlingStyle: Object.values(BowlingStyle).includes(item.bowlingStyle) ? item.bowlingStyle : BowlingStyle.NONE,
          matchesPlayed: typeof item.matchesPlayed === 'number' ? item.matchesPlayed : 0,
          runsScored: typeof item.runsScored === 'number' ? item.runsScored : 0,
          wicketsTaken: typeof item.wicketsTaken === 'number' ? item.wicketsTaken : 0,
          highestScore: typeof item.highestScore === 'number' ? item.highestScore : 0,
          availability: Object.values(AvailabilityStatus).includes(item.availability) ? item.availability : AvailabilityStatus.UNDECIDED,
          contactNumber: item.contactNumber ? String(item.contactNumber).trim() : undefined
        };
      });

      if (onBulkAddPlayers) {
        onBulkAddPlayers(conformingPlayers, replaceMode);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 6000);
      } else {
        throw new Error("Bulk upload interface is not available in current configuration.");
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to process the JSON format file.");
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

  // Filters logic
  const filteredPlayers = players.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.contactNumber && p.contactNumber.includes(searchTerm));
    const matchesRole = roleFilter === "All" || p.role === roleFilter;
    const matchesAvail = availFilter === "All" || p.availability === availFilter;
    return matchesSearch && matchesRole && matchesAvail;
  });

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold uppercase tracking-wider text-tan">
            🏏 Club Roster & Availability
          </h2>
          <p className="text-xs text-chalk-dim mt-0.5">
            Coordinate evening lineups, record carrier milestones, and check who is turning up on the ground.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-tan hover:bg-emerald-800 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Register New Player
        </button>
      </div>

      {/* Add Player Form Modal-like collapsible */}
      {showAddForm && (
        <form 
          onSubmit={handleSubmitPlayer}
          className="bg-board-light p-5 rounded-xl border border-tan/30 shadow-xl space-y-4 animate-fadeIn"
        >
          <h3 className="font-display text-lg font-bold text-chalk uppercase">Add Player to KECC</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Player Name</label>
              <input
                type="text"
                placeholder="e.g. Kishore Kumar"
                value={newPlayerName}
                onChange={e => setNewPlayerName(e.target.value)}
                className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Contact No. (Optional)</label>
              <input
                type="text"
                placeholder="e.g. +91 94411 22334"
                value={newContact}
                onChange={e => setNewContact(e.target.value)}
                className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Club Position / Role</label>
              <select
                value={newPlayerRole}
                onChange={e => setNewPlayerRole(e.target.value as PlayerRole)}
                className="w-full bg-white text-chalk px-3 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
              >
                {Object.values(PlayerRole).map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Batting Style</label>
                <select
                  value={newBattingStyle}
                  onChange={e => setNewBattingStyle(e.target.value as BattingStyle)}
                  className="w-full bg-white text-chalk px-2.5 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                >
                  {Object.values(BattingStyle).map(style => (
                    <option key={style} value={style}>{style}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-chalk-dim mb-1 font-semibold">Bowling Style</label>
                <select
                  value={newBowlingStyle}
                  onChange={e => setNewBowlingStyle(e.target.value as BowlingStyle)}
                  className="w-full bg-white text-chalk px-2.5 py-2 border border-tan/25 rounded-lg text-sm focus:ring-2 focus:ring-light-amber outline-none"
                >
                  {Object.values(BowlingStyle).map(style => (
                    <option key={style} value={style}>{style}</option>
                  ))}
                </select>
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
              Register
            </button>
          </div>
        </form>
      )}

      {/* Roster Controls: Search & Filters */}
      <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-chalk-dim absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search players by name, contact..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white text-chalk pl-9 pr-3 py-2 border border-tan/20 rounded-lg text-xs outline-none focus:ring-1 focus:ring-light-amber"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* Role Filter */}
          <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 border border-tan/20 rounded-lg">
            <Filter className="w-3.5 h-3.5 text-emerald-700" />
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="bg-transparent text-chalk text-xs outline-none border-none cursor-pointer"
            >
              <option value="All">All Roles</option>
              {Object.values(PlayerRole).map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 border border-tan/20 rounded-lg">
            <Filter className="w-3.5 h-3.5 text-emerald-700" />
            <select
              value={availFilter}
              onChange={e => setAvailFilter(e.target.value)}
              className="bg-transparent text-chalk text-xs outline-none border-none cursor-pointer"
            >
              <option value="All">All Availability</option>
              {Object.values(AvailabilityStatus).map(av => (
                <option key={av} value={av}>{av}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Roster List / Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPlayers.length > 0 ? (
          filteredPlayers.map(p => {
            // Check availability classes
            let availClass = "bg-chalk/5 text-chalk-dim border-chalk/10";
            let availIcon = <HelpCircle className="w-3.5 h-3.5" />;
            if (p.availability === AvailabilityStatus.AVAILABLE) {
              availClass = "bg-emerald-50 text-emerald-800 border-emerald-500/20";
              availIcon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
            } else if (p.availability === AvailabilityStatus.UNAVAILABLE) {
              availClass = "bg-rose-50 text-rose-700 border-rose-500/10";
              availIcon = <XCircle className="w-3.5 h-3.5 text-rose-600" />;
            } else if (p.availability === AvailabilityStatus.TENTATIVE) {
              availClass = "bg-amber-50 text-amber-700 border-amber-200";
              availIcon = <AlertCircle className="w-3.5 h-3.5 text-amber-600" />;
            }

            const isEditing = editingStatsId === p.id;

            return (
              <div 
                key={p.id}
                className="bg-board-light rounded-xl border border-tan/10 shadow-md p-4 flex flex-col justify-between hover:border-tan/20 transition"
              >
                <div>
                  {/* Top line with Availability & Actions */}
                  <div className="flex items-center justify-between mb-3">
                    <button
                      onClick={() => toggleAvailability(p, p.availability)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold tracking-wider cursor-pointer select-none transition ${availClass}`}
                      title="Click to cycle status"
                    >
                      {availIcon} {p.availability}
                    </button>

                    <div className="flex items-center gap-2">
                      {p.contactNumber && (
                        <a 
                          href={`tel:${p.contactNumber}`}
                          className="p-1.5 rounded bg-turf hover:bg-turf-light text-chalk hover:text-emerald-800 transition"
                          title="Call Player"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => onDeletePlayer(p.id)}
                        className="p-1.5 rounded bg-turf hover:bg-rose-50 text-chalk hover:text-rose-600 border border-transparent hover:border-rose-100 transition cursor-pointer"
                        title="Deregister Player"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Player Identity */}
                  <div>
                    <h3 className="font-semibold text-chalk text-base flex items-baseline gap-1.5">
                      {p.name}
                    </h3>
                    <div className="text-xs text-emerald-800 font-semibold">{p.role}</div>
                    <div className="text-[11px] text-chalk-dim mt-1 space-x-2">
                      <span>🏏 {p.battingStyle}</span>
                      <span>•</span>
                      <span>🥎 {p.bowlingStyle}</span>
                    </div>
                  </div>
                </div>

                {/* Stats block or stats editor */}
                <div className="mt-4 pt-3 border-t border-tan/5">
                  {isEditing ? (
                    <div className="space-y-3 bg-turf p-2.5 rounded-lg border border-tan/15">
                      <div className="text-xs font-bold text-tan uppercase tracking-wider mb-1">Update Stats</div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[10px] text-chalk-dim font-semibold uppercase mb-0.5">Played</label>
                          <input
                            type="number"
                            value={editMatches}
                            onChange={e => setEditMatches(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full bg-white text-chalk font-mono text-center py-1 rounded border border-tan/15 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-chalk-dim font-semibold uppercase mb-0.5">Runs</label>
                          <input
                            type="number"
                            value={editRuns}
                            onChange={e => setEditRuns(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full bg-white text-chalk font-mono text-center py-1 rounded border border-tan/15 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-chalk-dim font-semibold uppercase mb-0.5">Wickets</label>
                          <input
                            type="number"
                            value={editWkts}
                            onChange={e => setEditWkts(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full bg-white text-chalk font-mono text-center py-1 rounded border border-tan/15 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-chalk-dim font-semibold uppercase mb-0.5">Highest</label>
                          <input
                            type="number"
                            value={editHighest}
                            onChange={e => setEditHighest(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full bg-white text-chalk font-mono text-center py-1 rounded border border-tan/15 text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex gap-1.5 justify-end mt-1">
                        <button
                          type="button"
                          onClick={() => setEditingStatsId(null)}
                          className="px-2.5 py-1 rounded bg-transparent hover:bg-chalk/5 text-chalk-dim text-[11px] font-semibold transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveStats(p)}
                          className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center bg-turf-dark p-2 rounded-lg">
                      <div className="grid grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="text-[10px] text-chalk-dim font-medium uppercase">Matches</div>
                          <div className="text-sm font-bold text-chalk font-mono">{p.matchesPlayed}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-chalk-dim font-medium uppercase">Runs</div>
                          <div className="text-sm font-bold text-emerald-600 font-mono">{p.runsScored}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-chalk-dim font-medium uppercase">Wkts</div>
                          <div className="text-sm font-bold text-rose-600 font-mono">{p.wicketsTaken}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-chalk-dim font-medium uppercase">Highest</div>
                          <div className="text-sm font-bold text-chalk font-mono">{p.highestScore}</div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleStartEditStats(p)}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline transition self-end ml-4 cursor-pointer"
                      >
                        Edit Stats
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full bg-board-light p-10 rounded-xl border border-dashed border-tan/15 text-center text-chalk-dim">
            <Users className="w-12 h-12 mx-auto text-chalk-dim mb-2" />
            <p className="text-sm">No players found matching current filters.</p>
          </div>
        )}
      </div>

      {/* ROSTER JSON BATCH UPLOAD CONTAINER */}
      <div className="bg-board-light p-5 rounded-2xl border border-tan/15 shadow-md mt-8 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-tan uppercase flex items-center gap-1.5">
            <Upload className="w-5 h-5 text-tan" /> Custom Squad Roster Bulk Uploader
          </h3>
          <p className="text-xs text-chalk-dim mt-0.5">
            Upload custom player files to quickly populate the Koduru Evening Cricket Club registry. Supports drag and drop.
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
                Drag and drop your <span className="text-emerald-600">roster.json</span> file here, or <span className="text-emerald-600 underline cursor-pointer">browse computer</span>
              </p>
              <p className="text-[10px] text-chalk-dim mt-1">Accepts UTF-8 encoded JSON format squads arrays</p>
            </div>

            {/* Error and Success Indicators */}
            {uploadError && (
              <div className="mt-2.5 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-mono font-medium flex items-start gap-2 animate-fadeIn">
                <span className="font-bold">⚠️ Upload Error:</span> {uploadError}
              </div>
            )}
            {uploadSuccess && (
              <div className="mt-2.5 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
                <span>✅ KECC Squad registry synchronized successfully! {players.length} players active.</span>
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
                  id="replaceCheck" 
                  checked={replaceMode} 
                  onChange={(e) => setReplaceMode(e.target.checked)}
                  className="rounded border-tan/20 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer" 
                />
                <label htmlFor="replaceCheck" className="text-xs font-bold text-chalk cursor-pointer select-none">
                  Overwrite existing roster
                </label>
              </div>
              <p className="text-[10px] text-chalk-dim leading-relaxed">
                Check to wipe current roster and replace entirely. Leave unchecked to safely append new players.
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
    "name": "Kishore Kumar",
    "role": "Batsman",
    "battingStyle": "Right Hand",
    "bowlingStyle": "Medium Pace"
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
