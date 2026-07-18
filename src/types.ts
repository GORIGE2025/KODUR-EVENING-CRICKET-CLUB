export enum PlayerRole {
  BATSMAN = "Batsman",
  BOWLER = "Bowler",
  ALL_ROUNDER = "All-Rounder",
  WICKETKEEPER = "Wicketkeeper"
}

export enum BattingStyle {
  RIGHT_HAND = "Right-Hand Bat",
  LEFT_HAND = "Left-Hand Bat"
}

export enum BowlingStyle {
  RIGHT_ARM_FAST = "Right-Arm Fast",
  RIGHT_ARM_SPIN = "Right-Arm Spin",
  LEFT_ARM_FAST = "Left-Arm Fast",
  LEFT_ARM_SPIN = "Left-Arm Spin",
  NONE = "None"
}

export enum AvailabilityStatus {
  AVAILABLE = "Available",
  UNAVAILABLE = "Unavailable",
  TENTATIVE = "Tentative",
  UNDECIDED = "Undecided"
}

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  matchesPlayed: number;
  runsScored: number;
  wicketsTaken: number;
  highestScore: number;
  availability: AvailabilityStatus;
  contactNumber?: string;
}

export enum MatchStatus {
  SCHEDULED = "Scheduled",
  LIVE = "Live",
  COMPLETED = "Completed"
}

export interface Match {
  id: string;
  title: string;
  opponent: string;
  date: string;
  time: string;
  venue: string;
  overs: number;
  status: MatchStatus;
  result?: string;
  scorecardId?: string; // Links to a saved completed scorecard
}

export interface BatterInnings {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  out: boolean;
  dismissal: string;
  batted: boolean;
}

export interface BowlerInnings {
  name: string;
  overs: number;
  balls: number;
  runs: number;
  wkts: number;
  maidens: number;
}

export interface Extras {
  wd: number; // wide
  nb: number; // no ball
  b: number;  // bye
  lb: number; // leg bye
}

export interface FallOfWicket {
  score: number;
  wickets: number;
  over: string;
  batter: string;
}

export interface OverHistoryItem {
  overNum: number;
  runs: number;
  wkt: boolean;
}

export interface BallDetail {
  type: string; // "0" - "6", "wd", "nb", "w", "b", "lb"
  runs: number;
}

export interface CommentaryItem {
  over: string;
  text: string;
  tagClass?: "four" | "six" | "wkt" | "wd" | "nb" | "";
}

export interface InningsState {
  battingTeam: string;
  bowlingTeam: string;
  battingOrder: BatterInnings[];
  bowlers: { [name: string]: BowlerInnings };
  strikerIdx: number;
  nonStrikerIdx: number;
  nextBatIdx: number;
  score: number;
  wkts: number;
  ballInOver: number;
  oversDone: number;
  extras: Extras;
  currentBowler: string | null;
  lastBowler: string | null;
  overHistory: OverHistoryItem[];
  thisOverBalls: BallDetail[];
  fow: FallOfWicket[];
  commentary: CommentaryItem[];
  complete: boolean;
}

export interface Scorecard {
  id: string;
  matchId: string;
  title: string;
  venue: string;
  date: string;
  overs: number;
  battingFirst: string;
  bowlingFirst: string;
  inn1: InningsState;
  inn2?: InningsState;
  result: string;
  inningsCount: number;
}
