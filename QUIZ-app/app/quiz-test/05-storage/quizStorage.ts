
"use client";

const DB_NAME = "EduvelsQuizDB";
const DB_VERSION = 1;
const STORE_NAME = "quizzes";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

// SAVE DATA

export async function saveQuizData<T>(
  key: string,
  data: T
): Promise<void> {
  const db = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(
        STORE_NAME,
        "readwrite"
      );

      transaction.objectStore(STORE_NAME).put(data, key);

      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error || new Error("Save aborted"));
      };
    });
  } finally {
    db.close();
  }
}

// LOAD DATA

export async function loadQuizData<T>(
  key: string
): Promise<T | null> {
  const db = await openDatabase();

  try {
    return await new Promise<T | null>((resolve, reject) => {
      const transaction = db.transaction(
        STORE_NAME,
        "readonly"
      );

      const request = transaction
        .objectStore(STORE_NAME)
        .get(key);

      request.onsuccess = () => {
        resolve((request.result as T) ?? null);
      };

      request.onerror = () => {
        reject(request.error);
      };

      transaction.onabort = () => {
        reject(transaction.error || new Error("Load aborted"));
      };
    });
  } finally {
    db.close();
  }
}

// DELETE DATA

export async function deleteQuizData(
  key: string
): Promise<void> {
  const db = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(
        STORE_NAME,
        "readwrite"
      );

      transaction.objectStore(STORE_NAME).delete(key);

      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error || new Error("Delete aborted"));
      };
    });
  } finally {
    db.close();
  }
}

// MIGRATE PREVIOUS SAVED DATA

export async function migrateQuizData<T>(
  key: string
): Promise<T | null> {
  const existing = await loadQuizData<T>(key);

  if (existing !== null) {
    return existing;
  }

  const oldData = localStorage.getItem(key);

  if (oldData === null) {
    return null;
  }

  const parsed = JSON.parse(oldData) as T;

  await saveQuizData(key, parsed);

  return parsed;
}
