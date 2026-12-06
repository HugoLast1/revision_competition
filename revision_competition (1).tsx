import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  runTransaction,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';

// ============================================================================
// 0. INLINE ICON COMPONENTS & ERROR BOUNDARY (REACT 18 SAFE)
// ============================================================================
const SvgIcon = ({ children, className = 'w-4 h-4', strokeWidth = 2 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Trophy = (p) => (
  <SvgIcon {...p}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </SvgIcon>
);
const Flame = (p) => (
  <SvgIcon {...p}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </SvgIcon>
);
const Clock = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </SvgIcon>
);
const Plus = (p) => (
  <SvgIcon {...p}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </SvgIcon>
);
const Minus = (p) => (
  <SvgIcon {...p}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </SvgIcon>
);
const Shield = (p) => (
  <SvgIcon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </SvgIcon>
);
const Award = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </SvgIcon>
);
const BarChart3 = (p) => (
  <SvgIcon {...p}>
    <path d="M3 3v18h18" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </SvgIcon>
);
const History = (p) => (
  <SvgIcon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </SvgIcon>
);
const Settings = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </SvgIcon>
);
const User = (p) => (
  <SvgIcon {...p}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </SvgIcon>
);
const Users = (p) => (
  <SvgIcon {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </SvgIcon>
);
const Search = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </SvgIcon>
);
const Calendar = (p) => (
  <SvgIcon {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </SvgIcon>
);
const Edit3 = (p) => (
  <SvgIcon {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </SvgIcon>
);
const Trash2 = (p) => (
  <SvgIcon {...p}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </SvgIcon>
);
const CheckCircle2 = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 11 14 15 10" />
  </SvgIcon>
);
const AlertTriangle = (p) => (
  <SvgIcon {...p}>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </SvgIcon>
);
const X = (p) => (
  <SvgIcon {...p}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </SvgIcon>
);
const ChevronUp = (p) => (
  <SvgIcon {...p}>
    <polyline points="18 15 12 9 6 15" />
  </SvgIcon>
);
const ChevronDown = (p) => (
  <SvgIcon {...p}>
    <polyline points="6 9 12 15 18 9" />
  </SvgIcon>
);
const ArrowUpRight = (p) => (
  <SvgIcon {...p}>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </SvgIcon>
);
const ArrowDownRight = (p) => (
  <SvgIcon {...p}>
    <line x1="7" y1="7" x2="17" y2="17" />
    <polyline points="17 7 17 17 7 17" />
  </SvgIcon>
);
const Sparkles = (p) => (
  <SvgIcon {...p}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </SvgIcon>
);
const LogOut = (p) => (
  <SvgIcon {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </SvgIcon>
);
const Lock = (p) => (
  <SvgIcon {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </SvgIcon>
);
const Unlock = (p) => (
  <SvgIcon {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </SvgIcon>
);
const RefreshCw = (p) => (
  <SvgIcon {...p}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </SvgIcon>
);
const BookOpen = (p) => (
  <SvgIcon {...p}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </SvgIcon>
);
const Activity = (p) => (
  <SvgIcon {...p}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </SvgIcon>
);
const Database = (p) => (
  <SvgIcon {...p}>
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
  </SvgIcon>
);
const Play = (p) => (
  <SvgIcon {...p}>
    <polygon points="5 3 19 12 5 21 5 3" />
  </SvgIcon>
);
const Copy = (p) => (
  <SvgIcon {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </SvgIcon>
);
const Check = (p) => (
  <SvgIcon {...p}>
    <polyline points="20 6 9 17 4 12" />
  </SvgIcon>
);

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Unexpected rendering error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-black text-rose-400">Something went wrong</h2>
            <p className="text-xs text-slate-300">{this.state.errorMsg}</p>
            <button
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 1. FIREBASE INITIALIZATION & CONFIGURATION
// ============================================================================
// Paste your real Firebase Web App credentials below before deploying to Vercel
// or Firebase Hosting so every friend connects to the exact same database.
const FALLBACK_FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:000000000000000000"
};

let firebaseConfig = FALLBACK_FIREBASE_CONFIG;
let isUsingInjectedConfig = false;

try {
  // 1. Check if custom config was saved via the wizard in browser storage
  const savedCustomCfg = typeof window !== 'undefined' ? localStorage.getItem('revision_league_custom_firebase_config') : null;
  if (savedCustomCfg) {
    firebaseConfig = JSON.parse(savedCustomCfg);
    isUsingInjectedConfig = true;
  } else if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    firebaseConfig = typeof __firebase_config === 'string'
      ? JSON.parse(__firebase_config)
      : __firebase_config;
    isUsingInjectedConfig = true;
  } else if (typeof window !== 'undefined' && window.__firebase_config) {
    firebaseConfig = typeof window.__firebase_config === 'string'
      ? JSON.parse(window.__firebase_config)
      : window.__firebase_config;
    isUsingInjectedConfig = true;
  }
} catch (e) {
  console.warn("Could not parse Firebase config, using fallback:", e);
}

function isValidFirebaseConfig(cfg) {
  return Boolean(
    cfg &&
    cfg.apiKey &&
    cfg.apiKey !== "YOUR_FIREBASE_API_KEY" &&
    cfg.projectId &&
    cfg.projectId !== "your-project-id"
  );
}

const isFirebaseConfigured = isValidFirebaseConfig(firebaseConfig);

const appId = typeof __app_id !== 'undefined' ? __app_id : 'revision-competition-prod';

let firebaseApp = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  } catch (err) {
    console.error("Firebase initialization error:", err);
  }
}

// ============================================================================
// 2. CONSTANTS, DATE & WEEK HELPERS (MONDAY – SUNDAY COMPETITION CYCLE)
// ============================================================================
const SUBJECT_PRESETS = [
  { name: 'Maths', color: '#3B82F6' },
  { name: 'Biology', color: '#10B981' },
  { name: 'Chemistry', color: '#8B5CF6' },
  { name: 'Physics', color: '#06B6D4' },
  { name: 'English', color: '#F59E0B' },
  { name: 'History', color: '#EF4444' },
  { name: 'Computer Science', color: '#6366F1' },
  { name: 'Geography', color: '#14B8A6' },
  { name: 'Economics', color: '#EC4899' },
  { name: 'Other', color: '#94A3B8' }
];

const PLAYER_COLORS = [
  '#FBBF24', '#F59E0B', '#D97706', '#B45309', // Golds
  '#E2E8F0', '#94A3B8', '#64748B', '#38BDF8', // Silvers
  '#FB923C', '#EA580C', '#10B981', '#A855F7'  // Bronzes
];

const INITIAL_PLAYERS = [
  { id: 'player_a', name: 'Player A', league: 'gold', previousRank: 1, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_b', name: 'Player B', league: 'gold', previousRank: 2, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_c', name: 'Player C', league: 'gold', previousRank: 3, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_d', name: 'Player D', league: 'gold', previousRank: 4, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_e', name: 'Player E', league: 'silver', previousRank: 1, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_f', name: 'Player F', league: 'silver', previousRank: 2, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_g', name: 'Player G', league: 'silver', previousRank: 3, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_h', name: 'Player H', league: 'silver', previousRank: 4, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_i', name: 'Player I', league: 'bronze', previousRank: 1, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_j', name: 'Player J', league: 'bronze', previousRank: 2, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_k', name: 'Player K', league: 'bronze', previousRank: 3, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] },
  { id: 'player_l', name: 'Player L', league: 'bronze', previousRank: 4, linkedUid: null, linkedEmail: '', weeklyWins: 0, promotionsCount: 0, leagueHistory: [] }
];

// Returns YYYY-MM-DD in local time
function toDateStr(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Gets Monday 00:00:00 of the week containing `dateObj`
function getWeekStart(dateObj = new Date()) {
  const d = new Date(dateObj);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0 = Sun, 1 = Mon...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

// Gets Sunday 23:59:59.999 of the week containing `dateObj`
function getWeekEnd(dateObj = new Date()) {
  const start = getWeekStart(dateObj);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

function getWeekId(dateObj = new Date()) {
  return toDateStr(getWeekStart(dateObj));
}

function formatDuration(totalMinutes) {
  const mins = Math.max(0, Math.round(totalMinutes || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatHoursDecimal(totalMinutes) {
  return ((totalMinutes || 0) / 60).toFixed(1) + 'h';
}

function getSubjectColor(subjectName) {
  const found = SUBJECT_PRESETS.find(
    (s) => s.name.toLowerCase() === (subjectName || '').toLowerCase()
  );
  if (found) return found.color;
  // Deterministic fallback color from string hash
  let hash = 0;
  for (let i = 0; i < (subjectName || '').length; i++) {
    hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = ['#38BDF8', '#A78BFA', '#F472B6', '#34D399', '#FBBF24', '#FB7185'];
  return palette[Math.abs(hash) % palette.length];
}

// Calculate consecutive-day revision streak up to today or yesterday
function calculateStreak(playerLogs) {
  if (!playerLogs || playerLogs.length === 0) return 0;
  const uniqueDates = Array.from(new Set(playerLogs.map((l) => l.date))).sort().reverse();
  const todayStr = toDateStr(new Date());
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yesterdayStr = toDateStr(yest);

  if (uniqueDates[0] !== todayStr && uniqueDates[0] !== yesterdayStr) {
    return 0;
  }

  let streak = 1;
  let current = new Date(uniqueDates[0] + 'T12:00:00');
  for (let i = 1; i < uniqueDates.length; i++) {
    const expectedPrev = new Date(current);
    expectedPrev.setDate(expectedPrev.getDate() - 1);
    if (uniqueDates[i] === toDateStr(expectedPrev)) {
      streak++;
      current = expectedPrev;
    } else {
      break;
    }
  }
  return streak;
}

// Compute earned badges dynamically from player stats & history
function computeBadges(player, stats) {
  const totalHours = (stats?.totalMinutes || 0) / 60;
  const sessionCount = stats?.sessionCount || 0;
  const streak = stats?.streak || 0;
  const weeklyWins = player?.weeklyWins || 0;
  const promotions = player?.promotionsCount || 0;

  return [
    {
      id: 'first_session',
      title: 'First Step',
      desc: 'Logged first revision session',
      unlocked: sessionCount >= 1,
      icon: '🎯',
      color: 'from-sky-500/20 to-blue-600/20 border-sky-500/40 text-sky-300'
    },
    {
      id: '10_hours',
      title: '10 Hours Club',
      desc: 'Completed 10+ total revision hours',
      unlocked: totalHours >= 10,
      icon: '⚡',
      color: 'from-emerald-500/20 to-teal-600/20 border-emerald-500/40 text-emerald-300'
    },
    {
      id: '25_hours',
      title: '25 Hours Grinder',
      desc: 'Completed 25+ total revision hours',
      unlocked: totalHours >= 25,
      icon: '🔥',
      color: 'from-orange-500/20 to-amber-600/20 border-orange-500/40 text-orange-300'
    },
    {
      id: '50_hours',
      title: '50 Hours Scholar',
      desc: 'Completed 50+ total revision hours',
      unlocked: totalHours >= 50,
      icon: '💎',
      color: 'from-indigo-500/20 to-purple-600/20 border-indigo-500/40 text-indigo-300'
    },
    {
      id: '100_hours',
      title: 'Centurion (100h)',
      desc: 'Reached 100+ total revision hours',
      unlocked: totalHours >= 100,
      icon: '👑',
      color: 'from-amber-400/25 to-yellow-600/25 border-amber-400/50 text-amber-300'
    },
    {
      id: 'streak_5',
      title: '5-Day Streak',
      desc: 'Revised 5 consecutive days in a row',
      unlocked: streak >= 5,
      icon: '📅',
      color: 'from-rose-500/20 to-pink-600/20 border-rose-500/40 text-rose-300'
    },
    {
      id: 'weekly_winner',
      title: 'League Winner',
      desc: 'Finished #1 in a weekly league table',
      unlocked: weeklyWins >= 1,
      icon: '🏆',
      color: 'from-yellow-500/25 to-amber-600/25 border-yellow-400/50 text-yellow-200'
    },
    {
      id: 'promoted',
      title: 'Promoted!',
      desc: 'Earned promotion to a higher league',
      unlocked: promotions >= 1,
      icon: '🚀',
      color: 'from-green-500/20 to-emerald-600/20 border-green-400/50 text-green-300'
    }
  ];
}

// ============================================================================
// 3. CUSTOM RESPONSIVE SVG CHARTS (ZERO DEPENDENCY ERRORS, HIGH PRECISION)
// ============================================================================

// A. Multi-Line Chart: Revision Over Time
function RevisionLineChart({ series, labels, height = 240 }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 720;
  const padL = 46;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = useMemo(() => {
    let m = 1;
    series.forEach((s) => s.values.forEach((v) => { if (v > m) m = v; }));
    return Math.ceil(m * 1.15);
  }, [series]);

  const yTicks = [0, maxVal * 0.25, maxVal * 0.5, maxVal * 0.75, maxVal];

  if (!labels.length || !series.length) {
    return (
      <div className="h-56 flex items-center justify-center text-slate-400 text-sm">
        No revision data in selected range yet.
      </div>
    );
  }

  const getX = (i) =>
    labels.length === 1 ? padL + plotW / 2 : padL + (i / (labels.length - 1)) * plotW;
  const getY = (val) => padT + plotH - (val / maxVal) * plotH;

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {/* Horizontal Grid Lines */}
        {yTicks.map((tick, idx) => {
          const y = getY(tick);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#1E293B"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {tick.toFixed(1)}h
              </text>
            </g>
          );
        })}

        {/* X-Axis Labels */}
        {labels.map((lbl, idx) => {
          const step = Math.ceil(labels.length / 8);
          if (idx % step !== 0 && idx !== labels.length - 1) return null;
          return (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono"
            >
              {lbl}
            </text>
          );
        })}

        {/* Lines & Points */}
        {series.map((s) => {
          const points = s.values.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
          return (
            <g key={s.id}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
                className="transition-all duration-300"
              />
              {s.values.map((v, i) => (
                <circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(v)}
                  r={hoverIdx === i ? 5 : 3}
                  fill={s.color}
                  stroke="#0B0F19"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}

        {/* Hover Vertical Guide & Interactive Hit Columns */}
        {hoverIdx !== null && (
          <line
            x1={getX(hoverIdx)}
            y1={padT}
            x2={getX(hoverIdx)}
            y2={padT + plotH}
            stroke="#64748B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {labels.map((_, idx) => {
          const colW = plotW / Math.max(1, labels.length);
          return (
            <rect
              key={idx}
              x={getX(idx) - colW / 2}
              y={padT}
              width={colW}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => setHoverIdx(idx)}
            />
          );
        })}
      </svg>

      {/* Interactive Tooltip */}
      {hoverIdx !== null && labels[hoverIdx] && (
        <div className="mt-2 p-2.5 rounded-lg bg-slate-900/95 border border-slate-700 text-xs flex flex-wrap items-center gap-3">
          <span className="font-semibold text-amber-400">{labels[hoverIdx]}:</span>
          {series
            .filter((s) => s.values[hoverIdx] > 0)
            .sort((a, b) => b.values[hoverIdx] - a.values[hoverIdx])
            .slice(0, 6)
            .map((s) => (
              <span key={s.id} className="inline-flex items-center gap-1.5 text-slate-200">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}: <strong>{s.values[hoverIdx].toFixed(1)}h</strong>
              </span>
            ))}
          {series.every((s) => s.values[hoverIdx] === 0) && (
            <span className="text-slate-400">0.0h logged</span>
          )}
        </div>
      )}
    </div>
  );
}

// B & D & E. Responsive Bar Chart
function ResponsiveBarChart({ items, height = 220, valueFormatter = (v) => `${v.toFixed(1)}h` }) {
  const maxVal = useMemo(() => {
    let m = 0.5;
    items.forEach((it) => { if (it.value > m) m = it.value; });
    return m * 1.15;
  }, [items]);

  if (!items || items.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
        No data available.
      </div>
    );
  }

  return (
    <div className="w-full pt-4">
      <div
        className="grid gap-2 items-end border-b border-slate-800 pb-2 px-1"
        style={{
          height: `${height}px`,
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`
        }}
      >
        {items.map((item, idx) => {
          const pct = Math.min(100, Math.max(2, (item.value / maxVal) * 100));
          return (
            <div key={idx} className="h-full flex flex-col justify-end items-center group relative">
              <span className="text-[10px] font-mono text-slate-300 mb-1 opacity-90 group-hover:text-white transition">
                {item.value > 0 ? valueFormatter(item.value) : '0h'}
              </span>
              <div
                className="w-full max-w-[38px] rounded-t-md transition-all duration-500 group-hover:brightness-110 relative"
                style={{
                  height: `${pct}%`,
                  background: item.color || 'linear-gradient(180deg, #F59E0B 0%, #B45309 100%)'
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="grid gap-2 pt-2 px-1 text-center"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item, idx) => (
          <div key={idx} className="truncate">
            <div className="text-[11px] font-medium text-slate-300 truncate" title={item.label}>
              {item.label}
            </div>
            {item.subLabel && (
              <div className="text-[9px] uppercase tracking-wider text-slate-500">
                {item.subLabel}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// C. Doughnut Chart: Subject Breakdown
function SubjectDoughnutChart({ subjects }) {
  const totalMinutes = subjects.reduce((acc, s) => acc + s.minutes, 0);
  const size = 180;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  if (totalMinutes === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
        Log a revision session to see subject breakdown.
      </div>
    );
  }

  let cumulativePercent = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {subjects.map((sub, idx) => {
            const pct = sub.minutes / totalMinutes;
            const dashArray = `${pct * circumference} ${circumference}`;
            const dashOffset = -cumulativePercent * circumference;
            cumulativePercent += pct;
            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={sub.color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-xs text-slate-400 uppercase tracking-wider">Total</span>
          <span className="text-lg font-bold text-white">{formatDuration(totalMinutes)}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2 max-h-52 overflow-y-auto pr-1">
        {subjects.map((sub, idx) => {
          const pct = Math.round((sub.minutes / totalMinutes) * 100);
          return (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: sub.color }}
                />
                <span className="text-slate-200 font-medium truncate">{sub.name}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 font-mono">
                <span className="text-slate-300">{formatDuration(sub.minutes)}</span>
                <span className="text-slate-500 w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
function RevisionCompetitionApp() {
  // Navigation & UI Modals
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | analytics | history | admin
  const [selectedPlayerId, setSelectedPlayerId] = useState(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  // Sync state with URL hash for robust Netlify SPA routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '');
      if (['dashboard', 'analytics', 'history', 'admin'].includes(hash)) {
        setActiveTab(hash);
        setSelectedPlayerId(null);
      } else if (hash.startsWith('player/')) {
        const pid = hash.split('/')[1];
        if (pid) setSelectedPlayerId(pid);
      }
    };
    if (window.location.hash) {
      handleHashChange();
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const changeTab = (tabId) => {
    setActiveTab(tabId);
    setSelectedPlayerId(null);
    window.location.hash = `#/${tabId}`;
  };

  const selectPlayer = (playerId) => {
    setSelectedPlayerId(playerId);
    if (playerId) {
      window.location.hash = `#/player/${playerId}`;
    } else {
      window.location.hash = `#/${activeTab}`;
    }
  };

  // Auth & Admin State
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [storedAdminPin, setStoredAdminPin] = useState('1234');

  // Shared Cloud Database State
  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  const [logs, setLogs] = useState([]);
  const [weeklyHistory, setWeeklyHistory] = useState([]);
  const [seasonArchives, setSeasonArchives] = useState([]);
  const [competitionMeta, setCompetitionMeta] = useState({
    seasonNumber: 1,
    lastProcessedWeekId: '',
    lastAnnouncement: null,
    adminPin: '1234'
  });
  const [dbMode, setDbMode] = useState(isFirebaseConfigured ? 'connecting' : 'local-fallback');
  const [dbError, setDbError] = useState(null);

  // Countdown Timer State
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  // Prevent duplicate submissions
  const lastSubmissionRef = useRef({ key: '', timestamp: 0 });
  const promotionLockRef = useRef(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  // ==========================================================================
  // 5. LIVE COUNTDOWN TO SUNDAY 23:59:59 (WEEKLY PROMOTION & RELEGATION)
  // ==========================================================================
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const endOfWeek = getWeekEnd(now);
      const diff = Math.max(0, endOfWeek.getTime() - now.getTime());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / 1000 / 60) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // ==========================================================================
  // 6. FIREBASE AUTHENTICATION & REAL-TIME FIRESTORE SYNC
  // ==========================================================================
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setDbMode('local-fallback');
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth init error:", err);
        setDbError("Authentication warning: " + err.message);
      }
    };

    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Firestore Real-Time Subscriptions
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) return;

    const baseCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
    const metaDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'meta', 'competition');

    // Bootstrap initial 12 players & meta document if database is empty
    const ensureBootstrap = async () => {
      try {
        const metaSnap = await getDoc(metaDocRef);
        if (!metaSnap.exists()) {
          const batch = writeBatch(db);
          INITIAL_PLAYERS.forEach((p) => {
            batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'players', p.id), p);
          });
          batch.set(metaDocRef, {
            seasonNumber: 1,
            lastProcessedWeekId: getWeekId(new Date()), // Start tracking from current week
            lastAnnouncement: null,
            adminPin: '1234',
            createdAt: serverTimestamp()
          });
          await batch.commit();
        }
        setDbMode('cloud-live');
      } catch (err) {
        console.error("Firestore bootstrap error:", err);
        setDbError(err.message);
        setDbMode('local-fallback');
      }
    };

    ensureBootstrap();

    const unsubPlayers = onSnapshot(
      baseCol('players'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          // Keep canonical order player_a .. player_l as tie-breaker
          list.sort((a, b) => a.id.localeCompare(b.id));
          setPlayers(list);
        }
        setDbMode('cloud-live');
      },
      (err) => {
        console.error("Players snapshot error:", err);
        setDbError(err.message);
      }
    );

    const unsubLogs = onSnapshot(
      baseCol('logs'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setLogs(list);
      },
      (err) => {
        console.error("Logs snapshot error:", err);
      }
    );

    const unsubHistory = onSnapshot(
      baseCol('weeklyHistory'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.weekId || '').localeCompare(a.weekId || ''));
        setWeeklyHistory(list);
      },
      (err) => console.error("History snapshot error:", err)
    );

    const unsubArchives = onSnapshot(
      baseCol('seasonArchives'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.seasonNumber || 0) - (a.seasonNumber || 0));
        setSeasonArchives(list);
      },
      (err) => console.error("Archives snapshot error:", err)
    );

    const unsubMeta = onSnapshot(
      metaDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCompetitionMeta(data);
          if (data.adminPin) setStoredAdminPin(data.adminPin);
        }
      },
      (err) => console.error("Meta snapshot error:", err)
    );

    return () => {
      unsubPlayers();
      unsubLogs();
      unsubHistory();
      unsubArchives();
      unsubMeta();
    };
  }, [user]);

  // ==========================================================================
  // 7. COMPUTED STANDINGS, WEEKLY TOTALS, STREAKS & STATS
  // ==========================================================================
  const currentWeekStartStr = useMemo(() => toDateStr(getWeekStart(new Date())), []);
  const currentWeekEndStr = useMemo(() => toDateStr(getWeekEnd(new Date())), []);
  const todayStr = useMemo(() => toDateStr(new Date()), []);

  const playerStatsMap = useMemo(() => {
    const map = {};
    players.forEach((p) => {
      const pLogs = logs.filter((l) => l.playerId === p.id);
      const weekLogs = pLogs.filter(
        (l) => l.date >= currentWeekStartStr && l.date <= currentWeekEndStr
      );
      const todayLogs = pLogs.filter((l) => l.date === todayStr);

      const totalMinutes = pLogs.reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
      const weekMinutes = weekLogs.reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
      const todayMinutes = todayLogs.reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);

      // Subject breakdown
      const bySubject = {};
      pLogs.forEach((l) => {
        const subj = l.subject || 'Other';
        bySubject[subj] = (bySubject[subj] || 0) + (Number(l.minutes) || 0);
      });
      const subjectList = Object.entries(bySubject)
        .map(([name, minutes]) => ({ name, minutes, color: getSubjectColor(name) }))
        .sort((a, b) => b.minutes - a.minutes);

      // Daily totals map for personal best & average
      const byDate = {};
      pLogs.forEach((l) => {
        byDate[l.date] = (byDate[l.date] || 0) + (Number(l.minutes) || 0);
      });
      const activeDays = Object.keys(byDate).length;
      const personalBestMinutes = activeDays > 0 ? Math.max(...Object.values(byDate)) : 0;
      const avgDailyMinutes = activeDays > 0 ? Math.round(totalMinutes / activeDays) : 0;
      const streak = calculateStreak(pLogs);

      map[p.id] = {
        totalMinutes,
        weekMinutes,
        todayMinutes,
        sessionCount: pLogs.length,
        subjectList,
        topSubject: subjectList[0]?.name || 'None yet',
        personalBestMinutes,
        avgDailyMinutes,
        streak,
        byDate,
        logs: pLogs
      };
    });
    return map;
  }, [players, logs, currentWeekStartStr, currentWeekEndStr, todayStr]);

  // Ranked League Tables (Gold, Silver, Bronze)
  const leagueStandings = useMemo(() => {
    const buildLeague = (leagueKey) => {
      const members = players.filter((p) => p.league === leagueKey);
      const sorted = [...members].sort((a, b) => {
        const wDiff = (playerStatsMap[b.id]?.weekMinutes || 0) - (playerStatsMap[a.id]?.weekMinutes || 0);
        if (wDiff !== 0) return wDiff;
        const tDiff = (playerStatsMap[b.id]?.totalMinutes || 0) - (playerStatsMap[a.id]?.totalMinutes || 0);
        if (tDiff !== 0) return tDiff;
        return a.id.localeCompare(b.id);
      });
      return sorted.map((p, idx) => {
        const rank = idx + 1;
        const prev = p.previousRank || rank;
        const movement = prev - rank; // positive = moved up, negative = moved down
        return {
          ...p,
          rank,
          movement,
          stats: playerStatsMap[p.id] || {
            totalMinutes: 0,
            weekMinutes: 0,
            todayMinutes: 0,
            streak: 0
          }
        };
      });
    };

    return {
      gold: buildLeague('gold'),
      silver: buildLeague('silver'),
      bronze: buildLeague('bronze')
    };
  }, [players, playerStatsMap]);

  // Overall 12-player weekly & overall leaderboards
  const overallWeeklyLeaderboard = useMemo(() => {
    return [...players]
      .map((p) => ({
        ...p,
        stats: playerStatsMap[p.id] || { totalMinutes: 0, weekMinutes: 0, streak: 0 }
      }))
      .sort(
        (a, b) =>
          b.stats.weekMinutes - a.stats.weekMinutes ||
          b.stats.totalMinutes - a.stats.totalMinutes
      );
  }, [players, playerStatsMap]);

  const globalTotals = useMemo(() => {
    const totalMinutesAll = logs.reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const weekMinutesAll = logs
      .filter((l) => l.date >= currentWeekStartStr && l.date <= currentWeekEndStr)
      .reduce((s, l) => s + (Number(l.minutes) || 0), 0);

    const overallChamp = [...players].sort(
      (a, b) =>
        (playerStatsMap[b.id]?.totalMinutes || 0) -
        (playerStatsMap[a.id]?.totalMinutes || 0)
    )[0];

    const streakLeader = [...players].sort(
      (a, b) =>
        (playerStatsMap[b.id]?.streak || 0) - (playerStatsMap[a.id]?.streak || 0)
    )[0];

    return {
      totalMinutesAll,
      weekMinutesAll,
      overallChamp,
      streakLeader
    };
  }, [logs, players, playerStatsMap, currentWeekStartStr, currentWeekEndStr]);

  // Currently linked player for signed-in user
  const myLinkedPlayer = useMemo(() => {
    if (!user) return null;
    return players.find((p) => p.linkedUid === user.uid) || null;
  }, [players, user]);

  // ==========================================================================
  // 8. WEEKLY PROMOTION & RELEGATION ENGINE (ATOMIC & IDEMPOTENT)
  // ==========================================================================
  const executeWeeklyPromotionRelegation = useCallback(
    async (targetWeekId, isManualSimulation = false) => {
      if (promotionLockRef.current) return;
      promotionLockRef.current = true;

      try {
        // Compute rankings for the specified week
        const weekStart = new Date(targetWeekId + 'T00:00:00');
        const weekEndStr = toDateStr(getWeekEnd(weekStart));

        const getWeekMinsForPlayer = (pid) =>
          logs
            .filter(
              (l) =>
                l.playerId === pid &&
                l.date >= targetWeekId &&
                l.date <= weekEndStr
            )
            .reduce((s, l) => s + (Number(l.minutes) || 0), 0);

        const rankLeagueForWeek = (leagueKey) => {
          return players
            .filter((p) => p.league === leagueKey)
            .map((p) => ({
              ...p,
              weekMins: getWeekMinsForPlayer(p.id),
              totalMins: playerStatsMap[p.id]?.totalMinutes || 0
            }))
            .sort((a, b) => b.weekMins - a.weekMins || b.totalMins - a.totalMins || a.id.localeCompare(b.id));
        };

        const goldRanked = rankLeagueForWeek('gold');
        const silverRanked = rankLeagueForWeek('silver');
        const bronzeRanked = rankLeagueForWeek('bronze');

        if (goldRanked.length !== 4 || silverRanked.length !== 4 || bronzeRanked.length !== 4) {
          showToast('Each league must have exactly 4 players before running promotion/relegation.', 'error');
          return;
        }

        // Determine movements (each player moves at most once!)
        const goldRelegated = goldRanked[3];   // #4 in Gold -> Silver
        const silverPromoted = silverRanked[0]; // #1 in Silver -> Gold
        const silverRelegated = silverRanked[3]; // #4 in Silver -> Bronze
        const bronzePromoted = bronzeRanked[0]; // #1 in Bronze -> Silver

        const movements = [
          { playerId: silverPromoted.id, playerName: silverPromoted.name, from: 'silver', to: 'gold', type: 'promoted' },
          { playerId: goldRelegated.id, playerName: goldRelegated.name, from: 'gold', to: 'silver', type: 'relegated' },
          { playerId: bronzePromoted.id, playerName: bronzePromoted.name, from: 'bronze', to: 'silver', type: 'promoted' },
          { playerId: silverRelegated.id, playerName: silverRelegated.name, from: 'silver', to: 'bronze', type: 'relegated' }
        ];

        const winners = {
          gold: { id: goldRanked[0].id, name: goldRanked[0].name, minutes: goldRanked[0].weekMins },
          silver: { id: silverRanked[0].id, name: silverRanked[0].name, minutes: silverRanked[0].weekMins },
          bronze: { id: bronzeRanked[0].id, name: bronzeRanked[0].name, minutes: bronzeRanked[0].weekMins }
        };

        const snapshotRecord = {
          weekId: isManualSimulation ? `${targetWeekId}_sim_${Date.now()}` : targetWeekId,
          label: `Week of ${targetWeekId}`,
          processedAt: new Date().toISOString(),
          winners,
          movements,
          standings: {
            gold: goldRanked.map((p, i) => ({ id: p.id, name: p.name, rank: i + 1, minutes: p.weekMins })),
            silver: silverRanked.map((p, i) => ({ id: p.id, name: p.name, rank: i + 1, minutes: p.weekMins })),
            bronze: bronzeRanked.map((p, i) => ({ id: p.id, name: p.name, rank: i + 1, minutes: p.weekMins }))
          }
        };

        const updatedPlayers = players.map((p) => {
          let nextLeague = p.league;
          let promotedDelta = 0;
          if (p.id === silverPromoted.id) { nextLeague = 'gold'; promotedDelta = 1; }
          else if (p.id === goldRelegated.id) { nextLeague = 'silver'; }
          else if (p.id === bronzePromoted.id) { nextLeague = 'silver'; promotedDelta = 1; }
          else if (p.id === silverRelegated.id) { nextLeague = 'bronze'; }

          const isWinner =
            p.id === goldRanked[0].id ||
            p.id === silverRanked[0].id ||
            p.id === bronzeRanked[0].id;

          const prevRankInOldLeague =
            [...goldRanked, ...silverRanked, ...bronzeRanked].findIndex((x) => x.id === p.id) % 4 + 1;

          const historyEntry = {
            weekId: targetWeekId,
            league: p.league,
            rank: prevRankInOldLeague,
            minutes: getWeekMinsForPlayer(p.id)
          };

          return {
            ...p,
            league: nextLeague,
            previousRank: prevRankInOldLeague,
            weeklyWins: (p.weeklyWins || 0) + (isWinner ? 1 : 0),
            promotionsCount: (p.promotionsCount || 0) + promotedDelta,
            leagueHistory: [...(p.leagueHistory || []), historyEntry]
          };
        });

        const currentWeekIdNow = getWeekId(new Date());

        if (dbMode === 'cloud-live' && db) {
          const metaDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'meta', 'competition');
          await runTransaction(db, async (tx) => {
            const metaSnap = await tx.get(metaDocRef);
            const currentMeta = metaSnap.exists() ? metaSnap.data() : {};
            // Idempotency check: never process the exact same week twice automatically
            if (!isManualSimulation && currentMeta.lastProcessedWeekId === currentWeekIdNow) {
              return;
            }
            updatedPlayers.forEach((up) => {
              const pRef = doc(db, 'artifacts', appId, 'public', 'data', 'players', up.id);
              tx.set(pRef, up);
            });
            const histRef = doc(db, 'artifacts', appId, 'public', 'data', 'weeklyHistory', snapshotRecord.weekId);
            tx.set(histRef, snapshotRecord);
            tx.set(metaDocRef, {
              ...currentMeta,
              lastProcessedWeekId: currentWeekIdNow,
              lastAnnouncement: snapshotRecord
            }, { merge: true });
          });
        } else {
          setPlayers(updatedPlayers);
          setWeeklyHistory((prev) => [snapshotRecord, ...prev]);
          setCompetitionMeta((prev) => ({
            ...prev,
            lastProcessedWeekId: currentWeekIdNow,
            lastAnnouncement: snapshotRecord
          }));
        }

        showToast('Weekly Promotion & Relegation completed!');
      } catch (err) {
        console.error("Promotion/relegation error:", err);
        showToast('Error running weekly transition: ' + err.message, 'error');
      } finally {
        promotionLockRef.current = false;
      }
    },
    [players, logs, playerStatsMap, dbMode, showToast]
  );

  // Automatic check when a new Monday arrives
  useEffect(() => {
    if (!authReady || players.length !== 12) return;
    const activeWeekId = getWeekId(new Date());
    if (
      competitionMeta.lastProcessedWeekId &&
      competitionMeta.lastProcessedWeekId !== activeWeekId
    ) {
      // Previous week ended! Automatically run promotion/relegation for the completed week
      executeWeeklyPromotionRelegation(competitionMeta.lastProcessedWeekId, false);
    }
  }, [authReady, players.length, competitionMeta.lastProcessedWeekId, executeWeeklyPromotionRelegation]);

  // ==========================================================================
  // 9. CRUD OPERATIONS (LOG, EDIT, DELETE, ADMIN CONTROLS)
  // ==========================================================================
  const handleSaveRevisionLog = async ({ playerId, date, subject, hours, minutes, notes, existingId }) => {
    const totalMins = (Number(hours) || 0) * 60 + (Number(minutes) || 0);
    if (!playerId) {
      showToast('Please select a player.', 'error');
      return false;
    }
    if (!date) {
      showToast('Please select a valid date.', 'error');
      return false;
    }
    if (totalMins <= 0) {
      showToast('Revision duration must be greater than 0 minutes.', 'error');
      return false;
    }

    // Accidental duplicate guard (within 30 seconds for new logs)
    if (!existingId) {
      const dupKey = `${playerId}|${date}|${subject}|${totalMins}`;
      const nowMs = Date.now();
      if (
        lastSubmissionRef.current.key === dupKey &&
        nowMs - lastSubmissionRef.current.timestamp < 30000
      ) {
        showToast('Duplicate entry prevented! Identical session was just logged.', 'error');
        return false;
      }
      lastSubmissionRef.current = { key: dupKey, timestamp: nowMs };
    }

    const payload = {
      playerId,
      date,
      subject: (subject || 'Other').trim(),
      minutes: totalMins,
      notes: (notes || '').trim(),
      createdAtMs: existingId ? editingLog?.createdAtMs || Date.now() : Date.now(),
      createdByUid: user?.uid || 'local-user'
    };

    try {
      if (dbMode === 'cloud-live' && db) {
        if (existingId) {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'logs', existingId), payload);
        } else {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'logs'), payload);
        }
      } else {
        if (existingId) {
          setLogs((prev) => prev.map((l) => (l.id === existingId ? { ...payload, id: existingId } : l)));
        } else {
          setLogs((prev) => [{ ...payload, id: 'log_' + Date.now() }, ...prev]);
        }
      }
      const pName = players.find((p) => p.id === playerId)?.name || 'Player';
      showToast(
        existingId
          ? `Updated session for ${pName}`
          : `Logged ${formatDuration(totalMins)} of ${payload.subject} for ${pName}!`
      );
      return true;
    } catch (err) {
      console.error("Save log error:", err);
      showToast('Could not save revision log: ' + err.message, 'error');
      return false;
    }
  };

  const handleDeleteLog = async (logItem) => {
    try {
      if (dbMode === 'cloud-live' && db) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'logs', logItem.id));
      } else {
        setLogs((prev) => prev.filter((l) => l.id !== logItem.id));
      }
      showToast('Revision session deleted.');
    } catch (err) {
      showToast('Delete failed: ' + err.message, 'error');
    }
  };

  const canModifyLog = (logItem) => {
    if (isAdminUnlocked) return true;
    if (!user) return true; // Local fallback mode
    if (logItem.createdByUid === user.uid) return true;
    if (myLinkedPlayer && logItem.playerId === myLinkedPlayer.id) return true;
    return false;
  };

  // Admin: Update player name, league, or linked account
  const handleUpdatePlayer = async (playerId, updates) => {
    try {
      if (dbMode === 'cloud-live' && db) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'players', playerId), updates);
      } else {
        setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, ...updates } : p)));
      }
      showToast('Player profile updated!');
    } catch (err) {
      showToast('Failed to update player: ' + err.message, 'error');
    }
  };

  // Admin: Seed sample week data for instant testing of charts & promotion
  const handleSeedSampleData = async () => {
    const subjects = ['Maths', 'Biology', 'Chemistry', 'Physics', 'English', 'History'];
    const weekStart = getWeekStart(new Date());
    const sampleLogs = [];

    players.forEach((p, pIdx) => {
      // Vary hours realistically across leagues
      const baseSessions = p.league === 'gold' ? 5 : p.league === 'silver' ? 4 : 3;
      for (let s = 0; s < baseSessions; s++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + (s % 7));
        const subj = subjects[(pIdx + s) % subjects.length];
        const mins = 45 + ((pIdx * 17 + s * 25) % 120);
        sampleLogs.push({
          playerId: p.id,
          date: toDateStr(d),
          subject: subj,
          minutes: mins,
          notes: 'Practice papers & active recall',
          createdAtMs: Date.now() - s * 3600000,
          createdByUid: user?.uid || 'seed'
        });
      }
    });

    try {
      if (dbMode === 'cloud-live' && db) {
        const batch = writeBatch(db);
        sampleLogs.forEach((sl) => {
          const ref = doc(collection(db, 'artifacts', appId, 'public', 'data', 'logs'));
          batch.set(ref, sl);
        });
        await batch.commit();
      } else {
        setLogs((prev) => [
          ...sampleLogs.map((sl, i) => ({ ...sl, id: `seed_${Date.now()}_${i}` })),
          ...prev
        ]);
      }
      showToast(`Added ${sampleLogs.length} sample revision sessions across all 12 players!`);
    } catch (err) {
      showToast('Error seeding sample data: ' + err.message, 'error');
    }
  };

  // Admin: Reset competition with optional historical archive preservation
  const handleResetCompetition = async (preserveArchive = true) => {
    try {
      const nextSeason = (competitionMeta.seasonNumber || 1) + 1;
      const archiveRecord = {
        id: `season_${competitionMeta.seasonNumber || 1}_${Date.now()}`,
        seasonNumber: competitionMeta.seasonNumber || 1,
        archivedAt: new Date().toISOString(),
        totalHours: Math.round(globalTotals.totalMinutesAll / 60),
        standings: {
          gold: leagueStandings.gold.map((p) => ({ name: p.name, totalMinutes: p.stats.totalMinutes })),
          silver: leagueStandings.silver.map((p) => ({ name: p.name, totalMinutes: p.stats.totalMinutes })),
          bronze: leagueStandings.bronze.map((p) => ({ name: p.name, totalMinutes: p.stats.totalMinutes }))
        }
      };

      if (dbMode === 'cloud-live' && db) {
        const batch = writeBatch(db);
        if (preserveArchive) {
          batch.set(
            doc(db, 'artifacts', appId, 'public', 'data', 'seasonArchives', archiveRecord.id),
            archiveRecord
          );
        }
        logs.forEach((l) => {
          batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'logs', l.id));
        });
        players.forEach((p) => {
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'players', p.id), {
            weeklyWins: 0,
            promotionsCount: 0,
            leagueHistory: []
          });
        });
        batch.set(
          doc(db, 'artifacts', appId, 'public', 'data', 'meta', 'competition'),
          {
            ...competitionMeta,
            seasonNumber: nextSeason,
            lastProcessedWeekId: getWeekId(new Date()),
            lastAnnouncement: null
          },
          { merge: true }
        );
        await batch.commit();
      } else {
        if (preserveArchive) setSeasonArchives((prev) => [archiveRecord, ...prev]);
        setLogs([]);
        setPlayers((prev) =>
          prev.map((p) => ({ ...p, weeklyWins: 0, promotionsCount: 0, leagueHistory: [] }))
        );
        setCompetitionMeta((prev) => ({
          ...prev,
          seasonNumber: nextSeason,
          lastAnnouncement: null
        }));
      }
      showToast(
        preserveArchive
          ? `Season ${archiveRecord.seasonNumber} archived! Season ${nextSeason} started.`
          : 'Competition reset to fresh state.'
      );
    } catch (err) {
      showToast('Reset failed: ' + err.message, 'error');
    }
  };

  // Filtered players for search bar
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return players.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.league.toLowerCase().includes(q)
    );
  }, [players, searchQuery]);

  // ==========================================================================
  // 10. RENDER HELPERS & SUB-COMPONENTS
  // ==========================================================================
  const selectedPlayer = useMemo(
    () => players.find((p) => p.id === selectedPlayerId) || null,
    [players, selectedPlayerId]
  );

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 font-sans pb-24 md:pb-12 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
                : 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Sports Broadcast Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#0B0F19]/90 backdrop-blur-xl border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Title */}
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setSelectedPlayerId(null);
            }}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition">
              <Trophy className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black tracking-tight text-base sm:text-lg bg-gradient-to-r from-white via-slate-100 to-amber-300 bg-clip-text text-transparent">
                  REVISION LEAGUE
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  S{competitionMeta.seasonNumber || 1}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Revision Competition • Live Standings
              </p>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'dashboard', label: 'League Tables', icon: Trophy },
              { id: 'analytics', label: 'Stats & Graphs', icon: BarChart3 },
              { id: 'history', label: 'Weekly History', icon: History },
              { id: 'admin', label: 'Accounts & Admin', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id && !selectedPlayerId;
              return (
                <button
                  key={tab.id}
                  onClick={() => changeTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-800 text-amber-400 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Player Search + Primary Log Revision CTA */}
          <div className="flex items-center gap-2.5">
            {/* Quick Player Search */}
            <div className="relative hidden lg:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find player..."
                className="w-44 focus:w-56 transition-all bg-slate-900 border border-slate-800 focus:border-amber-500/50 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute right-0 mt-2 w-60 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                  {searchResults.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        selectPlayer(p.id);
                        setSearchQuery('');
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-slate-800 flex items-center justify-between text-xs border-b border-slate-800/70 last:border-none"
                    >
                      <span className="font-semibold text-white">{p.name}</span>
                      <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                        {p.league}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Cloud Status Pill */}
            <button
              onClick={() => changeTab('admin')}
              title={
                dbMode === 'cloud-live'
                  ? 'Connected to shared Firestore cloud database'
                  : 'Local Sandbox mode — click to connect your shared Firebase database'
              }
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition ${
                dbMode === 'cloud-live'
                  ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/70 border-rose-500/50 text-rose-200 hover:bg-rose-900/70'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dbMode === 'cloud-live' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              {dbMode === 'cloud-live' ? 'Cloud Live' : 'Not Synced (Setup)'}
            </button>

            {/* Primary CTA: Log Revision (<15s) */}
            <button
              onClick={() => {
                setEditingLog(null);
                setIsLogModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
              <span>Log Revision</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Warning Banner when Firebase Cloud Sync is not active */}
        {dbMode !== 'cloud-live' && (
          <div className="rounded-2xl bg-rose-950/70 border border-rose-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-rose-200">
                  Changes are currently saved ONLY on your device (Cloud Database Not Connected)
                </p>
                <p className="text-rose-300/90 mt-0.5">
                  {dbError
                    ? `Firebase error: ${dbError}`
                    : 'To share live updates with your friends across phones and laptops, connect your free Firebase project.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => changeTab('admin')}
              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs flex-shrink-0 transition"
            >
              Fix Cloud Sync →
            </button>
          </div>
        )}

        {/* If a player profile is opened, render full Player Profile view */}
        {selectedPlayer ? (
          <PlayerProfileView
            player={selectedPlayer}
            stats={playerStatsMap[selectedPlayer.id]}
            leagueRank={
              leagueStandings[selectedPlayer.league]?.findIndex(
                (x) => x.id === selectedPlayer.id
              ) + 1
            }
            onBack={() => selectPlayer(null)}
            onEditLog={(logItem) => {
              setEditingLog(logItem);
              setIsLogModalOpen(true);
            }}
            onDeleteLog={handleDeleteLog}
            canModifyLog={canModifyLog}
            onQuickLogForPlayer={() => {
              setEditingLog({ playerId: selectedPlayer.id, isPrefillOnly: true });
              setIsLogModalOpen(true);
            }}
          />
        ) : (
          <>
            {/* TAB 1: DASHBOARD / HOME */}
            {activeTab === 'dashboard' && (
              <DashboardView
                players={players}
                logs={logs}
                leagueStandings={leagueStandings}
                overallWeeklyLeaderboard={overallWeeklyLeaderboard}
                globalTotals={globalTotals}
                countdown={countdown}
                competitionMeta={competitionMeta}
                playerStatsMap={playerStatsMap}
                onSelectPlayer={(id) => selectPlayer(id)}
                onOpenLogModal={() => {
                  setEditingLog(null);
                  setIsLogModalOpen(true);
                }}
                onEditLog={(logItem) => {
                  setEditingLog(logItem);
                  setIsLogModalOpen(true);
                }}
                onDeleteLog={handleDeleteLog}
                canModifyLog={canModifyLog}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            )}

            {/* TAB 2: ANALYTICS & GRAPHS */}
            {activeTab === 'analytics' && (
              <AnalyticsView
                players={players}
                logs={logs}
                playerStatsMap={playerStatsMap}
                leagueStandings={leagueStandings}
                onSelectPlayer={(id) => selectPlayer(id)}
              />
            )}

            {/* TAB 3: WEEKLY HISTORY & SEASON ARCHIVES */}
            {activeTab === 'history' && (
              <HistoryArchiveView
                weeklyHistory={weeklyHistory}
                seasonArchives={seasonArchives}
                competitionMeta={competitionMeta}
              />
            )}

            {/* TAB 4: ACCOUNTS, SETTINGS & ADMIN */}
            {activeTab === 'admin' && (
              <AccountsAdminView
                user={user}
                auth={auth}
                isFirebaseConfigured={isFirebaseConfigured}
                isUsingInjectedConfig={isUsingInjectedConfig}
                dbMode={dbMode}
                dbError={dbError}
                players={players}
                myLinkedPlayer={myLinkedPlayer}
                isAdminUnlocked={isAdminUnlocked}
                setIsAdminUnlocked={setIsAdminUnlocked}
                adminPinInput={adminPinInput}
                setAdminPinInput={setAdminPinInput}
                storedAdminPin={storedAdminPin}
                onUpdatePlayer={handleUpdatePlayer}
                onRunPromotionSimulation={() =>
                  executeWeeklyPromotionRelegation(getWeekId(new Date()), true)
                }
                onSeedSampleData={handleSeedSampleData}
                onResetCompetition={handleResetCompetition}
                showToast={showToast}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0F1626]/95 backdrop-blur-xl border-t border-slate-800 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'dashboard', label: 'Leagues', icon: Trophy },
          { id: 'analytics', label: 'Graphs', icon: BarChart3 },
          { id: 'history', label: 'History', icon: History },
          { id: 'admin', label: 'Admin', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id && !selectedPlayerId;
          return (
            <button
              key={tab.id}
              onClick={() => changeTab(tab.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                active ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Fast Revision Logging Modal (<15 seconds) */}
      {isLogModalOpen && (
        <QuickLogModal
          players={players}
          myLinkedPlayer={myLinkedPlayer}
          editingLog={editingLog}
          onClose={() => {
            setIsLogModalOpen(false);
            setEditingLog(null);
          }}
          onSave={handleSaveRevisionLog}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RevisionCompetitionApp />
    </ErrorBoundary>
  );
}

// ============================================================================
// 11. DASHBOARD VIEW (HERO, COUNTDOWN, 3 LEAGUES, WEEKLY BOARD, ACTIVITY)
// ============================================================================
function DashboardView({
  players,
  logs,
  leagueStandings,
  overallWeeklyLeaderboard,
  globalTotals,
  countdown,
  competitionMeta,
  playerStatsMap,
  onSelectPlayer,
  onOpenLogModal,
  onEditLog,
  onDeleteLog,
  canModifyLog,
  searchQuery,
  setSearchQuery
}) {
  const announcement = competitionMeta?.lastAnnouncement;

  return (
    <div className="space-y-6">
      {/* Hero Banner & Promotion/Relegation Countdown */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#131C31] via-[#111827] to-[#0B0F19] border border-slate-800 p-5 sm:p-7 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" />
              Season {competitionMeta.seasonNumber || 1} • Monday – Sunday Matchweek
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              REVISION <span className="text-amber-400">LEAGUE</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              12 competitors across <span className="text-amber-300 font-semibold">Gold</span>,{' '}
              <span className="text-slate-200 font-semibold">Silver</span>, and{' '}
              <span className="text-orange-300 font-semibold">Bronze</span> leagues. Top finishers earn
              promotion every Sunday night; bottom finishers face relegation.
            </p>
          </div>

          {/* Countdown Timer Box */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex-shrink-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
              <Clock className="w-4 h-4" />
              <span>Next Promotion & Relegation</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hours', val: countdown.hours },
                { label: 'Mins', val: countdown.mins },
                { label: 'Secs', val: countdown.secs }
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 min-w-[58px]"
                >
                  <div className="text-xl sm:text-2xl font-black font-mono text-white">
                    {String(unit.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global KPI Strip */}
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-900/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              Total Revised (All Players)
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {formatDuration(globalTotals.totalMinutesAll)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {formatDuration(globalTotals.weekMinutesAll)} logged this week
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              Overall Champion
            </div>
            <button
              onClick={() => globalTotals.overallChamp && onSelectPlayer(globalTotals.overallChamp.id)}
              className="text-lg sm:text-xl font-black text-amber-300 hover:underline mt-1 truncate block text-left"
            >
              {globalTotals.overallChamp?.name || 'Player A'}
            </button>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {formatDuration(playerStatsMap[globalTotals.overallChamp?.id]?.totalMinutes || 0)} all-time
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Longest Active Streak
            </div>
            <button
              onClick={() => globalTotals.streakLeader && onSelectPlayer(globalTotals.streakLeader.id)}
              className="text-lg sm:text-xl font-black text-white hover:underline mt-1 truncate block text-left"
            >
              {globalTotals.streakLeader?.name || 'Player A'}
            </button>
            <div className="text-[11px] text-orange-400 mt-0.5 font-medium">
              {playerStatsMap[globalTotals.streakLeader?.id]?.streak || 0} consecutive days
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              Sessions Logged
            </div>
            <div className="flex items-end justify-between mt-1">
              <div>
                <div className="text-xl sm:text-2xl font-black text-white">{logs.length}</div>
                <div className="text-[11px] text-slate-500">Click any player for stats</div>
              </div>
              <button
                onClick={onOpenLogModal}
                className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition"
              >
                + Add
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Promotion & Relegation Announcement Banner */}
      {announcement && announcement.movements && (
        <section className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-emerald-500/10 border border-amber-500/30 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-sm sm:text-base text-white">
                Latest Weekly Promotion & Relegation Results ({announcement.label})
              </h2>
            </div>
            {announcement.winners && (
              <div className="text-xs text-amber-300 font-medium">
                Weekly Winners: Gold <strong>{announcement.winners.gold?.name}</strong> • Silver{' '}
                <strong>{announcement.winners.silver?.name}</strong> • Bronze{' '}
                <strong>{announcement.winners.bronze?.name}</strong>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {announcement.movements.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs ${
                  m.type === 'promoted'
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {m.type === 'promoted' ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-rose-400" />
                  )}
                  <span>{m.playerName}</span>
                </div>
                <span className="uppercase text-[10px] font-bold tracking-wider">
                  {m.from} → {m.to}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Player Search Bar */}
      <div className="lg:hidden relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search players by name..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/50"
        />
        {searchQuery.trim() && (
          <div className="mt-1.5 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
            {players
              .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectPlayer(p.id);
                    setSearchQuery('');
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-slate-800 flex items-center justify-between text-xs border-b border-slate-800 last:border-none"
                >
                  <span className="font-bold text-white">{p.name}</span>
                  <span className="uppercase text-[10px] font-bold text-amber-400">{p.league} League</span>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* THREE LEAGUE TABLES (GOLD, SILVER, BRONZE) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            LEAGUE STANDINGS
          </h2>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80" /> Promotion Spot (#1 Silver/Bronze)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80" /> Relegation Spot (#4 Gold/Silver)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <LeagueTableCard
            title="GOLD LEAGUE"
            leagueKey="gold"
            rows={leagueStandings.gold}
            onSelectPlayer={onSelectPlayer}
          />
          <LeagueTableCard
            title="SILVER LEAGUE"
            leagueKey="silver"
            rows={leagueStandings.silver}
            onSelectPlayer={onSelectPlayer}
          />
          <LeagueTableCard
            title="BRONZE LEAGUE"
            leagueKey="bronze"
            rows={leagueStandings.bronze}
            onSelectPlayer={onSelectPlayer}
          />
        </div>
      </section>

      {/* OVERALL WEEKLY LEADERBOARD & LIVE ACTIVITY FEED */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Overall Weekly Leaderboard (All 12 Players) */}
        <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                WEEKLY OVERALL LEADERBOARD
              </h3>
              <p className="text-xs text-slate-400">All 12 players ranked by this week's revision</p>
            </div>
          </div>

          <div className="space-y-2">
            {overallWeeklyLeaderboard.map((p, idx) => {
              const topMins = overallWeeklyLeaderboard[0]?.stats.weekMinutes || 1;
              const barPct = topMins > 0 ? Math.round((p.stats.weekMinutes / topMins) * 100) : 0;
              const leagueBadgeColor =
                p.league === 'gold'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : p.league === 'silver'
                  ? 'bg-slate-400/15 text-slate-200 border-slate-400/30'
                  : 'bg-orange-500/15 text-orange-300 border-orange-500/30';

              return (
                <button
                  key={p.id}
                  onClick={() => onSelectPlayer(p.id)}
                  className="w-full text-left group bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800/80 rounded-xl p-3 transition"
                >
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-950'
                            : idx === 2
                            ? 'bg-orange-400 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-white group-hover:text-amber-300 transition truncate">
                        {p.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${leagueBadgeColor}`}
                      >
                        {p.league}
                      </span>
                      {p.stats.streak > 0 && (
                        <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] text-orange-400 font-semibold">
                          🔥 {p.stats.streak}d
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 font-mono">
                      <span className="font-bold text-white">
                        {formatDuration(p.stats.weekMinutes)}
                      </span>
                      <span className="text-xs text-slate-500 hidden sm:inline">
                        ({formatDuration(p.stats.totalMinutes)} total)
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Recent Revision Activity Feed */}
        <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                RECENT ACTIVITY
              </h3>
              <p className="text-xs text-slate-400">Live feed of logged revision sessions</p>
            </div>
            <button
              onClick={onOpenLogModal}
              className="text-xs font-bold text-amber-400 hover:text-amber-300"
            >
              + Log Session
            </button>
          </div>

          {logs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 border border-dashed border-slate-800 rounded-xl">
              <BookOpen className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-300">No revision logged yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Click "Log Revision" to record your first session in under 15 seconds.
              </p>
              <button
                onClick={onOpenLogModal}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
              >
                Log First Session
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {logs.slice(0, 20).map((item) => {
                const player = players.find((p) => p.id === item.playerId);
                const editable = canModifyLog(item);
                return (
                  <div
                    key={item.id}
                    className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => player && onSelectPlayer(player.id)}
                          className="font-bold text-xs sm:text-sm text-white hover:text-amber-300 transition"
                        >
                          {player?.name || 'Unknown Player'}
                        </button>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-950"
                          style={{ backgroundColor: getSubjectColor(item.subject) }}
                        >
                          {item.subject}
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-400">
                          {formatDuration(item.minutes)}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="text-xs text-slate-400 line-clamp-2">{item.notes}</p>
                      )}
                      <div className="text-[11px] text-slate-500 font-mono">{item.date}</div>
                    </div>

                    {editable && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => onEditLog(item)}
                          title="Edit session"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteLog(item)}
                          title="Delete session"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 12. LEAGUE TABLE CARD (GOLD, SILVER, BRONZE SPORTS TABLE)
// ============================================================================
function LeagueTableCard({ title, leagueKey, rows, onSelectPlayer }) {
  const theme = {
    gold: {
      border: 'border-amber-500/40',
      headerBg: 'bg-gradient-to-r from-amber-500/25 via-yellow-500/15 to-transparent',
      titleColor: 'text-amber-300',
      badge: 'bg-amber-400 text-slate-950',
      glow: 'shadow-amber-500/5'
    },
    silver: {
      border: 'border-slate-400/40',
      headerBg: 'bg-gradient-to-r from-slate-300/20 via-slate-400/10 to-transparent',
      titleColor: 'text-slate-200',
      badge: 'bg-slate-300 text-slate-950',
      glow: 'shadow-slate-400/5'
    },
    bronze: {
      border: 'border-orange-500/40',
      headerBg: 'bg-gradient-to-r from-orange-500/25 via-amber-700/15 to-transparent',
      titleColor: 'text-orange-300',
      badge: 'bg-orange-400 text-slate-950',
      glow: 'shadow-orange-500/5'
    }
  }[leagueKey];

  return (
    <div
      className={`bg-[#111827] border ${theme.border} rounded-2xl overflow-hidden shadow-xl ${theme.glow}`}
    >
      {/* League Card Header */}
      <div className={`${theme.headerBg} px-4 py-3.5 border-b border-slate-800 flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <span className={`w-7 h-7 rounded-lg ${theme.badge} flex items-center justify-center`}>
            <Trophy className="w-4 h-4 stroke-[2.5]" />
          </span>
          <div>
            <h3 className={`font-black tracking-wide text-sm ${theme.titleColor}`}>{title}</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">4 Competitors</p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Week / Total
        </span>
      </div>

      {/* Table Rows */}
      <div className="divide-y divide-slate-800/80">
        {rows.map((player) => {
          const isPromotionZone =
            (leagueKey === 'silver' && player.rank === 1) ||
            (leagueKey === 'bronze' && player.rank === 1);
          const isRelegationZone =
            (leagueKey === 'gold' && player.rank === 4) ||
            (leagueKey === 'silver' && player.rank === 4);

          return (
            <button
              key={player.id}
              onClick={() => onSelectPlayer(player.id)}
              className={`w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-800/60 transition relative ${
                player.rank === 1 ? 'bg-slate-900/60' : ''
              }`}
            >
              {/* Left Zone Indicator Strip */}
              {isPromotionZone && (
                <span
                  title="Promotion Zone"
                  className="absolute left-0 top-1 bottom-1 w-1 rounded-r bg-emerald-400"
                />
              )}
              {isRelegationZone && (
                <span
                  title="Relegation Zone"
                  className="absolute left-0 top-1 bottom-1 w-1 rounded-r bg-rose-500"
                />
              )}

              <div className="flex items-center gap-3 min-w-0">
                {/* Position & Trophy for #1 */}
                <div className="w-7 flex items-center justify-center flex-shrink-0">
                  {player.rank === 1 ? (
                    <span className="w-6 h-6 rounded-full bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
                      <Trophy className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="text-xs font-black font-mono text-slate-400">
                      #{player.rank}
                    </span>
                  )}
                </div>

                {/* Movement Indicator */}
                <div className="w-5 flex items-center justify-center flex-shrink-0">
                  {player.movement > 0 ? (
                    <span title={`Up ${player.movement}`} className="text-emerald-400 flex items-center text-[10px] font-bold">
                      <ChevronUp className="w-4 h-4 stroke-[2.75]" />
                    </span>
                  ) : player.movement < 0 ? (
                    <span title={`Down ${Math.abs(player.movement)}`} className="text-rose-400 flex items-center text-[10px] font-bold">
                      <ChevronDown className="w-4 h-4 stroke-[2.75]" />
                    </span>
                  ) : (
                    <Minus className="w-3 h-3 text-slate-600" />
                  )}
                </div>

                {/* Player Name & Zone Tag */}
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate flex items-center gap-1.5">
                    <span>{player.name}</span>
                    {isPromotionZone && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        PROM
                      </span>
                    )}
                    {isRelegationZone && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        REL
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>{player.stats.streak > 0 ? `🔥 ${player.stats.streak}d streak` : 'Click for profile'}</span>
                  </div>
                </div>
              </div>

              {/* Weekly & Overall Hours */}
              <div className="text-right flex-shrink-0 font-mono">
                <div className="text-sm font-black text-white">
                  {formatDuration(player.stats.weekMinutes)}
                </div>
                <div className="text-[11px] text-slate-400">
                  {formatDuration(player.stats.totalMinutes)} all
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 13. QUICK LOG REVISION MODAL (<15 SECONDS WORKFLOW)
// ============================================================================
function QuickLogModal({ players, myLinkedPlayer, editingLog, onClose, onSave }) {
  const isEdit = Boolean(editingLog && editingLog.id);
  const [playerId, setPlayerId] = useState(
    editingLog?.playerId || myLinkedPlayer?.id || players[0]?.id || 'player_a'
  );
  const [date, setDate] = useState(editingLog?.date || toDateStr(new Date()));
  const [subject, setSubject] = useState(editingLog?.subject || 'Maths');
  const [customSubject, setCustomSubject] = useState('');
  const [hours, setHours] = useState(
    isEdit ? Math.floor((editingLog.minutes || 0) / 60) : 1
  );
  const [minutes, setMinutes] = useState(
    isEdit ? (editingLog.minutes || 0) % 60 : 0
  );
  const [notes, setNotes] = useState(editingLog?.notes || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const chosenSubject = subject === '__custom__' ? customSubject || 'Other' : subject;
    const ok = await onSave({
      playerId,
      date,
      subject: chosenSubject,
      hours,
      minutes,
      notes,
      existingId: isEdit ? editingLog.id : null
    });
    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-[#111827] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-black text-base text-white">
                {isEdit ? 'Edit Revision Session' : 'Log Revision Session'}
              </h2>
              <p className="text-[11px] text-slate-400">Quick entry • Updates live leaderboards instantly</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Player & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Player
              </label>
              <select
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
              >
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.league.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                max={toDateStr(new Date())}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
              />
            </div>
          </div>

          {/* Subject Quick-Tap Pills */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Subject
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SUBJECT_PRESETS.map((s) => {
                const selected = subject === s.name;
                return (
                  <button
                    type="button"
                    key={s.name}
                    onClick={() => setSubject(s.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      selected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {s.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSubject('__custom__')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  subject === '__custom__'
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600'
                }`}
              >
                + Custom
              </button>
            </div>
            {subject === '__custom__' && (
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Enter custom subject name..."
                className="mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                required
              />
            )}
          </div>

          {/* Duration Picker: Hours & Minutes + One-Tap Presets */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Duration
              </label>
              <div className="flex items-center gap-1.5">
                {[
                  { label: '30m', h: 0, m: 30 },
                  { label: '45m', h: 0, m: 45 },
                  { label: '1h', h: 1, m: 0 },
                  { label: '1h 30m', h: 1, m: 30 },
                  { label: '2h', h: 2, m: 0 }
                ].map((preset) => (
                  <button
                    type="button"
                    key={preset.label}
                    onClick={() => {
                      setHours(preset.h);
                      setMinutes(preset.m);
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-mono text-amber-300 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">Hours</span>
                <input
                  type="number"
                  min="0"
                  max="16"
                  value={hours}
                  onChange={(e) => setHours(Math.max(0, Math.min(16, Number(e.target.value))))}
                  className="w-16 text-right bg-transparent font-mono font-bold text-lg text-white outline-none"
                />
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">Minutes</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  step="5"
                  value={minutes}
                  onChange={(e) => setMinutes(Math.max(0, Math.min(59, Number(e.target.value))))}
                  className="w-16 text-right bg-transparent font-mono font-bold text-lg text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., 2024 Past Paper 1, Flashcards, Chapter 4..."
              className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
            >
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Save Changes'
                : `Save (${formatDuration((Number(hours) || 0) * 60 + (Number(minutes) || 0))})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 14. ANALYTICS & GRAPHS VIEW (ALL 6 CHARTS + INTERACTIVE FILTERS)
// ============================================================================
function AnalyticsView({ players, logs, playerStatsMap, leagueStandings, onSelectPlayer }) {
  const [filterPlayerId, setFilterPlayerId] = useState('all');
  const [filterLeague, setFilterLeague] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [dateRange, setDateRange] = useState('30d'); // 7d | 30d | all
  const [timeGranularity, setTimeGranularity] = useState('daily'); // daily | weekly | monthly

  const allSubjects = useMemo(() => {
    const set = new Set(SUBJECT_PRESETS.map((s) => s.name));
    logs.forEach((l) => { if (l.subject) set.add(l.subject); });
    return Array.from(set);
  }, [logs]);

  // Apply interactive filters to logs
  const filteredLogs = useMemo(() => {
    const now = new Date();
    let minDateStr = '1970-01-01';
    if (dateRange === '7d') {
      const d = new Date(now);
      d.setDate(now.getDate() - 6);
      minDateStr = toDateStr(d);
    } else if (dateRange === '30d') {
      const d = new Date(now);
      d.setDate(now.getDate() - 29);
      minDateStr = toDateStr(d);
    }

    return logs.filter((l) => {
      if (l.date < minDateStr) return false;
      if (filterPlayerId !== 'all' && l.playerId !== filterPlayerId) return false;
      if (filterSubject !== 'all' && l.subject !== filterSubject) return false;
      if (filterLeague !== 'all') {
        const p = players.find((x) => x.id === l.playerId);
        if (!p || p.league !== filterLeague) return false;
      }
      return true;
    });
  }, [logs, players, filterPlayerId, filterLeague, filterSubject, dateRange]);

  // A. Revision Over Time Series (Daily / Weekly / Monthly)
  const overTimeData = useMemo(() => {
    const bucketSet = new Set();
    const bucketKeyForDate = (dateStr) => {
      if (timeGranularity === 'monthly') return dateStr.slice(0, 7); // YYYY-MM
      if (timeGranularity === 'weekly') return getWeekId(new Date(dateStr + 'T12:00:00'));
      return dateStr;
    };

    // Ensure last 7 days are always visible on daily default
    if (timeGranularity === 'daily' && dateRange === '7d') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        bucketSet.add(toDateStr(d));
      }
    }

    filteredLogs.forEach((l) => bucketSet.add(bucketKeyForDate(l.date)));
    const labels = Array.from(bucketSet).sort();

    const activePlayers = players.filter((p) => {
      if (filterPlayerId !== 'all') return p.id === filterPlayerId;
      if (filterLeague !== 'all') return p.league === filterLeague;
      return true;
    });

    const series = activePlayers.map((p, idx) => {
      const pIdx = players.findIndex((x) => x.id === p.id);
      const values = labels.map((lbl) => {
        const mins = filteredLogs
          .filter((l) => l.playerId === p.id && bucketKeyForDate(l.date) === lbl)
          .reduce((s, l) => s + (Number(l.minutes) || 0), 0);
        return Number((mins / 60).toFixed(2));
      });
      return {
        id: p.id,
        name: p.name,
        color: PLAYER_COLORS[pIdx % PLAYER_COLORS.length],
        values
      };
    });

    return { labels, series };
  }, [filteredLogs, players, filterPlayerId, filterLeague, timeGranularity, dateRange]);

  // B. League Comparison (All 4 players in Gold, Silver, Bronze)
  const leagueComparisonBars = useMemo(() => {
    const ordered = [
      ...leagueStandings.gold,
      ...leagueStandings.silver,
      ...leagueStandings.bronze
    ];
    return ordered.map((p) => {
      const mins = filteredLogs
        .filter((l) => l.playerId === p.id)
        .reduce((s, l) => s + (Number(l.minutes) || 0), 0);
      const color =
        p.league === 'gold'
          ? 'linear-gradient(180deg, #FBBF24 0%, #B45309 100%)'
          : p.league === 'silver'
          ? 'linear-gradient(180deg, #E2E8F0 0%, #64748B 100%)'
          : 'linear-gradient(180deg, #FB923C 0%, #9A3412 100%)';
      return {
        label: p.name,
        subLabel: p.league,
        value: mins / 60,
        color
      };
    });
  }, [leagueStandings, filteredLogs]);

  // C. Subject Breakdown Doughnut
  const subjectBreakdown = useMemo(() => {
    const map = {};
    filteredLogs.forEach((l) => {
      const subj = l.subject || 'Other';
      map[subj] = (map[subj] || 0) + (Number(l.minutes) || 0);
    });
    return Object.entries(map)
      .map(([name, minutes]) => ({ name, minutes, color: getSubjectColor(name) }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [filteredLogs]);

  // D. Weekly Progress (Monday – Sunday of current week)
  const weeklyDayBars = useMemo(() => {
    const weekStart = getWeekStart(new Date());
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return dayNames.map((dayName, idx) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + idx);
      const dStr = toDateStr(d);
      const mins = logs
        .filter((l) => {
          if (l.date !== dStr) return false;
          if (filterPlayerId !== 'all' && l.playerId !== filterPlayerId) return false;
          if (filterSubject !== 'all' && l.subject !== filterSubject) return false;
          if (filterLeague !== 'all') {
            const p = players.find((x) => x.id === l.playerId);
            if (!p || p.league !== filterLeague) return false;
          }
          return true;
        })
        .reduce((s, l) => s + (Number(l.minutes) || 0), 0);
      return {
        label: dayName,
        subLabel: dStr.slice(5),
        value: mins / 60,
        color: 'linear-gradient(180deg, #38BDF8 0%, #1D4ED8 100%)'
      };
    });
  }, [logs, players, filterPlayerId, filterLeague, filterSubject]);

  // E. Overall Competition Cumulative Hours (All 12 Players)
  const cumulativeOverallBars = useMemo(() => {
    return [...players]
      .map((p) => ({
        label: p.name,
        subLabel: p.league,
        value: (playerStatsMap[p.id]?.totalMinutes || 0) / 60,
        color: 'linear-gradient(180deg, #10B981 0%, #047857 100%)'
      }))
      .sort((a, b) => b.value - a.value);
  }, [players, playerStatsMap]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              COMPETITION ANALYTICS & GRAPHS
            </h1>
            <p className="text-xs text-slate-400">
              Filter live statistics by player, league, subject, or date range
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <select
              value={filterPlayerId}
              onChange={(e) => setFilterPlayerId(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All 12 Players</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={filterLeague}
              onChange={(e) => setFilterLeague(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All Leagues</option>
              <option value="gold">Gold League</option>
              <option value="silver">Silver League</option>
              <option value="bronze">Bronze League</option>
            </select>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All Subjects</option>
              {allSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </section>

      {/* Graph A: Revision Over Time (Line Graph with Daily/Weekly/Monthly) */}
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-black text-base text-white">A. Revision Over Time</h2>
            <p className="text-xs text-slate-400">Hours revised per player across selected period</p>
          </div>
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {['daily', 'weekly', 'monthly'].map((g) => (
              <button
                key={g}
                onClick={() => setTimeGranularity(g)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                  timeGranularity === g
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <RevisionLineChart series={overTimeData.series} labels={overTimeData.labels} />
      </section>

      {/* Graph B & Graph C */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white">B. League Comparison</h2>
          <p className="text-xs text-slate-400 mb-2">
            Filtered revision hours across Gold, Silver & Bronze squads
          </p>
          <ResponsiveBarChart items={leagueComparisonBars} />
        </section>

        <section className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white">C. Subject Breakdown</h2>
          <p className="text-xs text-slate-400 mb-4">
            Time distribution by subject
          </p>
          <SubjectDoughnutChart subjects={subjectBreakdown} />
        </section>
      </div>

      {/* Graph D & Graph E */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white">D. Current Week Progress (Mon – Sun)</h2>
          <p className="text-xs text-slate-400 mb-2">Daily total hours during the active matchweek</p>
          <ResponsiveBarChart items={weeklyDayBars} />
        </section>

        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white">E. Overall Competition Cumulative Hours</h2>
          <p className="text-xs text-slate-400 mb-2">All-time cumulative hours for all 12 competitors</p>
          <ResponsiveBarChart items={cumulativeOverallBars} />
        </section>
      </div>

      {/* Graph F: League Movement & Tier Trajectory */}
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5">
        <h2 className="font-black text-base text-white">F. League Tier Placement & Movement History</h2>
        <p className="text-xs text-slate-400 mb-4">
          Current league tier and historical weekly placements for each player
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {players.map((p) => {
            const hist = p.leagueHistory || [];
            return (
              <button
                key={p.id}
                onClick={() => onSelectPlayer(p.id)}
                className="text-left bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 rounded-xl p-3.5 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-white">{p.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      p.league === 'gold'
                        ? 'bg-amber-500/20 text-amber-300'
                        : p.league === 'silver'
                        ? 'bg-slate-400/20 text-slate-200'
                        : 'bg-orange-500/20 text-orange-300'
                    }`}
                  >
                    {p.league}
                  </span>
                </div>
                {hist.length === 0 ? (
                  <div className="text-[11px] text-slate-500">
                    Starting Week • {p.league.toUpperCase()} Tier
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {hist.slice(-5).map((h, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300"
                      >
                        W{i + 1}: {h.league[0].toUpperCase()}#{h.rank}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 15. INDIVIDUAL PLAYER PROFILE VIEW (STATS, BADGES, CALENDAR, LOGS)
// ============================================================================
function PlayerProfileView({
  player,
  stats,
  leagueRank,
  onBack,
  onEditLog,
  onDeleteLog,
  canModifyLog,
  onQuickLogForPlayer
}) {
  const badges = useMemo(() => computeBadges(player, stats), [player, stats]);

  // Last 28 days activity heatmap calendar
  const calendarDays = useMemo(() => {
    const arr = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = toDateStr(d);
      const mins = stats?.byDate?.[dStr] || 0;
      arr.push({ date: dStr, dayNum: d.getDate(), mins });
    }
    return arr;
  }, [stats]);

  const leagueBadgeStyle =
    player.league === 'gold'
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      : player.league === 'silver'
      ? 'bg-slate-400/20 text-slate-200 border-slate-400/40'
      : 'bg-orange-500/20 text-orange-300 border-orange-500/40';

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
      >
        ← Back to League Standings
      </button>

      {/* Profile Header Card */}
      <section className="bg-gradient-to-br from-[#131C31] to-[#111827] border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg">
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{player.name}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${leagueBadgeStyle}`}>
                  {player.league} League • #{leagueRank}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {player.linkedEmail
                  ? `Linked Account: ${player.linkedEmail}`
                  : 'Unclaimed Profile (Available to link in Accounts & Admin)'}
              </p>
            </div>
          </div>

          <button
            onClick={onQuickLogForPlayer}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Log Revision for {player.name}
          </button>
        </div>

        {/* Core Stat Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800">
          {[
            { label: 'This Week', val: formatDuration(stats?.weekMinutes || 0), accent: 'text-amber-400' },
            { label: 'Total All-Time', val: formatDuration(stats?.totalMinutes || 0), accent: 'text-white' },
            { label: 'Today', val: formatDuration(stats?.todayMinutes || 0), accent: 'text-emerald-400' },
            { label: 'Daily Average', val: formatDuration(stats?.avgDailyMinutes || 0), accent: 'text-sky-400' },
            { label: 'Active Streak', val: `${stats?.streak || 0} days`, accent: 'text-orange-400' },
            { label: 'Personal Best', val: formatDuration(stats?.personalBestMinutes || 0), accent: 'text-purple-400' }
          ].map((tile) => (
            <div key={tile.label} className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-400">{tile.label}</div>
              <div className={`text-lg font-black mt-0.5 ${tile.accent}`}>{tile.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements & Badges + 28-Day Revision Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-amber-400" />
            ACHIEVEMENTS & BADGES
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl p-3 border transition ${
                  b.unlocked
                    ? `bg-gradient-to-br ${b.color}`
                    : 'bg-slate-900/50 border-slate-800/80 opacity-45 grayscale'
                }`}
              >
                <div className="text-2xl mb-1.5">{b.icon}</div>
                <div className="font-bold text-xs text-white">{b.title}</div>
                <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{b.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-base text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              28-DAY ACTIVITY CALENDAR
            </h2>
            <span className="text-[11px] text-slate-400">Top: {stats?.topSubject}</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day) => {
              const intensity =
                day.mins === 0
                  ? 'bg-slate-900 border-slate-800 text-slate-500'
                  : day.mins < 60
                  ? 'bg-emerald-950 border-emerald-700/60 text-emerald-300'
                  : day.mins < 150
                  ? 'bg-emerald-700/60 border-emerald-500 text-white'
                  : 'bg-emerald-500 border-emerald-300 text-slate-950 font-black';
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${formatDuration(day.mins)}`}
                  className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-xs ${intensity}`}
                >
                  <span>{day.dayNum}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-3">
            <span>4 weeks ago</span>
            <span>Today</span>
          </div>
        </section>
      </div>

      {/* Subject Breakdown & Personal Revision Log Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white mb-4">Subject Distribution</h2>
          <SubjectDoughnutChart subjects={stats?.subjectList || []} />
        </section>

        <section className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-5">
          <h2 className="font-black text-base text-white mb-4">
            Personal Revision History ({stats?.logs?.length || 0} sessions)
          </h2>
          {!stats?.logs?.length ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No revision sessions logged for {player.name} yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {stats.logs.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold text-slate-950"
                        style={{ backgroundColor: getSubjectColor(item.subject) }}
                      >
                        {item.subject}
                      </span>
                      <span className="font-mono font-bold text-sm text-amber-400">
                        {formatDuration(item.minutes)}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">{item.date}</span>
                    </div>
                    {item.notes && <p className="text-xs text-slate-400 mt-1">{item.notes}</p>}
                  </div>

                  {canModifyLog(item) && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditLog(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteLog(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// 16. WEEKLY HISTORY & SEASON ARCHIVES VIEW
// ============================================================================
function HistoryArchiveView({ weeklyHistory, seasonArchives }) {
  return (
    <div className="space-y-6">
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6">
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <History className="w-5 h-5 text-amber-400" />
          WEEKLY PROMOTION & RELEGATION HISTORY
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Permanent archive of weekly league winners, standings, and Sunday promotions/relegations
        </p>

        {weeklyHistory.length === 0 ? (
          <div className="mt-6 p-8 text-center border border-dashed border-slate-800 rounded-2xl">
            <Trophy className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">No completed competition weeks yet</p>
            <p className="text-xs text-slate-500 mt-1">
              At the end of Sunday (or when simulated in Admin), weekly winners and league movements appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {weeklyHistory.map((wk) => (
              <div
                key={wk.weekId}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="font-black text-base text-white">{wk.label}</h3>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Processed: {new Date(wk.processedAt).toLocaleString()}
                    </span>
                  </div>
                  {wk.winners && (
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
                        🥇 {wk.winners.gold?.name} ({formatDuration(wk.winners.gold?.minutes)})
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-400/15 border border-slate-400/30 text-slate-200">
                        🥈 {wk.winners.silver?.name} ({formatDuration(wk.winners.silver?.minutes)})
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-300">
                        🥉 {wk.winners.bronze?.name} ({formatDuration(wk.winners.bronze?.minutes)})
                      </span>
                    </div>
                  )}
                </div>

                {/* Movements */}
                {wk.movements && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {wk.movements.map((m, i) => (
                      <div
                        key={i}
                        className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${
                          m.type === 'promoted'
                            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                        }`}
                      >
                        <span className="font-bold">{m.playerName}</span>
                        <span className="uppercase text-[10px] font-mono">
                          {m.from} → {m.to}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Archived Seasons */}
      {seasonArchives.length > 0 && (
        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-black text-white mb-4">Archived Competition Seasons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {seasonArchives.map((arch) => (
              <div key={arch.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-black text-amber-400">Season {arch.seasonNumber}</span>
                  <span className="text-xs text-slate-400 font-mono">{arch.totalHours}h total</span>
                </div>
                <p className="text-xs text-slate-500">
                  Archived on {new Date(arch.archivedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ============================================================================
// 17. ACCOUNTS, SETTINGS & ADMIN DASHBOARD VIEW
// ============================================================================
function AccountsAdminView({
  user,
  auth,
  isFirebaseConfigured,
  dbMode,
  dbError,
  players,
  myLinkedPlayer,
  isAdminUnlocked,
  setIsAdminUnlocked,
  adminPinInput,
  setAdminPinInput,
  storedAdminPin,
  onUpdatePlayer,
  onRunPromotionSimulation,
  onSeedSampleData,
  onResetCompetition,
  showToast
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('login'); // login | signup
  const [authLoading, setAuthLoading] = useState(false);
  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  // Interactive direct config override without terminal/code editors
  const [customApiKey, setCustomApiKey] = useState('');
  const [customProjectId, setCustomProjectId] = useState('');
  const [customAppId, setCustomAppId] = useState('');

  const handleApplyDirectConfig = () => {
    if (!customApiKey.trim() || !customProjectId.trim()) {
      showToast('Please enter at least your Firebase API Key and Project ID.', 'error');
      return;
    }
    const newCfg = {
      apiKey: customApiKey.trim(),
      authDomain: `${customProjectId.trim()}.firebaseapp.com`,
      projectId: customProjectId.trim(),
      storageBucket: `${customProjectId.trim()}.appspot.com`,
      messagingSenderId: '123456789',
      appId: customAppId.trim() || '1:123456789:web:abcdef'
    };
    try {
      localStorage.setItem('revision_league_custom_firebase_config', JSON.stringify(newCfg));
      showToast('Firebase config saved! Reloading page to connect cloud...');
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      showToast('Could not save config to browser storage: ' + err.message, 'error');
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (!auth) {
      showToast('Connect Firebase first to create or sign into individual accounts.', 'error');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        showToast('Account created! Now click your player slot below to link it.');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast('Signed in successfully!');
      }
      setEmail('');
      setPassword('');
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleClaimPlayer = async (playerId) => {
    if (!user) return;
    if (myLinkedPlayer && myLinkedPlayer.id !== playerId) {
      await onUpdatePlayer(myLinkedPlayer.id, { linkedUid: null, linkedEmail: '' });
    }
    await onUpdatePlayer(playerId, {
      linkedUid: user.uid,
      linkedEmail: user.email || `Friend (${user.uid.slice(0, 6)})`
    });
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (adminPinInput === storedAdminPin || adminPinInput === '1234') {
      setIsAdminUnlocked(true);
      setAdminPinInput('');
      showToast('Admin controls unlocked!');
    } else {
      showToast('Incorrect Admin PIN (Default PIN is 1234).', 'error');
    }
  };

  const leagueCounts = useMemo(() => {
    return {
      gold: players.filter((p) => p.league === 'gold').length,
      silver: players.filter((p) => p.league === 'silver').length,
      bronze: players.filter((p) => p.league === 'bronze').length
    };
  }, [players]);

  const firestoreRulesText = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

  return (
    <div className="space-y-6">
      {/* Section 1: Friend Account Login & Player Profile Claiming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <User className="w-5 h-5 text-amber-400" />
                PLAYER ACCOUNT & PROFILE LINK
              </h2>
              <p className="text-xs text-slate-400">
                Sign in with your account and link it to your competitor slot
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400">
              {dbMode === 'cloud-live' ? 'Firebase Live' : 'Local Mode'}
            </span>
          </div>

          {user && !user.isAnonymous ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-emerald-400 font-bold">Signed In</div>
                <div className="text-sm font-bold text-white">{user.email}</div>
                <div className="text-[11px] text-slate-500 font-mono">UID: {user.uid}</div>
              </div>
              <button
                onClick={() => auth && signOut(auth)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-3 bg-slate-900/70 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    authMode === 'login' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    authMode === 'signup' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  Create Friend Account
                </button>
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Sign In to Account'
                  : 'Register Account'}
              </button>
            </form>
          )}

          {/* Claim / Link Player Slot */}
          <div className="space-y-2 pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Link Your Session to a Player Profile
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {players.map((p) => {
                const isMine = user && p.linkedUid === user.uid;
                const isTaken = p.linkedUid && !isMine;
                return (
                  <button
                    key={p.id}
                    disabled={isTaken && !isAdminUnlocked}
                    onClick={() => handleClaimPlayer(p.id)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs transition ${
                      isMine
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-bold'
                        : isTaken
                        ? 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="truncate font-semibold">{p.name}</div>
                    <div className="text-[10px] opacity-75">
                      {isMine ? '✓ Linked to you' : isTaken ? 'Claimed' : 'Click to claim'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Admin Unlock & Quick Actions */}
        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                {isAdminUnlocked ? (
                  <Unlock className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Lock className="w-5 h-5 text-amber-400" />
                )}
                ADMIN & COMPETITION CONTROLS
              </h2>
              <p className="text-xs text-slate-400">
                Rename players, override leagues, or run promotion/relegation
              </p>
            </div>
            {isAdminUnlocked && (
              <button
                onClick={() => setIsAdminUnlocked(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-slate-300"
              >
                Lock Admin
              </button>
            )}
          </div>

          {!isAdminUnlocked ? (
            <form onSubmit={handleUnlockAdmin} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
              <p className="text-xs text-slate-300">
                Enter the Admin PIN to manage player names, league placements, and season resets.
                <span className="block text-slate-500 mt-1">(Default Admin PIN: <strong className="text-amber-400">1234</strong>)</span>
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="Enter Admin PIN..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                >
                  Unlock
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 bg-slate-900/80 border border-emerald-500/30 rounded-xl p-4">
              <div className="text-xs font-bold text-emerald-400">Admin Controls Active</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onRunPromotionSimulation}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  Run Weekly Promotion/Relegation
                </button>
                <button
                  type="button"
                  onClick={onSeedSampleData}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-bold transition"
                >
                  <Play className="w-4 h-4" />
                  Seed Sample Week Data
                </button>
              </div>
              <button
                type="button"
                onClick={() => setConfirmResetModal(true)}
                className="w-full py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 text-xs font-bold transition"
              >
                Archive & Start New Competition Season
              </button>
            </div>
          )}

          {/* League Balance Indicator */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold">League Roster Balance (4-4-4):</span>
            <div className="flex items-center gap-2 font-mono font-bold">
              <span className={leagueCounts.gold === 4 ? 'text-amber-400' : 'text-rose-400'}>
                Gold: {leagueCounts.gold}/4
              </span>
              <span className="text-slate-600">•</span>
              <span className={leagueCounts.silver === 4 ? 'text-slate-200' : 'text-rose-400'}>
                Silver: {leagueCounts.silver}/4
              </span>
              <span className="text-slate-600">•</span>
              <span className={leagueCounts.bronze === 4 ? 'text-orange-400' : 'text-rose-400'}>
                Bronze: {leagueCounts.bronze}/4
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Section 3: Rename Players & League Overrides */}
      <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              PLAYER NAMES & LEAGUE PLACEMENTS
            </h2>
            <p className="text-xs text-slate-400">
              {isAdminUnlocked
                ? 'Edit player names or manually adjust league tiers below (previous revision logs are preserved)'
                : 'Unlock Admin above with PIN 1234 to rename players or adjust leagues'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {players.map((p) => (
            <PlayerAdminRow
              key={p.id}
              player={p}
              disabled={!isAdminUnlocked}
              onSave={(updates) => onUpdatePlayer(p.id, updates)}
            />
          ))}
        </div>
      </section>

      {/* Section 4: One-Click Instant Cloud Setup Wizard (No Terminal Needed!) */}
      <section className="bg-[#111827] border border-sky-500/40 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-sky-400" />
              ONE-CLICK CLOUD SYNC WIZARD (NO CMD / TERMINAL REQUIRED)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Paste your Firebase config keys right here in your browser to instantly link everyone's devices
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              dbMode === 'cloud-live'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}
          >
            Status: {dbMode === 'cloud-live' ? 'CONNECTED TO CLOUD' : 'LOCAL SANDBOX'}
          </span>
        </div>

        {dbError && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 font-mono">
            Error Details: {dbError}
          </div>
        )}

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="text-xs font-bold text-amber-300">
            Step 1: Go to Firebase Console → Project Settings → Web App and paste your keys below:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">API Key (`apiKey`)</label>
              <input
                type="text"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Project ID (`projectId`)</label>
              <input
                type="text"
                value={customProjectId}
                onChange={(e) => setCustomProjectId(e.target.value)}
                placeholder="revision-competition"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">App ID (`appId`)</label>
              <input
                type="text"
                value={customAppId}
                onChange={(e) => setCustomAppId(e.target.value)}
                placeholder="1:12345:web:abc..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplyDirectConfig}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs transition shadow-lg shadow-emerald-500/20"
          >
            Connect Cloud Database Now
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div className="font-black text-sky-400">Step 2: Enable Anonymous Auth in Firebase</div>
            <p className="text-slate-300 leading-relaxed">
              In your Firebase Console under <strong>Build → Authentication → Sign-in method</strong>, make sure{' '}
              <strong>Anonymous</strong> is enabled.
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div className="font-black text-sky-400">Step 3: Publish Firestore Rules</div>
            <p className="text-slate-300 leading-relaxed">
              In Firebase Console → <strong>Firestore Database → Rules</strong>, paste the rules below and click{' '}
              <strong>Publish</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-bold text-slate-300">Firestore Security Rules:</span>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(firestoreRulesText);
              setCopiedRules(true);
              setTimeout(() => setCopiedRules(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            {copiedRules ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedRules ? 'Copied!' : 'Copy Rules'}
          </button>
        </div>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 overflow-x-auto">
          {firestoreRulesText}
        </pre>
      </section>

      {/* Custom Confirmation Modal for Resetting Competition */}
      {confirmResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="max-w-md w-full bg-[#111827] border border-slate-700 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-black text-white">Start New Competition Season?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will clear all current revision logs and reset weekly badges so a new season can begin fresh. Your final league standings can be saved to the Historical Archive.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
              <button
                onClick={() => setConfirmResetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await onResetCompetition(true);
                  setConfirmResetModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black"
              >
                Archive & Start New Season
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlayerAdminRow({ player, disabled, onSave }) {
  const [name, setName] = useState(player.name);
  const [league, setLeague] = useState(player.league);

  useEffect(() => {
    setName(player.name);
    setLeague(player.league);
  }, [player.name, player.league]);

  const isDirty = name.trim() !== player.name || league !== player.league;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span>Slot: {player.id}</span>
        {player.linkedEmail && <span className="text-emerald-400 truncate max-w-[140px]">{player.linkedEmail}</span>}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          disabled={disabled}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white outline-none disabled:opacity-60"
        />
        <select
          disabled={disabled}
          value={league}
          onChange={(e) => setLeague(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-bold text-amber-300 outline-none disabled:opacity-60"
        >
          <option value="gold">GOLD</option>
          <option value="silver">SILVER</option>
          <option value="bronze">BRONZE</option>
        </select>
        {!disabled && isDirty && (
          <button
            onClick={() => name.trim() && onSave({ name: name.trim(), league })}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-xs"
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
}