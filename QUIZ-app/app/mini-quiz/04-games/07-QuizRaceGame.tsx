
"use client";
import { showMiniQuizSaved } from "./MiniQuizSavedPopup";


import { useState, useEffect, useRef } from "react";

type RaceTheme =
  | "car"
  | "running"
  | "space"
  | "boat"
  | "animal"
  | "bicycle";

type QuestionType =
  | "mcq"
  | "truefalse"
  | "multiple"
  | "fill"
  | "rearrange";

type Arrangement = "Horizontal" | "Vertical" | "Grid";

type Answer = {
  id: string;
  text: string;
  image: string;
  correct: boolean;
};

type Question = {
  id: string;
  type: QuestionType;
  text: string;
  image: string;
  answers: Answer[];
  expected: string;
  marks: number;
  arrangement: Arrangement;
};

type Settings = {
  title: string;
  theme: RaceTheme;
  mode: "single" | "computer";
  difficulty: "easy" | "medium" | "hard";
  time: number;
  sound: boolean;
  celebration: boolean;
};

type RaceData = {
  settings: Settings;
  questions: Question[];
};

type Props = {
  quizId?: string;
  initialData?: RaceData;
  onSave?: (data: RaceData) => void | Promise<void>;
};

const THEMES = {
  car: {
    name: "Car Race",
    player: "🏎️",
    opponent: "🚙",
    background: "#86BC65",
    track: "#414651",
    finish: "🏁",
  },
  running: {
    name: "Running Race",
    player: "🏃",
    opponent: "🏃‍♀️",
    background: "#86BC65",
    track: "#B45339",
    finish: "🏁",
  },
  space: {
    name: "Space Race",
    player: "🚀",
    opponent: "🛸",
    background: "#111827",
    track: "#312E81",
    finish: "🪐",
  },
  boat: {
    name: "Boat Race",
    player: "🚤",
    opponent: "⛵",
    background: "#38BDF8",
    track: "#0369A1",
    finish: "🏁",
  },
  animal: {
    name: "Animal Race",
    player: "🐇",
    opponent: "🐢",
    background: "#84CC16",
    track: "#A16207",
    finish: "🏁",
  },
  bicycle: {
    name: "Bicycle Race",
    player: "🚴",
    opponent: "🚴‍♀️",
    background: "#86BC65",
    track: "#475569",
    finish: "🏁",
  },
};

const uid = () => crypto.randomUUID();

const normalize = (text: string) =>
  text.trim().toLowerCase().replace(/\s+/g, " ");

const newAnswer = (text = "", correct = false): Answer => ({
  id: uid(),
  text,
  image: "",
  correct,
});

function newQuestion(type: QuestionType = "mcq"): Question {
  return {
    id: uid(),
    type,
    text: "",
    image: "",
    answers:
      type === "truefalse"
        ? [newAnswer("True", true), newAnswer("False")]
        : [
            newAnswer("", true),
            newAnswer(),
            newAnswer(),
            newAnswer(),
          ],
    expected: "",
    marks: 1,
    arrangement: "Grid",
  };
}

const DEFAULT_SETTINGS: Settings = {
  title: "Let's Race!",
  theme: "car",
  mode: "computer",
  difficulty: "easy",
  time: 20,
  sound: true,
  celebration: true,
};

const field =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-purple-500";

const purpleButton =
  "rounded-lg bg-purple-600 px-4 py-2 font-semibold text-white hover:bg-purple-700 disabled:opacity-40";

const outlineButton =
  "rounded-lg border border-purple-300 px-4 py-2 font-medium text-purple-700 hover:bg-purple-50";

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/* =========================================
   REUSABLE IMAGE UPLOAD AND PREVIEW
========================================= */

function ImageUpload({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState("");

  function upload(file?: File) {
    if (!file) return;

    setError("");

    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type
      )
    ) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Maximum image size is 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      onChange(String(reader.result));
    };

    reader.onerror = () => {
      setError("Unable to read the image.");
    };

    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {value ? (
        <div className="relative inline-flex max-w-full overflow-hidden rounded-xl border border-purple-200 bg-transparent">
          <img
            src={value}
            alt="Uploaded preview"
            className={`block h-auto max-w-full object-contain ${
              compact ? "max-h-28" : "max-h-64"
            }`}
          />

          <div className="absolute right-2 top-2 flex gap-1">
            <button
              type="button"
              title="Replace image"
              onClick={() => inputRef.current?.click()}
              className="rounded-md bg-white/95 px-2 py-1 text-xs text-purple-700 shadow"
            >
              Replace
            </button>

            <button
              type="button"
              title="Remove image"
              onClick={() => onChange("")}
              className="rounded-md bg-red-500 px-2 py-1 text-xs text-white shadow"
            >
              ✕
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-200 bg-purple-50 text-purple-600 hover:bg-purple-100 ${
            compact
              ? "px-3 py-2 text-xs"
              : "w-full flex-col py-6 text-sm"
          }`}
        >
          <span className={compact ? "text-lg" : "text-3xl"}>
            🖼️
          </span>

          <span>
            {compact ? "Image" : "Upload Question Image"}
          </span>

          {!compact && (
            <span className="text-xs text-gray-400">
              JPG, PNG, WEBP · Optional
            </span>
          )}
        </button>
      )}

      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

/* =========================================
   RACE TRACK
========================================= */

function RaceTrack({
  settings,
  playerProgress,
  computerProgress,
}: {
  settings: Settings;
  playerProgress: number;
  computerProgress: number;
}) {
  const theme = THEMES[settings.theme];

  const lanes = [
    {
      name: "YOU",
      icon: theme.player,
      progress: playerProgress,
    },
    ...(settings.mode === "computer"
      ? [
          {
            name: "COMPUTER",
            icon: theme.opponent,
            progress: computerProgress,
          },
        ]
      : []),
  ];

  return (
    <div
      className="overflow-hidden rounded-2xl p-3 shadow-inner sm:p-5"
      style={{ backgroundColor: theme.background }}
    >
      <div className="mb-3 flex justify-between text-sm font-bold text-white">
        <span>START</span>
        <span>FINISH {theme.finish}</span>
      </div>

      <div
        className="overflow-hidden rounded-xl"
        style={{ backgroundColor: theme.track }}
      >
        {lanes.map((lane, index) => (
          <div
            key={lane.name}
            className={`relative h-24 overflow-hidden ${
              index > 0 ? "border-t-2 border-dashed border-white/70" : ""
            }`}
          >
            <span className="absolute left-3 top-2 z-10 text-xs font-bold text-white">
              {lane.name}
            </span>

            <div
              className="absolute inset-y-0 right-0 w-5"
              style={{
                backgroundImage:
                  "conic-gradient(white 25%, #111 0 50%, white 0 75%, #111 0)",
                backgroundSize: "16px 16px",
              }}
            />

            <div className="absolute bottom-3 left-2 right-8 top-7">
              <div
                className="absolute flex h-12 w-12 items-center justify-center text-4xl transition-all duration-700 ease-out"
                style={{
                  left: `calc(${Math.min(100, lane.progress)}% - ${Math.min(
                    48,
                    lane.progress * 0.48
                  )}px)`,
                }}
              >
                {lane.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/40">
        <div
          className="h-full rounded-full bg-yellow-300 transition-all duration-700"
          style={{ width: `${playerProgress}%` }}
        />
      </div>
    </div>
  );
}

/* =========================================
   MAIN QUIZ COMPONENT
========================================= */

export default function QuizRaceGame({
  quizId = "default",
  initialData,
  onSave,
}: Props) {
  const storageKey = `eduvels-quiz-race-${quizId}`;

  const [settings, setSettings] = useState<Settings>(
    initialData?.settings ?? DEFAULT_SETTINGS
  );

  const [questions, setQuestions] = useState<Question[]>(
    initialData?.questions ?? []
  );

  const [view, setView] = useState<"teacher" | "pupil">("teacher");

  const [ready, setReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Not saved");

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [computerProgress, setComputerProgress] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [tiles, setTiles] = useState<{ id: string; text: string }[]>([]);
  const [ordered, setOrdered] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<
    "correct" | "wrong" | "timeout" | null
  >(null);

  const [timeLeft, setTimeLeft] = useState(settings.time);
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("");

  const answeredRef = useRef(false);

  const question = questions[index];

  const totalMarks = questions.reduce(
    (total, q) => total + q.marks,
    0
  );

  const playerProgress = questions.length
    ? (correctCount / questions.length) * 100
    : 0;

  /* LOAD SAVED QUIZ */

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const data: RaceData = JSON.parse(saved);

        setSettings(data.settings);
        setQuestions(data.questions);
        setSaveStatus("Saved");
      } else {
        setSettings(initialData?.settings ?? DEFAULT_SETTINGS);
        setQuestions(initialData?.questions ?? [newQuestion()]);
        setSaveStatus("Not saved");
      }
    } catch {
      setQuestions(initialData?.questions ?? [newQuestion()]);
      setSaveStatus("Unable to load saved quiz");
    }

    setReady(true);
  }, [storageKey]);

  function updateSettings<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    setSettings((old) => ({ ...old, [key]: value }));
    setSaveStatus("Unsaved changes");
  }

  function updateQuestion(id: string, changes: Partial<Question>) {
    setQuestions((old) =>
      old.map((q) => (q.id === id ? { ...q, ...changes } : q))
    );

    setSaveStatus("Unsaved changes");
  }

  function updateAnswer(
    questionId: string,
    answerId: string,
    changes: Partial<Answer>
  ) {
    setQuestions((old) =>
      old.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: q.answers.map((a) =>
                a.id === answerId ? { ...a, ...changes } : a
              ),
            }
          : q
      )
    );

    setSaveStatus("Unsaved changes");
  }

  function markCorrect(q: Question, answerId: string) {
    updateQuestion(q.id, {
      answers: q.answers.map((a) => ({
        ...a,
        correct:
          q.type === "multiple"
            ? a.id === answerId
              ? !a.correct
              : a.correct
            : a.id === answerId,
      })),
    });
  }

  function validate(): boolean {
    if (!questions.length) {
      setMessage("Please add at least one question.");
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];

      if (!q.text.trim() && !q.image) {
        setMessage(`Question ${i + 1}: Enter a question or image.`);
        return false;
      }

      if (!Number.isFinite(q.marks) || q.marks < 1) {
        setMessage(`Question ${i + 1}: Enter valid marks.`);
        return false;
      }

      if (q.type === "fill" || q.type === "rearrange") {
        if (!q.expected.trim()) {
          setMessage(`Question ${i + 1}: Enter the correct answer.`);
          return false;
        }
      } else {
        if (q.answers.length < 2) {
          setMessage(`Question ${i + 1}: Add at least two answers.`);
          return false;
        }

        if (q.answers.some((a) => !a.text.trim() && !a.image)) {
          setMessage(`Question ${i + 1}: Complete all answer options.`);
          return false;
        }

        const correct = q.answers.filter((a) => a.correct).length;

        if (
          (q.type === "multiple" && correct < 2) ||
          (q.type !== "multiple" && correct !== 1)
        ) {
          setMessage(`Question ${i + 1}: Select valid correct answers.`);
          return false;
        }
      }
    }

    setMessage("");
    return true;
  }

  async function saveQuiz() {
    if (!validate()) return;

    setSaveStatus("Saving...");

    try {
      const data = { settings, questions };

      localStorage.setItem(storageKey, JSON.stringify(data));

      if (onSave) await onSave(data);

      setSaveStatus("Saved ✓");showMiniQuizSaved();;
    } catch {
      setSaveStatus("Save failed");
      setMessage(
        "Unable to save. Image storage may be full or the save service may be unavailable."
      );
    }
  }

  /* GAME SOUND */

  function playSound(correct: boolean) {
    if (!settings.sound) return;

    try {
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = correct ? 880 : 220;

      gain.gain.value = 0.08;

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.start();
      oscillator.stop(audio.currentTime + 0.2);

      oscillator.onended = () => {
        void audio.close();
      };
    } catch {
      // Sound is optional.
    }
  }

  function prepareQuestion(position: number) {
    setSelected([]);
    setTyped("");
    setOrdered([]);
    setFeedback(null);
    setTimeLeft(settings.time);

    answeredRef.current = false;

    const q = questions[position];

    setTiles(
      q?.type === "rearrange"
        ? shuffle(
            (q.expected.match(/\w+|[^\s]/gu) ?? []).map(
              (text) => ({ id: uid(), text })
            )
          )
        : []
    );
  }

  function startRace() {
    if (!validate()) return;

    setIndex(0);
    setScore(0);
    setCorrectCount(0);
    setComputerProgress(0);
    setFinished(false);
    setStarted(true);

    prepareQuestion(0);
  }

  function submitAnswer(timeout = false, answerIds = selected) {
    if (!question || answeredRef.current) return;

    answeredRef.current = true;

    let correct = false;

    if (!timeout) {
      if (question.type === "fill") {
        correct =
          normalize(typed) === normalize(question.expected);
      } else if (question.type === "rearrange") {
        const answer = ordered
          .map((id) => tiles.find((t) => t.id === id)?.text ?? "")
          .join(" ")
          .replace(/\s+([.,!?;:])/g, "$1");

        correct =
          normalize(answer) === normalize(question.expected);
      } else {
        const expected = question.answers
          .filter((a) => a.correct)
          .map((a) => a.id);

        correct =
          answerIds.length === expected.length &&
          expected.every((id) => answerIds.includes(id));
      }
    }

    setFeedback(timeout ? "timeout" : correct ? "correct" : "wrong");

    if (correct) {
      setCorrectCount((old) => old + 1);
      setScore((old) => old + question.marks);
    }

    const difficulty = {
      easy: 0.5,
      medium: 0.75,
      hard: 1,
    }[settings.difficulty];

    if (settings.mode === "computer") {
      setComputerProgress((old) =>
        Math.min(
          100,
          old +
            ((timeout ? 1 : difficulty) / questions.length) * 100
        )
      );
    }

    playSound(correct);
  }

  /* COUNTDOWN TIMER */

  useEffect(() => {
    if (
      view !== "pupil" ||
      !started ||
      finished ||
      feedback ||
      settings.time === 0
    ) {
      return;
    }

    if (timeLeft <= 0) {
      submitAnswer(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setTimeLeft((old) => Math.max(0, old - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [timeLeft, view, started, finished, feedback, settings.time]);

  function nextQuestion() {
    if (!feedback) return;

    if (index >= questions.length - 1) {
      setFinished(true);
      return;
    }

    setIndex(index + 1);
    prepareQuestion(index + 1);
  }

  function chooseAnswer(id: string) {
    if (feedback || answeredRef.current) return;

    if (question.type === "multiple") {
      setSelected((old) =>
        old.includes(id)
          ? old.filter((item) => item !== id)
          : [...old, id]
      );
    } else {
      setSelected([id]);
      submitAnswer(false, [id]);
    }
  }

  if (!ready) {
    return <div className="p-6">Loading Quiz Race Game...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4 text-gray-800">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-200 bg-white p-4">
        <div>
          <h1 className="text-xl font-bold text-purple-700">
            🏎️ Quiz Race Game
          </h1>

          <p className="text-xs text-gray-500">
            EDUVELS · Mini Quiz 07
          </p>
        </div>

        <div className="flex rounded-lg bg-purple-50 p-1">
          {(["teacher", "pupil"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                if (mode === "pupil" && !validate()) return;

                setView(mode);
                setStarted(false);
                setFinished(false);
              }}
              className={`rounded-md px-4 py-2 text-sm font-semibold ${
                view === mode
                  ? "bg-purple-600 text-white"
                  : "text-purple-700"
              }`}
            >
              {mode === "teacher" ? "Teacher View" : "Pupil View"}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {message}
        </div>
      )}

      {/* =====================================
          TEACHER VIEW
      ====================================== */}

      {view === "teacher" && (
        <>
          <section className="space-y-4 rounded-2xl border border-purple-200 bg-purple-50 p-5">
            <h2 className="font-bold text-purple-700">
              ⚙ Game Settings
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span>Game Title</span>

                <input
                  className={field}
                  value={settings.title}
                  onChange={(e) =>
                    updateSettings("title", e.target.value)
                  }
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Race Theme</span>

                <select
                  className={field}
                  value={settings.theme}
                  onChange={(e) =>
                    updateSettings("theme", e.target.value as RaceTheme)
                  }
                >
                  {Object.entries(THEMES).map(([key, theme]) => (
                    <option key={key} value={key}>
                      {theme.player} {theme.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span>Playing Mode</span>

                <select
                  className={field}
                  value={settings.mode}
                  onChange={(e) =>
                    updateSettings(
                      "mode",
                      e.target.value as Settings["mode"]
                    )
                  }
                >
                  <option value="single">Single Player</option>
                  <option value="computer">Against Computer</option>
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span>Difficulty</span>

                <select
                  className={field}
                  value={settings.difficulty}
                  onChange={(e) =>
                    updateSettings(
                      "difficulty",
                      e.target.value as Settings["difficulty"]
                    )
                  }
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span>Time per Question</span>

                <select
                  className={field}
                  value={settings.time}
                  onChange={(e) =>
                    updateSettings("time", Number(e.target.value))
                  }
                >
                  <option value={0}>No time limit</option>
                  <option value={10}>10 seconds</option>
                  <option value={20}>20 seconds</option>
                  <option value={30}>30 seconds</option>
                  <option value={60}>60 seconds</option>
                </select>
              </label>

              <div className="space-y-3 self-center text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.sound}
                    onChange={(e) =>
                      updateSettings("sound", e.target.checked)
                    }
                    className="accent-purple-600"
                  />
                  Enable sound effects
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.celebration}
                    onChange={(e) =>
                      updateSettings("celebration", e.target.checked)
                    }
                    className="accent-purple-600"
                  />
                  Enable celebration
                </label>
              </div>
            </div>

            <RaceTrack
              settings={settings}
              playerProgress={25}
              computerProgress={15}
            />
          </section>

          {/* QUESTION EDITOR */}

          {questions.map((q, qi) => (
            <section
              key={q.id}
              className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-purple-700">
                  Question {qi + 1}
                </h3>

                <button
                  onClick={() => {
                    setQuestions((old) =>
                      old.filter((item) => item.id !== q.id)
                    );
                    setSaveStatus("Unsaved changes");
                  }}
                  className="rounded-lg bg-red-50 px-3 py-1 text-sm text-red-600"
                >
                  Delete
                </button>
              </div>

              <select
                className={field}
                value={q.type}
                onChange={(e) => {
                  const replacement = newQuestion(
                    e.target.value as QuestionType
                  );

                  updateQuestion(q.id, {
                    type: replacement.type,
                    answers: replacement.answers,
                    expected: "",
                  });
                }}
              >
                <option value="mcq">Multiple Choice</option>
                <option value="truefalse">True / False</option>
                <option value="multiple">Multiple Select</option>
                <option value="fill">Fill in the Blanks</option>
                <option value="rearrange">Rearrange</option>
              </select>

              <textarea
                className={field}
                rows={2}
                placeholder="Type your question here..."
                value={q.text}
                onChange={(e) =>
                  updateQuestion(q.id, { text: e.target.value })
                }
              />

              <ImageUpload
                value={q.image}
                onChange={(image) =>
                  updateQuestion(q.id, { image })
                }
              />

              {q.type === "fill" || q.type === "rearrange" ? (
                <div className="space-y-2 rounded-xl bg-purple-50 p-3">
                  <label className="text-sm font-medium">
                    Correct Answer
                  </label>

                  <input
                    className={field}
                    value={q.expected}
                    placeholder={
                      q.type === "fill"
                        ? "Enter missing word"
                        : "I brush my teeth."
                    }
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        expected: e.target.value,
                      })
                    }
                  />

                  <p className="text-xs text-gray-500">
                    {q.type === "fill"
                      ? "Pupils type the missing answer."
                      : "Words and punctuation will be shuffled automatically."}
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-500">
                    Select the correct answer.
                  </p>

                  {q.answers.map((answer, ai) => (
                    <div
                      key={answer.id}
                      className={`space-y-2 rounded-xl border p-3 ${
                        answer.correct
                          ? "border-green-300 bg-green-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type={
                            q.type === "multiple"
                              ? "checkbox"
                              : "radio"
                          }
                          name={`correct-${q.id}`}
                          checked={answer.correct}
                          onChange={() =>
                            markCorrect(q, answer.id)
                          }
                          className="h-4 w-4 accent-green-600"
                        />

                        {q.type === "mcq" && (
                          <span className="font-semibold">
                            {String.fromCharCode(65 + ai)}.
                          </span>
                        )}

                        <input
                          className={field}
                          value={answer.text}
                          placeholder="Answer text"
                          onChange={(e) =>
                            updateAnswer(q.id, answer.id, {
                              text: e.target.value,
                            })
                          }
                        />

                        {q.type !== "truefalse" && (
                          <button
                            title="Remove answer"
                            onClick={() =>
                              updateQuestion(q.id, {
                                answers: q.answers.filter(
                                  (a) => a.id !== answer.id
                                ),
                              })
                            }
                            className="px-2 text-red-500"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <ImageUpload
                        compact
                        value={answer.image}
                        onChange={(image) =>
                          updateAnswer(q.id, answer.id, { image })
                        }
                      />
                    </div>
                  ))}

                  {q.type !== "truefalse" && q.answers.length < 8 && (
                    <button
                      className={outlineButton}
                      onClick={() =>
                        updateQuestion(q.id, {
                          answers: [...q.answers, newAnswer()],
                        })
                      }
                    >
                      + Add Answer
                    </button>
                  )}
                </>
              )}

              {/* STANDARD BOTTOM SETTINGS */}

              <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-3">
                {q.type !== "fill" && q.type !== "rearrange" && (
                  <label className="space-y-1 text-xs">
                    <span>Answer Arrangement</span>

                    <select
                      className={field}
                      value={q.arrangement}
                      onChange={(e) =>
                        updateQuestion(q.id, {
                          arrangement: e.target.value as Arrangement,
                        })
                      }
                    >
                      <option>Horizontal</option>
                      <option>Vertical</option>
                      <option>Grid</option>
                    </select>
                  </label>
                )}

                <label className="ml-auto w-20 space-y-1 text-xs">
                  <span>Marks</span>

                  <input
                    className={field}
                    type="number"
                    min={1}
                    value={q.marks}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        marks: Math.max(1, Number(e.target.value)),
                      })
                    }
                  />
                </label>
              </div>
            </section>
          ))}

          <button
            onClick={() => {
              setQuestions((old) => [...old, newQuestion()]);
              setSaveStatus("Unsaved changes");
            }}
            className="w-full rounded-xl border-2 border-dashed border-purple-300 py-4 font-semibold text-purple-600 hover:bg-purple-50"
          >
            + Add Question
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
            <div>
              <p className="text-sm font-semibold">
                {questions.length} Questions · {totalMarks} Marks
              </p>

              <p
                className={`text-xs ${
                  saveStatus.startsWith("Saved")
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                {saveStatus}
              </p>
            </div>

            <button
              className={purpleButton}
              onClick={saveQuiz}
              disabled={saveStatus === "Saving..."}
            >
              Save Quiz
            </button>
          </div>
        </>
      )}

      {/* =====================================
          PUPIL VIEW
      ====================================== */}

      {view === "pupil" && (
        <section className="space-y-5 rounded-2xl border border-purple-200 bg-white p-4 sm:p-6">
          <div className="rounded-xl bg-purple-700 p-5 text-center text-white">
            <h2 className="text-2xl font-bold">
              {THEMES[settings.theme].player} {settings.title}
            </h2>

            <p className="mt-1 text-sm text-purple-200">
              {THEMES[settings.theme].name}
            </p>
          </div>

          {!started ? (
            <div className="space-y-5 text-center">
              <RaceTrack
                settings={settings}
                playerProgress={0}
                computerProgress={0}
              />

              <h3 className="text-xl font-bold text-purple-700">
                Ready to Race?
              </h3>

              <p className="text-sm text-gray-500">
                Answer correctly to move towards the finish line.
              </p>

              <div className="flex justify-center gap-5 text-sm">
                <span>{questions.length} Questions</span>
                <span>{totalMarks} Marks</span>
              </div>

              <button
                onClick={startRace}
                className={`${purpleButton} w-full py-4 text-lg`}
              >
                🏁 Start Race
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
                <span>
                  Question {index + 1}/{questions.length}
                </span>

                <span className="text-purple-700">
                  ⭐ {score}/{totalMarks}
                </span>

                {settings.time > 0 && !finished && (
                  <span
                    className={`rounded-lg px-3 py-1 ${
                      timeLeft <= 5
                        ? "bg-red-100 text-red-600"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    ⏱ {timeLeft}s
                  </span>
                )}
              </div>

              <RaceTrack
                settings={settings}
                playerProgress={playerProgress}
                computerProgress={computerProgress}
              />

              {finished ? (
                <div className="space-y-4 rounded-2xl bg-purple-50 p-6 text-center">
                  <div
                    className={`text-6xl ${
                      settings.celebration ? "animate-bounce" : ""
                    }`}
                  >
                    {settings.mode === "single"
                      ? playerProgress === 100
                        ? "🏆"
                        : "🏁"
                      : playerProgress > computerProgress
                      ? "🏆"
                      : "🏁"}
                  </div>

                  <h2 className="text-2xl font-bold text-purple-700">
                    {settings.mode === "single"
                      ? playerProgress === 100
                        ? "You reached the finish line!"
                        : "Quiz completed!"
                      : playerProgress > computerProgress
                      ? "You Win!"
                      : Math.abs(playerProgress - computerProgress) < 0.001
                      ? "It's a Draw!"
                      : "Race Completed!"}
                  </h2>

                  <p className="text-4xl font-bold text-purple-700">
                    {score}/{totalMarks}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-green-100 p-4 text-green-700">
                      <p className="text-2xl font-bold">
                        {correctCount}
                      </p>
                      Correct
                    </div>

                    <div className="rounded-xl bg-red-100 p-4 text-red-700">
                      <p className="text-2xl font-bold">
                        {questions.length - correctCount}
                      </p>
                      Incorrect / Unanswered
                    </div>
                  </div>

                  <button
                    className={`${purpleButton} w-full`}
                    onClick={startRace}
                  >
                    Play Again
                  </button>
                </div>
              ) : question && (
                <div className="space-y-5 rounded-2xl border border-purple-200 p-5">
                  <h3 className="text-center text-xl font-bold">
                    {index + 1}. {question.text}
                  </h3>

                  {question.image && (
                    <img
                      src={question.image}
                      alt="Question"
                      className="mx-auto block h-auto max-h-64 max-w-full rounded-lg object-contain"
                    />
                  )}

                  {/* FILL IN THE BLANKS */}

                  {question.type === "fill" && (
                    <input
                      className={`${field} text-center text-lg`}
                      value={typed}
                      disabled={!!feedback}
                      placeholder="Type your answer"
                      onChange={(e) => setTyped(e.target.value)}
                    />
                  )}

                  {/* REARRANGE */}

                  {question.type === "rearrange" && (
                    <>
                      <div className="flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-300 bg-purple-50 p-3">
                        {ordered.length === 0 && (
                          <span className="text-sm text-gray-400">
                            Select words in the correct order.
                          </span>
                        )}

                        {ordered.map((id) => (
                          <button
                            key={id}
                            disabled={!!feedback}
                            onClick={() =>
                              setOrdered((old) =>
                                old.filter((item) => item !== id)
                              )
                            }
                            className="rounded-lg bg-purple-600 px-4 py-2 font-semibold text-white"
                          >
                            {tiles.find((t) => t.id === id)?.text}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap justify-center gap-2">
                        {tiles
                          .filter((t) => !ordered.includes(t.id))
                          .map((tile) => (
                            <button
                              key={tile.id}
                              disabled={!!feedback}
                              onClick={() =>
                                setOrdered((old) => [...old, tile.id])
                              }
                              className="rounded-lg border border-purple-300 bg-white px-4 py-2 font-semibold text-purple-700"
                            >
                              {tile.text}
                            </button>
                          ))}
                      </div>
                    </>
                  )}

                  {/* CHOICE QUESTIONS */}

                  {["mcq", "multiple", "truefalse"].includes(
                    question.type
                  ) && (
                    <div
                      className={
                        question.arrangement === "Vertical"
                          ? "grid grid-cols-1 gap-3"
                          : question.arrangement === "Horizontal"
                          ? "flex flex-wrap justify-center gap-3"
                          : "grid grid-cols-2 gap-3"
                      }
                    >
                      {question.answers.map((answer) => {
                        const isSelected = selected.includes(answer.id);

                        return (
                          <button
                            key={answer.id}
                            disabled={!!feedback}
                            onClick={() => chooseAnswer(answer.id)}
                            className={`flex min-h-16 flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 font-semibold transition-colors ${
                              feedback && answer.correct
                                ? "border-green-500 bg-green-100 text-green-700"
                                : feedback && isSelected
                                ? "border-red-500 bg-red-100 text-red-700"
                                : isSelected
                                ? "border-purple-600 bg-purple-100"
                                : "border-purple-200 bg-white hover:bg-purple-50"
                            }`}
                          >
                            {answer.image && (
                              <img
                                src={answer.image}
                                alt={answer.text || "Answer option"}
                                className="block h-auto max-h-36 max-w-full rounded-md object-contain"
                              />
                            )}

                            {answer.text && (
                              <span className="text-center">
                                {answer.text}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!feedback &&
                    ["multiple", "fill", "rearrange"].includes(
                      question.type
                    ) && (
                      <button
                        className={`${purpleButton} w-full`}
                        disabled={
                          question.type === "multiple"
                            ? selected.length === 0
                            : question.type === "fill"
                            ? !typed.trim()
                            : ordered.length !== tiles.length
                        }
                        onClick={() => submitAnswer()}
                      >
                        Check Answer
                      </button>
                    )}

                  {feedback && (
                    <>
                      <div
                        className={`rounded-xl p-4 text-center font-semibold ${
                          feedback === "correct"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {feedback === "correct"
                          ? "✓ Correct! Move forward!"
                          : feedback === "timeout"
                          ? "⏱ Time is up!"
                          : "✕ Incorrect. Keep going!"}

                        {feedback !== "correct" &&
                          ["fill", "rearrange"].includes(question.type) && (
                            <p className="mt-2 text-sm">
                              Correct answer: {question.expected}
                            </p>
                          )}
                      </div>

                      <button
                        className={`${purpleButton} w-full py-3`}
                        onClick={nextQuestion}
                      >
                        {index === questions.length - 1
                          ? "Finish Race 🏁"
                          : "Next Question →"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
