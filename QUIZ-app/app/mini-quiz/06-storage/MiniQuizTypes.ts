
/* =====================================================
   EDUVELS — MINI QUIZ COMMON TYPES
   Shared foundation for all 15 learning games
===================================================== */

export type MiniQuizGameType =
  | "balloon-pop"
  | "memory-game"
  | "spin-wheel"
  | "word-search"
  | "word-scramble"
  | "jigsaw-puzzle"
  | "quiz-race"
  | "jump-answer"
  | "whack-a-mole"
  | "target-challenge"
  | "treasure-hunt"
  | "maze-challenge"
  | "crossword"
  | "sorting-challenge"
  | "tower-builder";

/* ================= GENERAL ================= */

export interface MiniQuizGeneral {
  title: string;
  subject: string;
  level: string;
  className: string;
  description: string;
  instruction: string;
  difficulty: "easy" | "medium" | "hard";
}

/* ================= TIMER ================= */

export interface MiniQuizTimerSettings {
  mode: "unlimited" | "overall" | "per-question";
  totalMinutes: number;
  secondsPerQuestion: number;
  countdown: boolean;
  warningSeconds: number;
  allowPause: boolean;
}

/* ================= SCORING ================= */

export interface MiniQuizScoringSettings {
  pointsPerCorrect: number;
  wrongAnswerDeduction: number;
  winningPercentage: number;

  speedBonusEnabled: boolean;
  speedBonusPoints: number;
  speedBonusWithinSeconds: number;

  streakBonusEnabled: boolean;
  streakRequired: number;
  streakBonusPoints: number;

  preventDuplicatePoints: boolean;
}

/* ================= GAME RULES ================= */

export interface MiniQuizRules {
  unlimitedLives: boolean;
  numberOfLives: number;

  shuffleQuestions: boolean;
  shuffleAnswers: boolean;

  allowReplay: boolean;
  unlimitedAttempts: boolean;
  maximumAttempts: number;

  immediateFeedback: boolean;
  showCorrectAnswer: boolean;

  allowSkip: boolean;
  allowRetryQuestion: boolean;

  autoNextQuestion: boolean;
  nextQuestionDelayMs: number;
}

/* ================= FONT ================= */

export type MiniQuizLanguage =
  | "English"
  | "Bahasa Melayu"
  | "Tamil"
  | "Chinese"
  | "Hindi"
  | "Jawi"
  | "Arabic"
  | "Others";

export interface MiniQuizTextStyle {
  language: MiniQuizLanguage;
  fontFamily: string;
  fontSize: number;

  bold: boolean;
  italic: boolean;
  underline: boolean;

  color: string;
  highlightColor: string;

  alignment: "left" | "center" | "right" | "justify";
  direction: "ltr" | "rtl";
}

/* ================= IMAGE ================= */

export interface MiniQuizImage {
  src: string;
  alt: string;

  width: number;
  height: number;

  lockAspectRatio: boolean;
  fit: "contain" | "cover" | "fill";

  alignment: "left" | "center" | "right";

  rotation: number;
  borderRadius: number;
}

export const MINI_QUIZ_IMAGE_LIMITS = {
  questionImageMB: 5,
  backgroundImageMB: 10,

  backgroundWidth: 1920,
  backgroundHeight: 1080,

  acceptedTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  sizes: {
    small: 80,
    medium: 160,
    large: 240,
  },
};

/* ================= APPEARANCE ================= */

export interface MiniQuizAppearanceSettings {
  theme:
    | "default"
    | "purple"
    | "forest"
    | "ocean"
    | "space"
    | "castle"
    | "classroom"
    | "adventure";

  backgroundType: "theme" | "color" | "image";
  backgroundColor: string;
  backgroundImage: string;

  backgroundFit: "cover" | "contain" | "fill";
  backgroundOpacity: number;
  backgroundBlur: number;

  primaryColor: string;
  secondaryColor: string;

  titleStyle: MiniQuizTextStyle;
  instructionStyle: MiniQuizTextStyle;
  questionStyle: MiniQuizTextStyle;
  answerStyle: MiniQuizTextStyle;

  enableAnimations: boolean;
  reducedMotion: boolean;
  allowFullscreen: boolean;
}

/* ================= SOUND ================= */

export interface MiniQuizSoundSettings {
  backgroundMusicEnabled: boolean;
  backgroundMusicUrl: string;
  musicVolume: number;

  soundEffectsEnabled: boolean;
  effectsVolume: number;

  correctSound: boolean;
  wrongSound: boolean;
  countdownSound: boolean;
  movementSound: boolean;
  winningSound: boolean;
  gameOverSound: boolean;

  correctSoundUrl: string;
  wrongSoundUrl: string;
  winningSoundUrl: string;
  gameOverSoundUrl: string;

  allowPupilMute: boolean;
}

/* ================= REWARDS ================= */

export interface MiniQuizRewardSettings {
  enableStars: boolean;

  oneStarPercentage: number;
  twoStarPercentage: number;
  threeStarPercentage: number;

  enableCelebration: boolean;
  enableConfetti: boolean;
  enableTrophy: boolean;

  winningMessage: string;
  tryAgainMessage: string;
}

/* ================= RESULTS ================= */

export interface MiniQuizResultSettings {
  showTotalPoints: boolean;
  showAccuracy: boolean;
  showCorrectAnswers: boolean;
  showWrongAnswers: boolean;
  showSkippedAnswers: boolean;
  showCompletionTime: boolean;
  showStars: boolean;
  showAnswerReview: boolean;

  enableLeaderboard: boolean;
  leaderboardScope: "class";
  leaderboardScore: "best" | "latest";
}

/* ================= SHARING ================= */

export interface MiniQuizSharingSettings {
  visibility:
    | "private"
    | "my-classes"
    | "friends"
    | "friends-of-friends"
    | "public"
    | "specific-teachers";

  classIds: string[];
  teacherIds: string[];
  allowTeacherEdit: boolean;
}

/* ================= ALL SETTINGS ================= */

export interface MiniQuizConfig {
  general: MiniQuizGeneral;
  timer: MiniQuizTimerSettings;
  scoring: MiniQuizScoringSettings;
  rules: MiniQuizRules;
  appearance: MiniQuizAppearanceSettings;
  sound: MiniQuizSoundSettings;
  rewards: MiniQuizRewardSettings;
  results: MiniQuizResultSettings;
  sharing: MiniQuizSharingSettings;
}

/* ================= ANSWER OPTIONS ================= */

export interface MiniQuizAnswerOption {
  id: string;
  text: string;
  image?: MiniQuizImage;
  audioUrl?: string;
  isCorrect: boolean;
}

/* ================= COMMON QUESTION ================= */

export interface MiniQuizQuestion {
  id: string;
  question: string;
  instruction?: string;

  image?: MiniQuizImage;
  audioUrl?: string;

  options: MiniQuizAnswerOption[];

  points?: number;
  explanation?: string;
}

/* ================= GAME CONTENT ================= */

export interface MiniQuizGameContent {
  questions: MiniQuizQuestion[];

  // Individual games can store additional content.
  gameData: Record<string, unknown>;
}

/* ================= SAVED MINI QUIZ ================= */

export interface MiniQuizRecord {
  schemaVersion: 1;

  id: string;
  gameType: MiniQuizGameType;

  settings: MiniQuizConfig;
  content: MiniQuizGameContent;

  status: "draft" | "published" | "archived";

  createdAt: string;
  updatedAt: string;
}

/* ================= PUPIL ANSWER ================= */

export interface MiniQuizPupilAnswer {
  itemId: string;

  selectedAnswer: string | string[] | null;

  status: "correct" | "wrong" | "skipped";

  pointsEarned: number;
  bonusPoints: number;
  penaltyPoints: number;

  timeTakenSeconds: number;
  attemptCount: number;

  answeredAt: string;
}

/* ================= PUPIL RESULT ================= */

export interface MiniQuizPupilResult {
  id: string;
  quizId: string;
  pupilId: string;
  pupilName: string;
  classId: string;

  gameType: MiniQuizGameType;

  totalItems: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;

  maximumPoints: number;
  basePoints: number;
  bonusPoints: number;
  penaltyPoints: number;
  totalPoints: number;

  accuracyPercentage: number;
  achievementPercentage: number;

  winningTargetPoints: number;
  won: boolean;

  stars: 0 | 1 | 2 | 3;

  timeTakenSeconds: number;
  remainingLives: number | null;

  attemptNumber: number;

  completionStatus:
    | "completed"
    | "time-up"
    | "no-lives"
    | "abandoned";

  answers: MiniQuizPupilAnswer[];

  startedAt: string;
  completedAt: string;
}

/* ================= DEFAULT FONT ================= */

export function createDefaultTextStyle(
  fontSize = 28
): MiniQuizTextStyle {
  return {
    language: "English",
    fontFamily: "Arial",
    fontSize,

    bold: false,
    italic: false,
    underline: false,

    color: "#1F2937",
    highlightColor: "transparent",

    alignment: "center",
    direction: "ltr",
  };
}

/* ================= DEFAULT IMAGE ================= */

export function createDefaultImage(
  src = ""
): MiniQuizImage {
  return {
    src,
    alt: "",

    width: 160,
    height: 160,

    lockAspectRatio: true,
    fit: "contain",

    alignment: "center",

    rotation: 0,
    borderRadius: 8,
  };
}

/* ================= DEFAULT SETTINGS ================= */

export function createDefaultMiniQuizConfig(): MiniQuizConfig {
  return {
    general: {
      title: "",
      subject: "English",
      level: "Year 1",
      className: "",
      description: "",
      instruction: "",
      difficulty: "easy",
    },

    timer: {
      mode: "unlimited",
      totalMinutes: 5,
      secondsPerQuestion: 30,
      countdown: true,
      warningSeconds: 10,
      allowPause: true,
    },

    scoring: {
      pointsPerCorrect: 10,
      wrongAnswerDeduction: 0,
      winningPercentage: 80,

      speedBonusEnabled: false,
      speedBonusPoints: 5,
      speedBonusWithinSeconds: 5,

      streakBonusEnabled: false,
      streakRequired: 3,
      streakBonusPoints: 10,

      preventDuplicatePoints: true,
    },

    rules: {
      unlimitedLives: true,
      numberOfLives: 3,

      shuffleQuestions: false,
      shuffleAnswers: true,

      allowReplay: true,
      unlimitedAttempts: true,
      maximumAttempts: 3,

      immediateFeedback: true,
      showCorrectAnswer: true,

      allowSkip: false,
      allowRetryQuestion: false,

      autoNextQuestion: true,
      nextQuestionDelayMs: 1200,
    },

    appearance: {
      theme: "default",

      backgroundType: "theme",
      backgroundColor: "#F3E8FF",
      backgroundImage: "",

      backgroundFit: "cover",
      backgroundOpacity: 100,
      backgroundBlur: 0,

      primaryColor: "#713DD8",
      secondaryColor: "#A855F7",

      titleStyle: {
        ...createDefaultTextStyle(36),
        bold: true,
      },

      instructionStyle: createDefaultTextStyle(20),

      questionStyle: {
        ...createDefaultTextStyle(28),
        bold: true,
      },

      answerStyle: createDefaultTextStyle(24),

      enableAnimations: true,
      reducedMotion: false,
      allowFullscreen: true,
    },

    sound: {
      backgroundMusicEnabled: false,
      backgroundMusicUrl: "",
      musicVolume: 30,

      soundEffectsEnabled: true,
      effectsVolume: 70,

      correctSound: true,
      wrongSound: true,
      countdownSound: true,
      movementSound: true,
      winningSound: true,
      gameOverSound: true,

      correctSoundUrl: "",
      wrongSoundUrl: "",
      winningSoundUrl: "",
      gameOverSoundUrl: "",

      allowPupilMute: true,
    },

    rewards: {
      enableStars: true,

      oneStarPercentage: 50,
      twoStarPercentage: 70,
      threeStarPercentage: 90,

      enableCelebration: true,
      enableConfetti: true,
      enableTrophy: true,

      winningMessage: "Congratulations! You Win!",
      tryAgainMessage: "Well done! Keep practising!",
    },

    results: {
      showTotalPoints: true,
      showAccuracy: true,
      showCorrectAnswers: true,
      showWrongAnswers: true,
      showSkippedAnswers: true,
      showCompletionTime: true,
      showStars: true,
      showAnswerReview: true,

      enableLeaderboard: false,
      leaderboardScope: "class",
      leaderboardScore: "best",
    },

    sharing: {
      visibility: "private",
      classIds: [],
      teacherIds: [],
      allowTeacherEdit: false,
    },
  };
}

/* ================= FONT LIBRARY ================= */

export const MINI_QUIZ_FONT_LIBRARY: Record<
  MiniQuizLanguage,
  string[]
> = {
  English: [
    "Arial",
    "Verdana",
    "Times New Roman",
    "Comic Sans MS",
    "Poppins",
    "Roboto",
  ],

  "Bahasa Melayu": [
    "Arial",
    "Verdana",
    "Times New Roman",
    "Poppins",
    "Roboto",
  ],

  Tamil: [
    "Noto Sans Tamil",
    "Noto Serif Tamil",
    "Latha",
    "Vijaya",
  ],

  Chinese: [
    "Noto Sans SC",
    "Noto Serif SC",
    "Microsoft YaHei",
    "SimSun",
  ],

  Hindi: [
    "Noto Sans Devanagari",
    "Noto Serif Devanagari",
    "Mangal",
  ],

  Jawi: [
    "Noto Naskh Arabic",
    "Noto Sans Arabic",
    "Amiri",
  ],

  Arabic: [
    "Noto Naskh Arabic",
    "Noto Sans Arabic",
    "Amiri",
  ],

  Others: [
    "Arial",
    "Noto Sans",
    "Noto Serif",
  ],
};

export const MINI_QUIZ_FONT_SIZES = [
  12, 14, 16, 18, 20, 22, 24, 26,
  28, 30, 32, 36, 40, 44, 48, 54,
  60, 64, 72, 80, 96,
];

/* ================= CREATE NEW RECORD ================= */

export function createMiniQuizRecord(
  gameType: MiniQuizGameType
): MiniQuizRecord {
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,

    id: crypto.randomUUID(),
    gameType,

    settings: createDefaultMiniQuizConfig(),

    content: {
      questions: [],
      gameData: {},
    },

    status: "draft",

    createdAt: now,
    updatedAt: now,
  };
}
