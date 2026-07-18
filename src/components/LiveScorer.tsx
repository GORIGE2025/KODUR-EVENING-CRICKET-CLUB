import React, { useState, useEffect, useRef } from "react";
import { Match, MatchStatus, Player, InningsState, BallDetail, CommentaryItem, Scorecard, BowlerInnings } from "../types";
import { 
  Tv, 
  Dices, 
  Keyboard, 
  RotateCcw, 
  HelpCircle, 
  Play, 
  Pause, 
  ChevronRight, 
  Zap, 
  ShieldAlert, 
  CornerUpLeft, 
  Shuffle, 
  UserPlus,
  CloudRain,
  Sun,
  CloudLightning,
  Thermometer,
  Volume2,
  CloudSun,
  X
} from "lucide-react";

interface LiveScorerProps {
  activeMatch: Match | null;
  players: Player[];
  onFinishMatch: (scorecard: Scorecard) => void;
  onExitScorer: () => void;
}

export default function LiveScorer({ activeMatch, players, onFinishMatch, onExitScorer }: LiveScorerProps) {
  if (!activeMatch) {
    return (
      <div className="bg-board-light p-8 rounded-xl border border-dashed border-tan/15 text-center text-chalk-dim">
        <Tv className="w-12 h-12 mx-auto text-chalk-dim mb-2 animate-pulse" />
        <p className="text-sm">No live match running. Select an upcoming match from the schedule or stats tab to start scoring.</p>
      </div>
    );
  }

  // --- SCOREBOARD ENGINE STATES ---
  const [innings, setInnings] = useState<1 | 2>(1);
  const [mode, setMode] = useState<"sim" | "manual">("sim");
  const [risk, setRisk] = useState<"safe" | "normal" | "agg">("normal");

  // Weather and Rain simulation states
  const [weather, setWeather] = useState<"Sunny" | "Overcast" | "Drizzle" | "Rain">("Sunny");
  const [isRainInterrupted, setIsRainInterrupted] = useState(false);
  const [lastReaction, setLastReaction] = useState<{
    type: "four" | "six" | "wkt" | "dot" | "run" | "weather" | null;
    title: string;
    text: string;
    noise: number;
    dismissalType?: string;
  } | null>(null);

  // Rain alerts ticker messages
  const rainTickerMessages = [
    "⛈️ WEATHER ALERT: Match temporarily suspended due to heavy rain at Koduru MPPS Ground. Covers are fully deployed! ☔",
    "🌧️ OUTFIELD BULLETIN: Rain has reduced to a light drizzle. Ground staff working with sponges to clear puddles near the boundary. 🧽",
    "🌤️ OPTIMISTIC INNINGS RESTART: Bright sunshine has broken through the clouds! Umpires scheduling outfield inspection in 10 minutes. 🤞",
    "🏏 MATCH RESUMPTION: Pitch is declared dry, covers are fully removed! Play is set to resume shortly. Overs remain intact!"
  ];
  const [tickerMessageIdx, setTickerMessageIdx] = useState(0);
  
  // Game state representation
  const [inn1, setInn1] = useState<InningsState | null>(null);
  const [inn2, setInn2] = useState<InningsState | null>(null);
  const [activeInnings, setActiveInnings] = useState<InningsState | null>(null);

  // Undo memory snapshot stack
  const [historyStack, setHistoryStack] = useState<string[]>([]);

  // Simulation timer
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [autoSpeed, setAutoSpeed] = useState(600); // ms
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Board correction toggle
  const [showCorrection, setShowCorrection] = useState(false);
  const [corrScore, setCorrScore] = useState(0);
  const [corrWkts, setCorrWkts] = useState(0);
  const [corrOvers, setCorrOvers] = useState(0);
  const [corrBalls, setCorrBalls] = useState(0);
  const [corrStriker, setCorrStriker] = useState("");
  const [corrNonStriker, setCorrNonStriker] = useState("");
  const [corrBowler, setCorrBowler] = useState("");

  // Initialize Innings
  useEffect(() => {
    // Generate two balanced playing squads from the active players roster (or fallback names)
    const availablePool = players.length >= 10 ? players : players;
    const teamA = availablePool.slice(0, Math.ceil(availablePool.length / 2));
    const teamB = availablePool.slice(Math.ceil(availablePool.length / 2));

    const initialInnings = (battingSide: Player[], bowlingSide: Player[]): InningsState => {
      const battingOrder = battingSide.map(p => ({
        name: p.name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false,
        dismissal: "",
        batted: false
      }));

      const bowlers: { [name: string]: any } = {};
      bowlingSide.forEach(p => {
        bowlers[p.name] = {
          name: p.name,
          overs: 0,
          balls: 0,
          runs: 0,
          wkts: 0,
          maidens: 0
        };
      });

      // Default opening bowler
      const defaultBowler = bowlingSide[0]?.name || "Local Bowler";
      if (!bowlers[defaultBowler]) {
        bowlers[defaultBowler] = { name: defaultBowler, overs: 0, balls: 0, runs: 0, wkts: 0, maidens: 0 };
      }

      return {
        battingTeam: "Koduru Evening Club",
        bowlingTeam: activeMatch.opponent,
        battingOrder,
        bowlers,
        strikerIdx: 0,
        nonStrikerIdx: 1,
        nextBatIdx: 2,
        score: 0,
        wkts: 0,
        ballInOver: 0,
        oversDone: 0,
        extras: { wd: 0, nb: 0, b: 0, lb: 0 },
        currentBowler: defaultBowler,
        lastBowler: null,
        overHistory: [],
        thisOverBalls: [],
        fow: [],
        commentary: [
          { over: "0.0", text: `Match ready. ${battingOrder[0]?.name || "Batsman"} takes guard.`, tagClass: "" }
        ],
        complete: false
      };
    };

    const i1 = initialInnings(teamA, teamB);
    setInn1(i1);
    setActiveInnings(i1);
    setInnings(1);
  }, [activeMatch, players]);

  // Handle Autoplay simulation tick
  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayTimerRef.current = setInterval(() => {
        handlePlayNextBall();
      }, autoSpeed);
    } else {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    }
    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isAutoPlaying, activeInnings, autoSpeed]);

  // Capture scorecard states for undo
  const takeSnapshot = () => {
    const snap = JSON.stringify({
      innings,
      inn1,
      inn2,
      activeInnings
    });
    setHistoryStack(prev => [...prev.slice(-30), snap]);
  };

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack(prevStack => prevStack.slice(0, -1));
    const parsed = JSON.parse(prev);
    setInnings(parsed.innings);
    setInn1(parsed.inn1);
    setInn2(parsed.inn2);
    setActiveInnings(parsed.activeInnings);
  };

  // Switch strikers
  const swapStrike = (state: InningsState) => {
    const temp = state.strikerIdx;
    state.strikerIdx = state.nonStrikerIdx;
    state.nonStrikerIdx = temp;
  };

  // Add ball description to commentary
  const addComm = (state: InningsState, text: string, tag: "four" | "six" | "wkt" | "wd" | "nb" | "" = "") => {
    const ov = `${state.oversDone}.${state.ballInOver}`;
    state.commentary = [
      { over: ov, text, tagClass: tag },
      ...state.commentary.slice(0, 50)
    ];
  };

  // Core Simulation stochastic engine
  const handlePlayNextBall = () => {
    if (isRainInterrupted) {
      setIsAutoPlaying(false);
      return;
    }
    if (!activeInnings || activeInnings.complete) {
      setIsAutoPlaying(false);
      return;
    }
    takeSnapshot();

    const state = { ...activeInnings };
    const striker = state.battingOrder[state.strikerIdx];
    if (striker) striker.batted = true;

    const bwl = state.currentBowler || "Local Bowler";
    if (!state.bowlers[bwl]) {
      state.bowlers[bwl] = { name: bwl, overs: 0, balls: 0, runs: 0, wkts: 0, maidens: 0 };
    }
    const bowler = state.bowlers[bwl];

    // Stochastic probabilities based on risk level
    const extraRoll = Math.random();
    if (extraRoll < 0.06) {
      // Wide Ball
      state.score += 1;
      state.extras.wd += 1;
      bowler.runs += 1;
      state.thisOverBalls.push({ type: "wd", runs: 1 });
      addComm(state, `Wide ball delivered by ${bwl}. Extra run added.`, "wd");
      checkEndOfOverOrInnings(state);
      return;
    }
    if (extraRoll < 0.09) {
      // No Ball
      state.score += 1;
      state.extras.nb += 1;
      bowler.runs += 1;
      state.thisOverBalls.push({ type: "nb", runs: 1 });
      addComm(state, `No ball! Crease overstepped. Free-hit coming up!`, "nb");
      checkEndOfOverOrInnings(state);
      return;
    }

    // Standard play simulation
    let outcome: "dot" | "one" | "two" | "three" | "four" | "six" | "wkt" = "dot";
    const runRoll = Math.random();

    if (risk === "safe") {
      if (runRoll < 0.35) outcome = "dot";
      else if (runRoll < 0.70) outcome = "one";
      else if (runRoll < 0.85) outcome = "two";
      else if (runRoll < 0.87) outcome = "three";
      else if (runRoll < 0.95) outcome = "four";
      else if (runRoll < 0.97) outcome = "six";
      else outcome = "wkt";
    } else if (risk === "normal") {
      if (runRoll < 0.28) outcome = "dot";
      else if (runRoll < 0.58) outcome = "one";
      else if (runRoll < 0.72) outcome = "two";
      else if (runRoll < 0.75) outcome = "three";
      else if (runRoll < 0.88) outcome = "four";
      else if (runRoll < 0.94) outcome = "six";
      else outcome = "wkt";
    } else { // Aggressive risk
      if (runRoll < 0.20) outcome = "dot";
      else if (runRoll < 0.40) outcome = "one";
      else if (runRoll < 0.48) outcome = "two";
      else if (runRoll < 0.50) outcome = "three";
      else if (runRoll < 0.72) outcome = "four";
      else if (runRoll < 0.90) outcome = "six";
      else outcome = "wkt";
    }

    let runs = 0;
    let isWkt = false;

    if (outcome === "wkt") {
      isWkt = true;
      
      // Randomize dismissal type
      const dismissalTypes = ["Bowled", "Caught", "LBW", "Run Out", "Stumped"];
      const chosenDismissal = dismissalTypes[Math.floor(Math.random() * dismissalTypes.length)];
      let dismissalText = "";
      let reactionTitle = "";
      let reactionText = "";
      let noiseLevel = 100;

      if (striker) {
        striker.out = true;
        striker.balls += 1;
        
        if (chosenDismissal === "Bowled") {
          dismissalText = `bowled by ${bwl}`;
          reactionTitle = "🎯 CLEAN BOWLED! PLUM WOODWORK!";
          reactionText = `An absolute peach of a delivery from ${bwl}! Slipped clean through the gate and sent the off-stump cartwheeling out of the turf! Complete silence in the batting camp.`;
          noiseLevel = 114;
        } else if (chosenDismissal === "Caught") {
          const fielder = ["Kishore", "Sreenath", "Prasad", "Subbu", "Ravi", "Anil"][Math.floor(Math.random() * 6)];
          dismissalText = `caught ${fielder} b ${bwl}`;
          reactionTitle = "👐 SENSATIONAL FLYING CATCH!";
          reactionText = `High in the air towards deep mid-on... and ${fielder} makes a sensational diving catch! Plucked it out of thin air just inches from the grass! The bowler is ecstatic!`;
          noiseLevel = 108;
        } else if (chosenDismissal === "LBW") {
          dismissalText = `lbw b ${bwl}`;
          reactionTitle = "☝️ PLUMB LBW! OUT!";
          reactionText = `In-swinging yorker right on the toe-crusher! Sledge-hammer appeal from ${bwl} and the keeper... and the umpire takes his time before slowly raising the finger! Plumb in front!`;
          noiseLevel = 98;
        } else if (chosenDismissal === "Run Out") {
          const fielder = ["Srinivas", "Bala", "Mahesh", "Ram"][Math.floor(Math.random() * 4)];
          dismissalText = `run out (${fielder})`;
          reactionTitle = "⚡ BULLET THROW! DIRECT HIT RUN OUT!";
          reactionText = `Batter pushed for a risky single, but ${fielder} swooped on the ball, turned, and fired a bullet throw directly onto the stumps! The replay shows the batter was miles out! Pure athletic magic!`;
          noiseLevel = 112;
        } else { // Stumped
          dismissalText = `stumped b ${bwl}`;
          reactionTitle = "🧤 LIGHTNING FAST STUMPING!";
          reactionText = `Batter danced down the track to hit it out of the ground, completely beaten by the spin of ${bwl}! The keeper collects cleanly and whips off the bails in a flash! Superb glovework!`;
          noiseLevel = 105;
        }
        striker.dismissal = dismissalText;
      }

      state.wkts += 1;
      bowler.balls += 1;
      if (chosenDismissal !== "Run Out") {
        bowler.wkts += 1;
      }
      
      state.thisOverBalls.push({ type: "w", runs: 0 });
      state.fow.push({
        score: state.score,
        wickets: state.wkts,
        over: `${state.oversDone}.${state.ballInOver + 1}`,
        batter: striker?.name || "Batter"
      });

      addComm(state, `OUT! ${striker?.name || "Batter"} ${striker?.dismissal || "out"}. Score: ${state.score}/${state.wkts}`, "wkt");
      
      // Trigger last reaction
      setLastReaction({
        type: "wkt",
        title: reactionTitle,
        text: reactionText,
        noise: noiseLevel,
        dismissalType: chosenDismissal
      });

      // Bring in next batter
      if (state.wkts < state.battingOrder.length - 1) {
        state.strikerIdx = state.nextBatIdx;
        state.nextBatIdx += 1;
      }
    } else {
      if (outcome === "dot") runs = 0;
      else if (outcome === "one") runs = 1;
      else if (outcome === "two") runs = 2;
      else if (outcome === "three") runs = 3;
      else if (outcome === "four") { runs = 4; if (striker) striker.fours += 1; }
      else if (outcome === "six") { runs = 6; if (striker) striker.sixes += 1; }

      state.score += runs;
      bowler.runs += runs;
      bowler.balls += 1;
      if (striker) {
        striker.runs += runs;
        striker.balls += 1;
      }

      state.thisOverBalls.push({ type: String(runs), runs });
      
      const tag = runs === 4 ? "four" : runs === 6 ? "six" : "";
      let highlight = "";
      let rTitle = "";
      let rText = "";
      let rNoise = 60;

      if (runs === 4) {
        highlight = "FOUR! Elegant boundary through the covers.";
        rTitle = "👏 BEAUTIFUL BOUNDARY! FOUR!";
        const options = [
          `An exquisite cover drive by ${striker?.name || "Batter"}! Perfectly timed, piercing the infield and racing away to the boundary fence! Beautiful cricket.`,
          `Crack! A classic straight drive past the bowler. No chance for the long-off fielder as it speeds away for four!`,
          `Sublime late cut! ${striker?.name || "Batter"} opened the face of the bat at the last second, guiding it past third man for a fine four!`
        ];
        rText = options[Math.floor(Math.random() * options.length)];
        rNoise = 92 + Math.floor(Math.random() * 10);
      } else if (runs === 6) {
        highlight = "SIX! Massive strike sailed over the fence!";
        rTitle = "🚀 DEAFENING ROAR! MONSTER SIX!";
        const options = [
          `A gigantic hit by ${striker?.name || "Batter"}! Clean connection, launching the ball high over deep mid-wicket and out of the ground into the palm groves! Lost ball!`,
          `Smashed straight back over the bowler's head! Sails miles into the sky and lands on the roof of the clubhouse! What an incredible maximum!`,
          `Exquisite pick-up shot! Just flicked off the legs and launched deep over backward square leg. Massive power from the batter!`
        ];
        rText = options[Math.floor(Math.random() * options.length)];
        rNoise = 110 + Math.floor(Math.random() * 15);
      } else if (runs === 0) {
        highlight = "Plays a defensive block.";
        rTitle = "🛡️ solid defense";
        rText = `${striker?.name || "Batter"} gets right behind the line and blocks it back safely to ${bwl}. Well bowled, solid response.`;
        rNoise = 50 + Math.floor(Math.random() * 10);
      } else {
        highlight = `${runs} run(s) taken.`;
        rTitle = "🏃 QUICK RUNNING!";
        rText = `${striker?.name || "Batter"} works this into the gap on the leg-side. Excellent call and swift running between the wickets for ${runs}!`;
        rNoise = 75 + Math.floor(Math.random() * 10);
      }

      addComm(state, `${striker?.name || "Batter"} plays: ${highlight}`, tag);
      
      setLastReaction({
        type: runs === 4 ? "four" : runs === 6 ? "six" : runs === 0 ? "dot" : "run",
        title: rTitle,
        text: rText,
        noise: rNoise
      });

      if (runs % 2 === 1) {
        swapStrike(state);
      }
    }

    // Increment valid legal delivery
    state.ballInOver += 1;
    checkEndOfOverOrInnings(state);
  };

  // Check overs completed or innings end
  const checkEndOfOverOrInnings = (state: InningsState) => {
    const isSecondInnings = innings === 2;
    const target = isSecondInnings && inn1 ? inn1.score + 1 : null;

    const allOut = state.wkts >= state.battingOrder.length - 1;
    const limitReached = state.oversDone >= activeMatch.overs;
    const targetChased = target !== null && state.score >= target;

    // Check if Over completed
    if (state.ballInOver >= 6) {
      const overRuns = state.thisOverBalls.reduce((s, b) => s + b.runs, 0);
      const hadWkt = state.thisOverBalls.some(b => b.type === "w");
      state.overHistory.push({
        overNum: state.oversDone + 1,
        runs: overRuns,
        wkt: hadWkt
      });

      // Update bowler overs count
      const bwl = state.currentBowler || "Local Bowler";
      if (state.bowlers[bwl]) {
        state.bowlers[bwl].overs += 1;
        state.bowlers[bwl].balls = 0;
      }

      state.oversDone += 1;
      state.ballInOver = 0;
      state.thisOverBalls = [];
      swapStrike(state);

      // Choose next bowler randomly from other squad players
      const otherBowlers = Object.keys(state.bowlers).filter(name => name !== state.currentBowler);
      if (otherBowlers.length > 0) {
        state.lastBowler = state.currentBowler;
        state.currentBowler = otherBowlers[Math.floor(Math.random() * otherBowlers.length)];
      }
    }

    // Check if Innings finished
    if (allOut || limitReached || targetChased) {
      state.complete = true;
      setIsAutoPlaying(false);

      if (innings === 1) {
        // Prepare Innings 2
        setInn1(state);
        const nextBattingTeam = activeMatch.opponent;
        const nextBowlingTeam = "Koduru Evening Club";

        // Flip roles of squads
        const nextBatters = state.battingOrder.map(b => ({
          name: b.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          out: false,
          dismissal: "",
          batted: false
        }));

        const nextBowlers: { [name: string]: BowlerInnings } = {};
        state.battingOrder.forEach(p => {
          nextBowlers[p.name] = {
            name: p.name,
            overs: 0,
            balls: 0,
            runs: 0,
            wkts: 0,
            maidens: 0
          };
        });

        const defaultBowler = state.battingOrder[0]?.name || "Local Bowler";

        const i2: InningsState = {
          battingTeam: nextBattingTeam,
          bowlingTeam: nextBowlingTeam,
          battingOrder: nextBatters,
          bowlers: nextBowlers,
          strikerIdx: 0,
          nonStrikerIdx: 1,
          nextBatIdx: 2,
          score: 0,
          wkts: 0,
          ballInOver: 0,
          oversDone: 0,
          extras: { wd: 0, nb: 0, b: 0, lb: 0 },
          currentBowler: defaultBowler,
          lastBowler: null,
          overHistory: [],
          thisOverBalls: [],
          fow: [],
          commentary: [
            { over: "0.0", text: `Innings 2 begins. Target score is ${state.score + 1} runs.`, tagClass: "" }
          ],
          complete: false
        };

        setInn2(i2);
        setActiveInnings(i2);
        setInnings(2);
      } else {
        // Complete Match!
        setInn2(state);
        finalizeMatch(inn1!, state);
      }
    } else {
      setActiveInnings(state);
    }
  };

  // Finalize matches and compute results
  const finalizeMatch = (i1: InningsState, i2: InningsState) => {
    const s1 = i1.score;
    const s2 = i2.score;
    let res = "";

    if (s2 > s1) {
      const wktsLeft = i2.battingOrder.length - 1 - i2.wkts;
      res = `${i2.battingTeam} won by ${wktsLeft} wicket${wktsLeft !== 1 ? "s" : ""}`;
    } else if (s1 > s2) {
      res = `${i1.battingTeam} won by ${s1 - s2} run${s1 - s2 !== 1 ? "s" : ""}`;
    } else {
      res = "Match tied!";
    }

    const card: Scorecard = {
      id: "sc_" + Date.now(),
      matchId: activeMatch.id,
      title: activeMatch.title,
      venue: activeMatch.venue,
      date: activeMatch.date,
      overs: activeMatch.overs,
      battingFirst: i1.battingTeam,
      bowlingFirst: i2.battingTeam,
      inn1: i1,
      inn2: i2,
      result: res,
      inningsCount: 2
    };

    onFinishMatch(card);
  };

  // Manual entry runs button
  const handleManualRuns = (runs: number) => {
    if (!activeInnings || activeInnings.complete) return;
    takeSnapshot();

    const state = { ...activeInnings };
    const striker = state.battingOrder[state.strikerIdx];
    if (striker) {
      striker.batted = true;
      striker.runs += runs;
      striker.balls += 1;
      if (runs === 4) striker.fours += 1;
      if (runs === 6) striker.sixes += 1;
    }

    const bwl = state.currentBowler || "Local Bowler";
    const bowler = state.bowlers[bwl];
    if (bowler) {
      bowler.balls += 1;
      bowler.runs += runs;
    }

    state.score += runs;
    state.thisOverBalls.push({ type: String(runs), runs });

    const tag = runs === 4 ? "four" : runs === 6 ? "six" : "";
    let highlight = "";
    let rTitle = "";
    let rText = "";
    let rNoise = 60;

    if (runs === 4) {
      highlight = "FOUR! Hand-scored boundary through the covers.";
      rTitle = "👏 BOUNDARY CRACKED! FOUR!";
      rText = `Fabulous hand-scored four by ${striker?.name || "Batter"}! Dispatched through the off-side gap with absolute surgical precision. The crowd rises to applaud!`;
      rNoise = 95;
    } else if (runs === 6) {
      highlight = "SIX! Hand-scored monster hit over the fence!";
      rTitle = "🚀 ENORMOUS MAXIMA! SIX!";
      rText = `Boom! ${striker?.name || "Batter"} connects sweetly and sails it deep into the crowd! Ground staff are looking for the ball in the bushes. Tremendous strike!`;
      rNoise = 112;
    } else if (runs === 0) {
      highlight = "Dot ball. Safe defense.";
      rTitle = "🛡️ Dot Ball";
      rText = `${striker?.name || "Batter"} blocks it safely. Dot ball added to the tally.`;
      rNoise = 52;
    } else {
      highlight = `${runs} run(s) taken.`;
      rTitle = "🏃 Smart Singles!";
      rText = `Excellent wristy placement and quick calling. Batter picked up ${runs} runs easily.`;
      rNoise = 72;
    }

    addComm(state, `${striker?.name || "Batter"} scores ${runs} run(s). ${highlight}`, tag);

    setLastReaction({
      type: runs === 4 ? "four" : runs === 6 ? "six" : runs === 0 ? "dot" : "run",
      title: rTitle,
      text: rText,
      noise: rNoise
    });

    if (runs % 2 === 1) {
      swapStrike(state);
    }

    state.ballInOver += 1;
    checkEndOfOverOrInnings(state);
  };

  // Manual entry Extras
  const handleManualExtra = (type: "wd" | "nb" | "b" | "lb") => {
    if (!activeInnings || activeInnings.complete) return;
    takeSnapshot();

    const state = { ...activeInnings };
    const bwl = state.currentBowler || "Local Bowler";
    const bowler = state.bowlers[bwl];

    if (type === "wd") {
      state.score += 1;
      state.extras.wd += 1;
      if (bowler) bowler.runs += 1;
      state.thisOverBalls.push({ type: "wd", runs: 1 });
      addComm(state, `Wide ball delivered by ${bwl}.`, "wd");
    } else if (type === "nb") {
      state.score += 1;
      state.extras.nb += 1;
      if (bowler) bowler.runs += 1;
      state.thisOverBalls.push({ type: "nb", runs: 1 });
      addComm(state, `No ball! Crease overstepped.`, "nb");
    } else {
      // Bye or Leg bye
      const runs = 1; // Default to 1, can be customized or toggled
      state.score += runs;
      if (type === "b") state.extras.b += runs;
      else state.extras.lb += runs;

      const striker = state.battingOrder[state.strikerIdx];
      if (striker) {
        striker.batted = true;
        striker.balls += 1;
      }
      if (bowler) bowler.balls += 1;

      state.thisOverBalls.push({ type, runs });
      addComm(state, `${runs} Extra ${type === "b" ? "Bye" : "Leg Bye"} scored.`, "");

      if (runs % 2 === 1) {
        swapStrike(state);
      }
      state.ballInOver += 1;
    }

    checkEndOfOverOrInnings(state);
  };

  // Manual entry wicket
  const handleManualWicket = () => {
    if (!activeInnings || activeInnings.complete) return;
    takeSnapshot();

    const state = { ...activeInnings };
    const striker = state.battingOrder[state.strikerIdx];
    const bwl = state.currentBowler || "Local Bowler";
    const bowler = state.bowlers[bwl];

    // Randomize dismissal type for manual scoring too
    const dismissalTypes = ["Bowled", "Caught", "LBW", "Run Out", "Stumped"];
    const chosenDismissal = dismissalTypes[Math.floor(Math.random() * dismissalTypes.length)];
    let dismissalText = "";
    let reactionTitle = "";
    let reactionText = "";
    let noiseLevel = 100;

    if (striker) {
      striker.out = true;
      striker.batted = true;
      striker.balls += 1;
      
      if (chosenDismissal === "Bowled") {
        dismissalText = `bowled by ${bwl}`;
        reactionTitle = "🎯 CLEAN BOWLED! STUMPS SHATTERED!";
        reactionText = `An absolute seed from ${bwl}! Smashed straight through the defense and sent the stumps cartwheeling. Hand-scored wickets are the best!`;
        noiseLevel = 113;
      } else if (chosenDismissal === "Caught") {
        const fielder = ["Subbu", "Kishore", "Anil", "Prasad", "Sreenath"][Math.floor(Math.random() * 5)];
        dismissalText = `caught ${fielder} b ${bwl}`;
        reactionTitle = "👐 SPECTACULAR SNATCH! CAUGHT!";
        reactionText = `Batter got a thick leading edge, looping high over mid-wicket... and ${fielder} tracks it back perfectly to take a blinder! Out of this world!`;
        noiseLevel = 107;
      } else if (chosenDismissal === "LBW") {
        dismissalText = `lbw b ${bwl}`;
        reactionTitle = "☝️ PLUMB IN FRONT! LBW!";
        reactionText = `Searing yorker caught the batter fully on the back-pad! Umpires raises the finger immediately after a thunderous appeal. Plumb!`;
        noiseLevel = 99;
      } else if (chosenDismissal === "Run Out") {
        const fielder = ["Bala", "Mahesh", "Ram", "Srinivas"][Math.floor(Math.random() * 4)];
        dismissalText = `run out (${fielder})`;
        reactionTitle = "⚡ ROCKET ARM DIRECT HIT!";
        reactionText = `Batter tapped to short cover and scampered for a run, but ${fielder} pick-and-threw in one motion to shatter the non-striker stumps! Out by miles!`;
        noiseLevel = 111;
      } else { // Stumped
        dismissalText = `stumped b ${bwl}`;
        reactionTitle = "🧤 LIGHTNING STUMPING!";
        reactionText = `Batter came down the pitch to smash it but got completely outfoxed by the spin! The keeper collected in a flash and wiped off the bails!`;
        noiseLevel = 104;
      }
      striker.dismissal = dismissalText;
    }

    state.wkts += 1;
    if (bowler) {
      bowler.balls += 1;
      if (chosenDismissal !== "Run Out") {
        bowler.wkts += 1;
      }
    }

    state.thisOverBalls.push({ type: "w", runs: 0 });
    state.fow.push({
      score: state.score,
      wickets: state.wkts,
      over: `${state.oversDone}.${state.ballInOver + 1}`,
      batter: striker?.name || "Batter"
    });

    addComm(state, `OUT! Wicket falls. ${striker?.name} dismissed (${striker?.dismissal}).`, "wkt");

    // Trigger last reaction
    setLastReaction({
      type: "wkt",
      title: reactionTitle,
      text: reactionText,
      noise: noiseLevel,
      dismissalType: chosenDismissal
    });

    if (state.wkts < state.battingOrder.length - 1) {
      state.strikerIdx = state.nextBatIdx;
      state.nextBatIdx += 1;
    }

    state.ballInOver += 1;
    checkEndOfOverOrInnings(state);
  };

  // Board Direct Correction
  const handleShowCorrection = () => {
    if (!activeInnings) return;
    setCorrScore(activeInnings.score);
    setCorrWkts(activeInnings.wkts);
    setCorrOvers(activeInnings.oversDone);
    setCorrBalls(activeInnings.ballInOver);
    setCorrStriker(activeInnings.battingOrder[activeInnings.strikerIdx]?.name || "");
    setCorrNonStriker(activeInnings.battingOrder[activeInnings.nonStrikerIdx]?.name || "");
    setCorrBowler(activeInnings.currentBowler || "");
    setShowCorrection(!showCorrection);
  };

  const handleApplyCorrection = () => {
    if (!activeInnings) return;
    takeSnapshot();

    const state = { ...activeInnings };
    state.score = corrScore;
    state.wkts = corrWkts;
    state.oversDone = corrOvers;
    state.ballInOver = corrBalls;
    
    const sIdx = state.battingOrder.findIndex(p => p.name === corrStriker);
    const nIdx = state.battingOrder.findIndex(p => p.name === corrNonStriker);
    if (sIdx !== -1) state.strikerIdx = sIdx;
    if (nIdx !== -1) state.nonStrikerIdx = nIdx;
    if (corrBowler) state.currentBowler = corrBowler;

    setActiveInnings(state);
    setShowCorrection(false);
    addComm(state, `Scoreboard manually corrected directly to sync with the pitch umpire.`, "");
  };

  // --- RENDERING HELPERS ---
  const striker = activeInnings?.battingOrder[activeInnings.strikerIdx];
  const nonStriker = activeInnings?.battingOrder[activeInnings.nonStrikerIdx];
  const bowler = activeInnings?.bowlers[activeInnings.currentBowler || ""];

  return (
    <div className="space-y-6">
      {/* SCROLLING MARQUEE RAIN TICKER */}
      {isRainInterrupted && (
        <div className="bg-amber-500 text-slate-900 border border-amber-600 rounded-xl overflow-hidden flex items-center shadow-lg h-10 select-none animate-fadeIn">
          <div className="bg-amber-600 text-white px-4 h-full flex items-center font-bold tracking-wider text-[11px] uppercase font-mono z-10 shrink-0 gap-1.5 shadow-md">
            <CloudRain className="w-4 h-4 animate-bounce" /> Rain Stops Play
          </div>
          <div className="flex-1 overflow-hidden relative flex items-center">
            <div className="whitespace-nowrap animate-marquee flex items-center gap-16 pl-4 font-mono font-bold text-xs">
              <span>{rainTickerMessages[tickerMessageIdx]}</span>
              <span>{rainTickerMessages[(tickerMessageIdx + 1) % rainTickerMessages.length]}</span>
            </div>
          </div>
          <div className="z-10 bg-amber-500 h-full flex items-center px-3 shrink-0">
            <button 
              onClick={() => setTickerMessageIdx((prev) => (prev + 1) % rainTickerMessages.length)}
              className="text-slate-950 bg-amber-600 hover:bg-amber-700 hover:text-white px-2.5 py-1 rounded-lg font-bold uppercase text-[9px] font-mono transition shadow-sm cursor-pointer"
            >
              Next Alert 📢
            </button>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-tan/10 pb-3">
        <div>
          <span className="text-[10px] bg-light-amber/15 text-light-amber border border-light-amber/20 px-2.5 py-0.5 rounded font-bold uppercase tracking-widest">
            {activeMatch.title}
          </span>
          <h2 className="font-display text-2xl font-bold uppercase text-tan mt-1.5 flex items-center gap-1.5">
            <Tv className="w-5 h-5 text-tan" /> Live Match Console
          </h2>
        </div>
        <button
          onClick={onExitScorer}
          className="text-xs bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm px-3 py-1.5 rounded-lg transition cursor-pointer font-semibold"
        >
          Exit Portal
        </button>
      </div>

      {/* STUNNING PITCH SCOREBOARD */}
      <div className="bg-board text-white rounded-2xl border-2 border-tan/35 p-5 shadow-2xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-turf-light/5 rounded-full filter blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center">
          {/* Batting Team name */}
          <div className="text-center">
            <div className="text-xs tracking-widest font-bold text-emerald-100 uppercase font-mono">
              {activeInnings?.battingTeam || "Batting Team"} (Innings {innings})
            </div>
            <div className="text-[10px] text-emerald-300 uppercase tracking-wider font-bold mt-0.5">
              vs {activeInnings?.bowlingTeam || "Bowling Team"} · {activeMatch.venue}
            </div>
          </div>

          {/* LED Digital Score Block */}
          <div className="my-5 text-center">
            <div className="font-display text-7xl sm:text-8xl font-black text-emerald-300 tracking-tight leading-none drop-shadow-[0_0_15px_rgba(16,185,129,0.35)] select-none">
              {activeInnings?.score}<span className="text-4xl sm:text-5xl text-emerald-100/75 font-normal">/{activeInnings?.wkts}</span>
            </div>
          </div>

          {/* Innings Statistics Row */}
          <div className="grid grid-cols-3 gap-6 w-full max-w-md text-center border-t border-b border-tan/10 py-3 font-mono text-xs text-emerald-100/80">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider mb-0.5">Overs</div>
              <div className="text-sm font-bold text-white">
                {activeInnings?.oversDone}.{activeInnings?.ballInOver} / {activeMatch.overs}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider mb-0.5">Run Rate</div>
              <div className="text-sm font-bold text-white">
                {activeInnings && (activeInnings.oversDone * 6 + activeInnings.ballInOver) > 0
                  ? (activeInnings.score / ((activeInnings.oversDone * 6 + activeInnings.ballInOver) / 6)).toFixed(2)
                  : "0.00"}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider mb-0.5">Innings</div>
              <div className="text-sm font-bold text-white">{innings} of 2</div>
            </div>
          </div>

          {/* Target Score or requirement line */}
          {innings === 2 && inn1 && (
            <div className="mt-4 text-xs bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 px-4 py-1.5 rounded-full font-bold uppercase tracking-wider">
              {activeInnings && activeInnings.score >= inn1.score + 1 ? (
                <span>🎉 CHASE SUCCESSFUL</span>
              ) : (
                <span>
                  Need {inn1.score + 1 - (activeInnings?.score || 0)} runs off {activeMatch.overs * 6 - ((activeInnings?.oversDone || 0) * 6 + (activeInnings?.ballInOver || 0))} balls
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* STADIUM SOUND REACTION & BROADCAST VIEWER */}
      {lastReaction && (
        <div className="bg-slate-950 text-white rounded-2xl border-2 border-slate-800 p-4.5 shadow-xl relative overflow-hidden animate-fadeIn">
          {/* Decibel Level Meter */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-slate-400">Stadium Crowd Sound Response</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-400">{lastReaction.noise} dB</span>
              <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden flex">
                <div 
                  style={{ width: `${Math.min(100, (lastReaction.noise / 125) * 100)}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    lastReaction.noise > 105 
                      ? "bg-gradient-to-r from-amber-500 to-rose-600 animate-pulse" 
                      : lastReaction.noise > 85 
                        ? "bg-amber-400" 
                        : "bg-emerald-500"
                  }`}
                />
              </div>
              <button 
                onClick={() => setLastReaction(null)} 
                className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          {/* Reaction Title & Description */}
          <div>
            <h4 className={`text-sm font-black tracking-wide uppercase font-display flex items-center gap-2 ${
              lastReaction.type === "wkt" 
                ? "text-rose-400" 
                : lastReaction.type === "six" 
                  ? "text-emerald-400" 
                  : lastReaction.type === "four" 
                    ? "text-amber-400" 
                    : lastReaction.type === "weather"
                      ? "text-blue-400"
                      : "text-slate-300"
            }`}>
              {lastReaction.type === "four" && "🏏"}
              {lastReaction.type === "six" && "🚀"}
              {lastReaction.type === "wkt" && "☝️"}
              {lastReaction.type === "weather" && "☔"}
              {lastReaction.title}
            </h4>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed font-sans font-medium">
              {lastReaction.text}
            </p>
          </div>
          
          {/* Dismissal Detail tag */}
          {lastReaction.type === "wkt" && lastReaction.dismissalType && (
            <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-lg text-[10px] font-bold text-rose-300 uppercase tracking-wider font-mono">
              🏏 IN-DEPHT OUTCOME: {lastReaction.dismissalType} DISMISSAL TRIGGERED SUCCESSFULLY
            </div>
          )}
        </div>
      )}

      {/* WEATHER CONTROLS & FORECAST */}
      <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left: Weather Status Indicators */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-widest font-mono text-tan-dim mb-1">Ground Weather</div>
            <div className="flex items-center gap-2">
              {weather === "Sunny" && <Sun className="w-6 h-6 text-amber-500 animate-spin-slow" />}
              {weather === "Overcast" && <CloudSun className="w-6 h-6 text-slate-400" />}
              {weather === "Drizzle" && <CloudRain className="w-6 h-6 text-blue-400" />}
              {weather === "Rain" && <CloudLightning className="w-6 h-6 text-indigo-500" />}
              
              <div>
                <div className="text-sm font-bold text-chalk">{weather}</div>
                <div className="text-[10px] text-chalk-dim">Koduru MPPS Cricket Ground</div>
              </div>
            </div>
          </div>
          
          {/* Weather simulator switcher buttons */}
          <div className="flex gap-1 mt-2.5">
            {(["Sunny", "Overcast", "Drizzle", "Rain"] as const).map((w) => (
              <button
                key={w}
                onClick={() => {
                  setWeather(w);
                  if (w === "Rain" || w === "Drizzle") {
                    setIsRainInterrupted(true);
                    setIsAutoPlaying(false);
                    setLastReaction({
                      type: "weather",
                      title: "☔ RAIN DELAYS PLAY!",
                      text: `Heavy Andhra clouds burst open. Ground staff scramble to bring pitch covers! Play is temporarily suspended until outfield dries. Check the news banner above.`,
                      noise: 45
                    });
                  } else {
                    setIsRainInterrupted(false);
                    setLastReaction({
                      type: "weather",
                      title: "☀️ SUNSHINE IN KODURU!",
                      text: `Skies have cleared up and the warm Andhra sun is fully out. Play is set to resume under crisp conditions!`,
                      noise: 70
                    });
                  }
                }}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded border cursor-pointer transition ${
                  weather === w 
                    ? "bg-tan text-white border-transparent shadow-sm font-black" 
                    : "bg-white text-chalk-dim border-tan/10 hover:border-tan/35 hover:bg-slate-50"
                }`}
              >
                {w === "Sunny" && "☀️"}
                {w === "Overcast" && "☁️"}
                {w === "Drizzle" && "🌦️"}
                {w === "Rain" && "⛈️"} {w}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Rain Controller Toggle */}
        <div className="bg-turf-dark p-3 rounded-lg border border-tan/10 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-widest font-mono text-tan-dim mb-1">Match Delays</div>
            <p className="text-[10px] text-chalk-dim leading-relaxed">
              Manually halt/resume play to simulate wet outfield or rain-stopped-play bulletins.
            </p>
          </div>
          
          <button
            onClick={() => {
              const targetState = !isRainInterrupted;
              setIsRainInterrupted(targetState);
              if (targetState) {
                setIsAutoPlaying(false);
                if (weather !== "Rain" && weather !== "Drizzle") setWeather("Rain");
                setLastReaction({
                  type: "weather",
                  title: "☔ PLAY SUSPENDED: RAIN!",
                  text: "Match officially halted due to heavy rain at the Koduru turf. Covers are brought on and players are leaving the field.",
                  noise: 40
                });
              } else {
                setWeather("Sunny");
                setLastReaction({
                  type: "weather",
                  title: "☀️ PLAY RESUMED!",
                  text: "Covers removed! Play has officially restarted. Batter ready to face the bowler.",
                  noise: 75
                });
              }
            }}
            className={`w-full py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-sm text-center ${
              isRainInterrupted 
                ? "bg-amber-500 hover:bg-amber-600 text-slate-900 animate-pulse font-black" 
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {isRainInterrupted ? "⚠️ Resume Play" : "☔ Trigger Rain Delay"}
          </button>
        </div>

        {/* Right: Weather Forecast Card */}
        <div className="bg-white p-2.5 rounded-lg border border-tan/10 font-mono text-[10px] space-y-1.5 flex flex-col justify-center">
          <div className="text-[10px] font-bold text-tan uppercase tracking-wider border-b border-tan/5 pb-1 flex items-center gap-1">
            <Thermometer className="w-3.5 h-3.5 text-rose-500" /> Koduru 3-Day Forecast
          </div>
          <div className="space-y-1 text-chalk-dim">
            <div className="flex justify-between font-bold text-chalk">
              <span>Today (Fri)</span>
              <span>32°C ☀️ Sunny</span>
            </div>
            <div className="flex justify-between">
              <span>Sat (Match-2)</span>
              <span>30°C ☁️ Overcast</span>
            </div>
            <div className="flex justify-between">
              <span>Sun (Finals)</span>
              <span>27°C ⛈️ Rain (75%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* STRIKE DETAILS & CURRENT BOWLER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Batters */}
        <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md space-y-3">
          <div className="text-xs font-bold text-tan uppercase tracking-wider mb-2">Current Batting Strike</div>
          <div className="space-y-2.5">
            {striker && (
              <div className="flex items-center justify-between p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg border-l-4 border-emerald-600">
                <div>
                  <div className="text-xs font-bold text-chalk flex items-center gap-1">
                    🏏 {striker.name}*
                  </div>
                  <div className="text-[10px] text-chalk-dim font-mono mt-0.5">4s: {striker.fours} · 6s: {striker.sixes}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-emerald-800">{striker.runs}</div>
                  <div className="text-[10px] text-chalk-dim font-mono">{striker.balls} balls</div>
                </div>
              </div>
            )}

            {nonStriker && (
              <div className="flex items-center justify-between p-3 bg-turf-dark rounded-lg border-l-4 border-emerald-300">
                <div>
                  <div className="text-xs font-semibold text-chalk-dim">
                    {nonStriker.name}
                  </div>
                  <div className="text-[10px] text-chalk-dim font-mono mt-0.5">4s: {nonStriker.fours} · 6s: {nonStriker.sixes}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-chalk-dim">{nonStriker.runs}</div>
                  <div className="text-[10px] text-chalk-dim font-mono">{nonStriker.balls} balls</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bowlers */}
        <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md space-y-3 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-tan uppercase tracking-wider mb-2">Bowling Performance</div>
            {bowler && (
              <div className="p-3 bg-rose-50/40 border border-rose-100 rounded-lg border-l-4 border-rose-500 flex justify-between items-center">
                <div>
                  <div className="text-xs font-bold text-chalk">🥎 {bowler.name}</div>
                  <div className="text-[10px] text-chalk-dim font-mono mt-0.5">
                    Economy: {bowler.balls > 0 ? (bowler.runs / ((bowler.overs * 6 + bowler.balls) / 6)).toFixed(2) : (bowler.overs > 0 ? (bowler.runs / bowler.overs).toFixed(2) : "0.00")}
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="font-bold text-chalk">{bowler.overs}.{bowler.balls} Overs</div>
                  <div className="text-rose-600 font-bold">{bowler.runs} runs · {bowler.wkts} wkts</div>
                </div>
              </div>
            )}
          </div>

          {/* Current Over Tracker */}
          <div className="pt-2 border-t border-tan/5">
            <div className="text-[10px] uppercase font-bold tracking-wider text-chalk-dim mb-1.5 font-mono">Current Over Tracker</div>
            <div className="flex flex-wrap gap-1.5">
              {activeInnings?.thisOverBalls.map((b, idx) => {
                let badgeClass = "bg-chalk/5 text-chalk-dim border-chalk/15";
                let label = b.type;
                if (b.type === "w") {
                  badgeClass = "bg-rose-600 text-white border-rose-700";
                  label = "W";
                } else if (b.runs === 4) {
                  badgeClass = "bg-blue-600 text-white border-blue-700 font-bold";
                  label = "4";
                } else if (b.runs === 6) {
                  badgeClass = "bg-light-amber text-board border-light-amber font-bold";
                  label = "6";
                }

                return (
                  <span 
                    key={idx}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono border shadow-sm ${badgeClass}`}
                  >
                    {label}
                  </span>
                );
              })}
              {(!activeInnings?.thisOverBalls || activeInnings.thisOverBalls.length === 0) && (
                <span className="text-xs italic text-chalk-dim font-mono">Over starting...</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODE CONTROLS */}
      <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md space-y-4">
        {/* Toggle Mode Buttons */}
        <div className="flex gap-2 border-b border-tan/10 pb-3">
          <button
            onClick={() => setMode("sim")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
              mode === "sim" 
                ? "bg-tan text-white border-none" 
                : "bg-turf-dark text-emerald-800 border border-emerald-100 hover:bg-turf"
            }`}
          >
            <Dices className="w-4 h-4" /> Stochastic Simulator
          </button>
          <button
            onClick={() => { setMode("manual"); setIsAutoPlaying(false); }}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
              mode === "manual" 
                ? "bg-tan text-white border-none" 
                : "bg-turf-dark text-emerald-800 border border-emerald-100 hover:bg-turf"
            }`}
          >
            <Keyboard className="w-4 h-4" /> Pitch Manual Scoring
          </button>
        </div>

        {/* SIMULATION PANEL */}
        {mode === "sim" && (
          <div className="space-y-4 animate-fadeIn">
            {/* Risk Levels Selector */}
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-mono text-tan font-bold mb-2">Batting Tactics / Risk</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setRisk("safe")}
                  className={`flex flex-col items-center p-2 rounded-lg border text-center transition cursor-pointer ${
                    risk === "safe" 
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800" 
                      : "border-tan/10 bg-white text-chalk-dim hover:text-chalk hover:border-tan/20"
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">🛡 Safe</span>
                  <span className="text-[9px] opacity-70 mt-0.5">block & singles</span>
                </button>
                <button
                  onClick={() => setRisk("normal")}
                  className={`flex flex-col items-center p-2 rounded-lg border text-center transition cursor-pointer ${
                    risk === "normal" 
                      ? "border-emerald-800 bg-emerald-100 text-emerald-900" 
                      : "border-tan/10 bg-white text-chalk-dim hover:text-chalk hover:border-tan/20"
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">⚖ Balanced</span>
                  <span className="text-[9px] opacity-70 mt-0.5">normal run chase</span>
                </button>
                <button
                  onClick={() => setRisk("agg")}
                  className={`flex flex-col items-center p-2 rounded-lg border text-center transition cursor-pointer ${
                    risk === "agg" 
                      ? "border-rose-600 bg-rose-50 text-rose-800" 
                      : "border-tan/10 bg-white text-chalk-dim hover:text-chalk hover:border-tan/20"
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">🔥 Aggressive</span>
                  <span className="text-[9px] opacity-70 mt-0.5">reach for boundaries</span>
                </button>
              </div>
            </div>

            {/* Play controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-tan/5">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePlayNextBall}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                  disabled={activeInnings?.complete}
                >
                  <ChevronRight className="w-4 h-4" /> Next Ball
                </button>

                <button
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold tracking-wider uppercase transition cursor-pointer ${
                    isAutoPlaying 
                      ? "bg-rose-600 text-white hover:bg-rose-500" 
                      : "bg-chalk/5 text-chalk hover:bg-chalk/10 border border-chalk/15"
                  }`}
                  disabled={activeInnings?.complete}
                >
                  {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-chalk" />}
                  {isAutoPlaying ? "Pause Auto" : "Autoplay"}
                </button>
              </div>

              {/* Simulation speed */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-chalk-dim font-mono">Speed</span>
                <select
                  value={autoSpeed}
                  onChange={e => setAutoSpeed(parseInt(e.target.value))}
                  className="bg-white text-chalk text-xs border border-tan/20 rounded px-2.5 py-1 font-mono outline-none"
                >
                  <option value="1200">Slow (1.2s)</option>
                  <option value="600">Normal (0.6s)</option>
                  <option value="150">Fast (150ms)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* MANUAL ENTRY PANEL */}
        {mode === "manual" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-mono text-tan font-bold mb-2">Runs Off Bat</label>
              <div className="grid grid-cols-6 gap-2">
                {[0, 1, 2, 3, 4, 6].map(runs => {
                  let btnColor = "bg-white hover:bg-emerald-50 text-emerald-900 border border-tan/15";
                  if (runs === 4) btnColor = "bg-blue-600 hover:bg-blue-500 text-white border-blue-700";
                  if (runs === 6) btnColor = "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 font-bold";

                  return (
                    <button
                      key={runs}
                      onClick={() => handleManualRuns(runs)}
                      className={`py-2 rounded-lg font-mono font-bold text-sm transition cursor-pointer ${btnColor}`}
                    >
                      {runs}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-mono text-tan font-bold mb-2">Extras & Penalties</label>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleManualExtra("wd")}
                  className="py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-tan/15 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Wide (+1)
                </button>
                <button
                  onClick={() => handleManualExtra("nb")}
                  className="py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-tan/15 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  No Ball (+1)
                </button>
                <button
                  onClick={() => handleManualExtra("b")}
                  className="py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-tan/15 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Bye (+1)
                </button>
                <button
                  onClick={() => handleManualExtra("lb")}
                  className="py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-tan/15 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Leg Bye (+1)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-tan/5">
              <button
                onClick={handleManualWicket}
                className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
              >
                🏏 Wicket
              </button>

              <button
                onClick={handleUndo}
                disabled={historyStack.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Undo Last Ball
              </button>

              <button
                onClick={handleShowCorrection}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-chalk/5 hover:bg-chalk/10 text-chalk border border-chalk/15 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                🛠 Override Scoreboard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SCOREBOARD OVERRIDE PANEL */}
      {showCorrection && activeInnings && (
        <div className="bg-board-light p-5 rounded-xl border-2 border-rope-red/30 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center gap-2 border-b border-tan/10 pb-2">
            <ShieldAlert className="w-5 h-5 text-rope-red" />
            <h3 className="font-display text-lg font-bold text-chalk uppercase">Scoreboard Synchronization Mode</h3>
          </div>
          <p className="text-[11px] text-chalk-dim leading-relaxed">
            Enter the live figures from the field. This action overwrites current totals to prevent discrepancy issues during manual scoring.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Total Runs</label>
              <input
                type="number"
                value={corrScore}
                onChange={e => setCorrScore(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-white text-chalk font-mono px-3 py-1.5 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Wickets</label>
              <input
                type="number"
                value={corrWkts}
                onChange={e => setCorrWkts(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-white text-chalk font-mono px-3 py-1.5 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Overs Completed</label>
              <input
                type="number"
                value={corrOvers}
                onChange={e => setCorrOvers(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-white text-chalk font-mono px-3 py-1.5 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Balls this Over (0-5)</label>
              <input
                type="number"
                min="0"
                max="5"
                value={corrBalls}
                onChange={e => setCorrBalls(Math.min(5, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-full bg-white text-chalk font-mono px-3 py-1.5 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Striker</label>
              <select
                value={corrStriker}
                onChange={e => setCorrStriker(e.target.value)}
                className="w-full bg-white text-chalk text-xs py-2 px-2 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              >
                {activeInnings.battingOrder.map(b => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Non-Striker</label>
              <select
                value={corrNonStriker}
                onChange={e => setCorrNonStriker(e.target.value)}
                className="w-full bg-white text-chalk text-xs py-2 px-2 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              >
                {activeInnings.battingOrder.map(b => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase text-chalk-dim mb-1 font-semibold">Active Bowler</label>
              <select
                value={corrBowler}
                onChange={e => setCorrBowler(e.target.value)}
                className="w-full bg-white text-chalk text-xs py-2 px-2 border border-tan/20 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
              >
                {Object.keys(activeInnings.bowlers).map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => setShowCorrection(false)}
              className="px-3.5 py-1.5 bg-transparent hover:bg-chalk/5 text-chalk border border-chalk/10 text-xs font-semibold rounded-lg transition"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyCorrection}
              className="px-4 py-1.5 bg-rope-red hover:bg-rope-red/90 text-white text-xs font-bold uppercase rounded-lg transition"
            >
              Synchronize Board
            </button>
          </div>
        </div>
      )}

      {/* COMMENTARY COMPARTMENT */}
      <div className="bg-board-light p-4 rounded-xl border border-tan/15 shadow-md">
        <div className="text-xs font-bold text-tan uppercase tracking-wider mb-2 font-mono">Real-time Ball Commentary</div>
        <div className="max-h-56 overflow-y-auto space-y-2 pr-1 divide-y divide-tan/5">
          {activeInnings?.commentary.map((c, idx) => {
            let label = "";
            let color = "";
            if (c.tagClass === "wkt") { label = "WKT"; color = "bg-rose-600 text-white"; }
            else if (c.tagClass === "four") { label = "FOUR"; color = "bg-blue-600 text-white"; }
            else if (c.tagClass === "six") { label = "SIX"; color = "bg-emerald-600 text-white font-bold"; }
            else if (c.tagClass === "wd") { label = "WIDE"; color = "bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold"; }
            else if (c.tagClass === "nb") { label = "NO BALL"; color = "bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold"; }

            return (
              <div key={idx} className="flex gap-3 text-xs pt-2.5 first:pt-0 leading-relaxed">
                <span className="font-mono text-tan-dim font-bold min-w-[34px]">{c.over}</span>
                <span className="flex-1 text-chalk">
                  {label && (
                    <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded mr-1.5 uppercase ${color}`}>
                      {label}
                    </span>
                  )}
                  {c.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
