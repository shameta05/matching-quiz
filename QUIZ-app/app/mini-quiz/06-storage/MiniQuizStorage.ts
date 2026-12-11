
import type {
  MiniQuizGame,
} from "../02-game-selector/MiniQuizGameSelector";

import type {
  MiniQuizSettingsData,
} from "../01-settings/MiniQuizSettings";

const STORAGE_KEY = "eduvels_mini_quizzes_v1";

export type MiniQuizStatus =
  | "draft"
  | "published";

export type MiniQuizRecord = {
  id: string;
  gameId: MiniQuizGame["id"];
  gameName: string;
  settings: MiniQuizSettingsData;
  gameData: Record<string, unknown>;
  status: MiniQuizStatus;
  createdAt: string;
  updatedAt: string;
};

export type StorageResult = {
  success: boolean;
  message: string;
};

function readStorage(): MiniQuizRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(
    STORAGE_KEY
  );

  if (!raw) return [];

  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error(
      "Invalid Mini Quiz storage data."
    );
  }

  return parsed as MiniQuizRecord[];
}

function writeStorage(
  quizzes: MiniQuizRecord[]
): StorageResult {
  try {
    if (typeof window === "undefined") {
      return {
        success: false,
        message: "Storage is unavailable.",
      };
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(quizzes)
    );

    return {
      success: true,
      message: "Mini Quiz saved successfully.",
    };
  } catch (error) {
    console.error(
      "Mini Quiz storage error:",
      error
    );

    return {
      success: false,
      message:
        "Unable to save. Browser storage may be full or unavailable.",
    };
  }
}

// GET ALL SAVED MINI QUIZZES

export function getMiniQuizzes():
  MiniQuizRecord[] {
  return readStorage().sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime()
  );
}

// GET ONE MINI QUIZ

export function getMiniQuiz(
  quizId: string
): MiniQuizRecord | null {
  return (
    readStorage().find(
      (quiz) => quiz.id === quizId
    ) ?? null
  );
}

// CREATE NEW MINI QUIZ

export function createMiniQuiz(
  game: MiniQuizGame,
  settings: MiniQuizSettingsData
): MiniQuizRecord {
  const now = new Date().toISOString();

  const quiz: MiniQuizRecord = {
    id: `mini-${crypto.randomUUID()}`,
    gameId: game.id,
    gameName: game.name,
    settings: { ...settings },
    gameData: {},
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };

  const result = saveMiniQuiz(quiz);

  if (!result.success) {
    throw new Error(result.message);
  }

  return quiz;
}

// SAVE OR UPDATE MINI QUIZ

export function saveMiniQuiz(
  quiz: MiniQuizRecord
): StorageResult {
  try {
    const quizzes = readStorage();

    const index = quizzes.findIndex(
      (item) => item.id === quiz.id
    );

    const updatedQuiz: MiniQuizRecord = {
      ...quiz,
      updatedAt: new Date().toISOString(),
    };

    if (index >= 0) {
      quizzes[index] = updatedQuiz;
    } else {
      quizzes.push(updatedQuiz);
    }

    return writeStorage(quizzes);
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to save Mini Quiz.",
    };
  }
}

// UPDATE SETTINGS ONLY

export function updateMiniQuizSettings(
  quizId: string,
  settings: MiniQuizSettingsData
): StorageResult {
  try {
    const quiz = getMiniQuiz(quizId);

    if (!quiz) {
      return {
        success: false,
        message: "Mini Quiz not found.",
      };
    }

    return saveMiniQuiz({
      ...quiz,
      settings: { ...settings },
    });
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to update settings.",
    };
  }
}

// SAVE GAME QUESTIONS AND CONTENT

export function saveMiniQuizGameData(
  quizId: string,
  gameData: Record<string, unknown>
): StorageResult {
  try {
    const quiz = getMiniQuiz(quizId);

    if (!quiz) {
      return {
        success: false,
        message: "Mini Quiz not found.",
      };
    }

    return saveMiniQuiz({
      ...quiz,
      gameData: {
        ...quiz.gameData,
        ...gameData,
      },
    });
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to save game content.",
    };
  }
}

// UPDATE QUIZ STATUS

export function updateMiniQuizStatus(
  quizId: string,
  status: MiniQuizStatus
): StorageResult {
  try {
    const quiz = getMiniQuiz(quizId);

    if (!quiz) {
      return {
        success: false,
        message: "Mini Quiz not found.",
      };
    }

    return saveMiniQuiz({
      ...quiz,
      status,
    });
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to update quiz status.",
    };
  }
}

// DUPLICATE MINI QUIZ

export function duplicateMiniQuiz(
  quizId: string
): MiniQuizRecord {
  const original = getMiniQuiz(quizId);

  if (!original) {
    throw new Error("Mini Quiz not found.");
  }

  const now = new Date().toISOString();

  const copy: MiniQuizRecord = {
    ...JSON.parse(JSON.stringify(original)),
    id: `mini-${crypto.randomUUID()}`,
    settings: {
      ...original.settings,
      title: `${original.settings.title} (Copy)`,
    },
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };

  const result = saveMiniQuiz(copy);

  if (!result.success) {
    throw new Error(result.message);
  }

  return copy;
}

// DELETE MINI QUIZ

export function deleteMiniQuiz(
  quizId: string
): StorageResult {
  try {
    const quizzes = readStorage();

    const remaining = quizzes.filter(
      (quiz) => quiz.id !== quizId
    );

    if (remaining.length === quizzes.length) {
      return {
        success: false,
        message: "Mini Quiz not found.",
      };
    }

    const result = writeStorage(remaining);

    return {
      success: result.success,
      message: result.success
        ? "Mini Quiz deleted successfully."
        : result.message,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Unable to delete Mini Quiz.",
    };
  }
}

// EXPORT MINI QUIZ BACKUP

export function exportMiniQuizBackup(): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      quizzes: readStorage(),
    },
    null,
    2
  );
}
