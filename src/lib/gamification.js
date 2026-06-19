/* ═══════════════════════════════════════════════════════
   Trilha BB 2026 — Gamification Engine
   ═══════════════════════════════════════════════════════ */

// ── Level thresholds (cumulative XP) ──────────────────
const LEVEL_THRESHOLDS = [
  0,      // Level 1
  200,    // Level 2
  500,    // Level 3
  900,    // Level 4
  1400,   // Level 5
  2000,   // Level 6
  2800,   // Level 7
  3800,   // Level 8
  5000,   // Level 9
  6500,   // Level 10
  8500,   // Level 11
  11000,  // Level 12
  14000,  // Level 13
  18000,  // Level 14
  23000,  // Level 15
  30000,  // Level 16
];

// ── Level names in Portuguese ─────────────────────────
export const LEVEL_NAMES = [
  'Iniciante',     // 1
  'Aprendiz',      // 2
  'Estudante',     // 3
  'Dedicado',      // 4
  'Focado',        // 5
  'Avançado',      // 6
  'Veterano',      // 7
  'Expert',        // 8
  'Mestre',        // 9
  'Lenda',         // 10
  'Gênio',         // 11
  'Iluminado',     // 12
  'Transcendente', // 13
  'Imortal',       // 14
  'Divino',        // 15
  'Supremo',       // 16
];

/**
 * Calculate the player's level from total XP.
 *
 * @param {number} xp — total accumulated XP
 * @returns {{ level: number, xpForCurrentLevel: number, xpForNextLevel: number, progress: number }}
 */
export function calculateLevel(xp) {
  let level = 1;

  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }

  const xpForCurrentLevel = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const xpForNextLevel = LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + 5000;

  const rangeXp = xpForNextLevel - xpForCurrentLevel;
  const earnedXp = xp - xpForCurrentLevel;
  const progress = rangeXp > 0 ? Math.min(earnedXp / rangeXp, 1) : 1;

  return {
    level,
    xpForCurrentLevel,
    xpForNextLevel,
    progress,
  };
}

/**
 * Calculate XP gained from an action.
 *
 * @param {'question' | 'study_minute' | 'daily_goal_questions' | 'daily_goal_time'} type
 * @param {number} value — count of items (e.g. number of questions answered)
 * @returns {number} XP earned
 */
export function calculateXpGain(type, value = 1) {
  const XP_TABLE = {
    question: 10,
    study_minute: 2,
    daily_goal_questions: 50,
    daily_goal_time: 50,
  };

  const perUnit = XP_TABLE[type];
  if (perUnit == null) {
    console.warn(`[gamification] Unknown XP type: "${type}"`);
    return 0;
  }

  // Bonus types are one-shot (value is ignored)
  if (type === 'daily_goal_questions' || type === 'daily_goal_time') {
    return perUnit;
  }

  return perUnit * Math.max(0, Math.floor(value));
}

/**
 * Format a streak number into display text.
 *
 * @param {number} streak
 * @returns {string}
 */
export function formatStreak(streak) {
  if (streak <= 0) return 'Sem sequência';
  if (streak === 1) return '1 dia';
  return `${streak} dias`;
}

// ── Achievement Definitions ───────────────────────────
const ACHIEVEMENTS = [
  {
    key: 'first_question',
    title: 'Primeira Questão',
    description: 'Resolva sua primeira questão',
    icon: '🎯',
    check: (s) => s.totalQuestions >= 1,
  },
  {
    key: 'ten_questions',
    title: 'Dez na Conta',
    description: 'Resolva 10 questões',
    icon: '📝',
    check: (s) => s.totalQuestions >= 10,
  },
  {
    key: 'fifty_questions',
    title: 'Meio Centenário',
    description: 'Resolva 50 questões',
    icon: '📚',
    check: (s) => s.totalQuestions >= 50,
  },
  {
    key: 'hundred_questions',
    title: 'Centenário',
    description: 'Resolva 100 questões',
    icon: '🏅',
    check: (s) => s.totalQuestions >= 100,
  },
  {
    key: 'five_hundred_questions',
    title: 'Maratonista',
    description: 'Resolva 500 questões',
    icon: '🏆',
    check: (s) => s.totalQuestions >= 500,
  },
  {
    key: 'streak_3',
    title: 'Fogo Aceso',
    description: 'Mantenha uma sequência de 3 dias',
    icon: '🔥',
    check: (s) => s.streak >= 3,
  },
  {
    key: 'streak_7',
    title: 'Semana Perfeita',
    description: 'Mantenha uma sequência de 7 dias',
    icon: '⚡',
    check: (s) => s.streak >= 7,
  },
  {
    key: 'streak_30',
    title: 'Inabalável',
    description: 'Mantenha uma sequência de 30 dias',
    icon: '💎',
    check: (s) => s.streak >= 30,
  },
  {
    key: 'first_hour',
    title: 'Primeira Hora',
    description: 'Estude por 60 minutos no total',
    icon: '⏰',
    check: (s) => s.totalMinutes >= 60,
  },
  {
    key: 'ten_hours',
    title: 'Dez Horas',
    description: 'Acumule 10 horas de estudo',
    icon: '📖',
    check: (s) => s.totalMinutes >= 600,
  },
  {
    key: 'accuracy_80',
    title: 'Precisão',
    description: 'Alcance 80% de acerto geral',
    icon: '🎯',
    check: (s) => s.accuracy >= 80,
  },
  {
    key: 'accuracy_90',
    title: 'Sniper',
    description: 'Alcance 90% de acerto geral',
    icon: '🔫',
    check: (s) => s.accuracy >= 90,
  },
  {
    key: 'level_5',
    title: 'Focado',
    description: 'Alcance o nível 5',
    icon: '⭐',
    check: (s) => s.level >= 5,
  },
  {
    key: 'level_10',
    title: 'Lenda',
    description: 'Alcance o nível 10',
    icon: '🌟',
    check: (s) => s.level >= 10,
  },
  {
    key: 'all_subjects',
    title: 'Generalista',
    description: 'Estude todas as disciplinas',
    icon: '🌈',
    check: (s) => s.subjectsStudied >= s.totalSubjects && s.totalSubjects > 0,
  },
];

/**
 * Check which achievements have been newly unlocked.
 *
 * @param {{ totalQuestions: number, streak: number, totalMinutes: number, accuracy: number, level: number, subjectsStudied: number, totalSubjects: number, unlockedAchievements?: string[] }} stats
 * @returns {string[]} Array of newly unlocked achievement keys
 */
export function checkAchievements(stats) {
  const already = new Set(stats.unlockedAchievements ?? []);

  return ACHIEVEMENTS
    .filter((a) => !already.has(a.key) && a.check(stats))
    .map((a) => a.key);
}

/**
 * Get the full list of achievement definitions.
 * Useful for rendering the achievements gallery.
 */
export function getAchievements() {
  return ACHIEVEMENTS;
}
