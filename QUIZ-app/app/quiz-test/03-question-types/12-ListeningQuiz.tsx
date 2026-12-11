"use client";

import { useState, useRef, useEffect } from "react";

import ImageUploadSettings from "../../shared/ImageUploadSettings";

type Appearance = { fontSize?: number; color?: string; background?: string; bold?: boolean; italic?: boolean; underline?: boolean };
const appearance = (a?: Appearance) => ({fontSize:a?.fontSize ?? 20,color:a?.color ?? "#243044",backgroundColor:a?.background ?? "#f3effb",fontWeight:a?.bold ? 700 : 400,fontStyle:a?.italic ? "italic" : "normal",textDecoration:a?.underline ? "underline" : "none"});

export type ListeningData = {
  appearance?: Appearance;
  instruction: string;
  source: "upload" | "record" | "ai";
  audio: string;
  script: string;
  language: string;
  voice: string;
  speed: number;
  playbackLimit: number;
  questions: ListeningQuestion[];
};

type ListeningQuestion = {
  appearance?: Appearance;
  image?: string;
  optionImages?: Record<number,string>;
  id: string;
  type: string;
  text: string;
  options: string[];
  correct: number[];
  marks: number;
  arrangement: "Horizontal" | "Vertical" | "Grid";
};

type Props = {
  initialData?: ListeningData;
  pupilMode?: boolean;
  startNumber?: number;
  locked?: boolean;
  onSave?: (
    data: ListeningData
  ) => boolean | void | Promise<boolean | void>;
  onCountChange?: (count: number) => void;
  onSaveAnswer?: (result: {
    questionId: string;
    answers: number[];
    marks: number;
    totalMarks: number;
  }) => void;
};

const createQuestion = (
  type = "Multiple Choice"
): ListeningQuestion => ({
  id: crypto.randomUUID(),
  type,
  text: "",
  options:
    type === "True or False"
      ? ["True", "False"]
      : ["", "", "", ""],
  correct: [],
  marks: 1,
  arrangement: "Vertical",
});

const defaultData: ListeningData = {
  instruction: "Listen to the audio and answer the questions.",
  source: "upload",
  audio: "",
  script: "",
  language: "en-GB",
  voice: "",
  speed: 1,
  playbackLimit: 2,
  questions: [],
};

const field =
  "w-full rounded-lg border border-purple-200 bg-white p-2 text-sm text-slate-800";

const button =
  "rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-40";

export default function ListeningQuiz({
  initialData,
  pupilMode = false,
  startNumber = 1,
  locked = false,
  onSave,
  onCountChange,
  onSaveAnswer,
}: Props) {
  const [data, setData] = useState<ListeningData>(
    initialData ?? defaultData
  );

  const [settings, setSettings] = useState<string | null>(null);
  const [picture, setPicture] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [questionType, setQuestionType] = useState("");
  const [answers, setAnswers] = useState<
    Record<string, number[]>
  >({});

  const [voices, setVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);

  const audioRef = useRef<HTMLAudioElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );
    };
  }, []);

  useEffect(() => {
    onCountChange?.(data.questions.length);
  }, [data.questions.length, onCountChange]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );
    };
  }, []);

  function update<K extends keyof ListeningData>(
    key: K,
    value: ListeningData[K]
  ) {
    setData((old) => ({
      ...old,
      [key]: value,
    }));
    setSaved(false);
  }

  function updateQuestion(
    id: string,
    changes: Partial<ListeningQuestion>
  ) {
    setData((old) => ({
      ...old,
      questions: old.questions.map((q) =>
        q.id === id ? { ...q, ...changes } : q
      ),
    }));

    setSaved(false);
  }

  function addQuestion() {
    if (!questionType) return;

    update("questions", [
      ...data.questions,
      createQuestion(questionType),
    ]);

    setQuestionType("");
  }

  function removeQuestion(id: string) {
    update(
      "questions",
      data.questions.filter((q) => q.id !== id)
    );
  }

  function readAudio(file: Blob) {
    const reader = new FileReader();

    reader.onload = () => {
      update("audio", String(reader.result));
      setMessage("Audio ready.");
    };

    reader.onerror = () => {
      setMessage("Unable to read the audio file.");
    };

    reader.readAsDataURL(file);
  }

  function uploadAudio(file?: File) {
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setMessage("Please select audio below 3 MB.");
      return;
    }

    readAudio(file);
  }

  async function startRecording() {
    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);

      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType,
        });

        if (blob.size <= 3 * 1024 * 1024) {
          readAudio(blob);
        } else {
          setMessage("Recording exceeds 3 MB.");
        }

        stream.getTracks().forEach(
          (track) => track.stop()
        );

        setRecording(false);
      };

      recorder.start();
      setRecording(true);
      setMessage("Recording in progress...");
    } catch {
      setMessage(
        "Microphone unavailable. Please allow microphone access."
      );
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  const limitReached =
    pupilMode &&
    data.playbackLimit > 0 &&
    playCount >= data.playbackLimit;

  const audioReady =
    data.source === "ai"
      ? Boolean(data.script.trim())
      : Boolean(data.audio);

  async function playAudio() {
    if (
      playing ||
      limitReached ||
      !audioReady ||
      (pupilMode && locked)
    ) {
      return;
    }

    setPlaying(true);
    setMessage("");

    if (data.source === "ai") {
      if (!("speechSynthesis" in window)) {
        setPlaying(false);
        setMessage("Voice playback is not supported.");
        return;
      }

      const speech = new SpeechSynthesisUtterance(
        data.script
      );

      speech.lang = data.language;
      speech.rate = data.speed;

      const selectedVoice = voices.find(
        (v) => v.voiceURI === data.voice
      );

      if (selectedVoice) {
        speech.voice = selectedVoice;
      }

      speech.onstart = () => {
        if (pupilMode) {
          setPlayCount((old) => old + 1);
        }
      };

      speech.onend = () => setPlaying(false);

      speech.onerror = () => {
        setPlaying(false);
        setMessage("Voice playback failed.");
      };

      window.speechSynthesis.speak(speech);
      return;
    }

    const audio = audioRef.current;

    if (!audio) {
      setPlaying(false);
      return;
    }

    try {
      audio.currentTime = 0;
      audio.playbackRate = data.speed;

      await audio.play();

      if (pupilMode) {
        setPlayCount((old) => old + 1);
      }
    } catch {
      setPlaying(false);
      setMessage("Unable to play audio.");
    }
  }

  function selectAnswer(
    question: ListeningQuestion,
    index: number
  ) {
    if (locked) return;

    const current = answers[question.id] ?? [];

    const next =
      question.type === "Multiple Select"
        ? current.includes(index)
          ? current.filter((n) => n !== index)
          : [...current, index]
        : [index];

    setAnswers((old) => ({
      ...old,
      [question.id]: next,
    }));

    const correct =
      question.correct.length > 0 &&
      next.length === question.correct.length &&
      question.correct.every((n) => next.includes(n));

    onSaveAnswer?.({
      questionId: question.id,
      answers: next,
      marks: correct ? question.marks : 0,
      totalMarks: question.marks,
    });
  }

  function setCorrect(
    question: ListeningQuestion,
    index: number
  ) {
    const correct =
      question.type === "Multiple Select"
        ? question.correct.includes(index)
          ? question.correct.filter((n) => n !== index)
          : [...question.correct, index]
        : [index];

    updateQuestion(question.id, { correct });
  }

  async function saveSet() {
    if (!audioReady) {
      setMessage("Please prepare the listening audio.");
      return;
    }

    if (!data.questions.length) {
      setMessage("Please add at least one question.");
      return;
    }

    const invalid = data.questions.some(
      (q) =>
        !q.text.trim() ||
        !q.correct.length ||
        q.options.some((option, i) => !option.trim() && !q.optionImages?.[i])
    );

    if (invalid) {
      setMessage(
        "Please complete every question and select its correct answer."
      );
      return;
    }

    if (!onSave) {
      setMessage("Quiz Builder saving is not connected.");
      return;
    }

    try {
      const result = await onSave(data);

      if (result === false) {
        setMessage("Unable to save the listening set.");
        return;
      }

      setSaved(true);
      setMessage("Listening set saved successfully.");
    } catch {
      setMessage("Saving failed. Please try again.");
    }
  }

  function arrangementClass(
    arrangement: ListeningQuestion["arrangement"]
  ) {
    if (arrangement === "Horizontal") {
      return "flex flex-wrap gap-3";
    }

    if (arrangement === "Grid") {
      return "grid grid-cols-2 gap-3";
    }

    return "flex flex-col gap-3";
  }

  const audioPlayer = (
    <div className="rounded-xl border border-purple-200 bg-purple-50 p-5 text-center">
      <div className="mb-3 text-3xl">🎧</div>

      <button
        className={button}
        onClick={playAudio}
        disabled={
          playing ||
          limitReached ||
          !audioReady ||
          (pupilMode && locked)
        }
      >
        {playing ? "Playing Audio..." : "▶ Play Audio"}
      </button>

      <audio
        ref={audioRef}
        src={data.audio || undefined}
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />

      <p className="mt-3 text-xs text-slate-600">
        {!pupilMode || data.playbackLimit === 0
          ? "Unlimited playback"
          : `Remaining attempts: ${Math.max(
              0,
              data.playbackLimit - playCount
            )} / ${data.playbackLimit}`}
      </p>

      {limitReached && (
        <p className="mt-2 text-sm text-red-600">
          Playback limit reached.
        </p>
      )}
    </div>
  );

  // =========================
  // PUPIL VIEW
  // =========================

  if (pupilMode) {
    return (
      <div className="mx-auto w-full space-y-5 rounded-xl border border-purple-200 bg-white p-5 text-slate-800">
        <h2 className="text-center text-xl font-bold text-purple-700">
          Listening
        </h2>

        <p className="rounded-lg border border-purple-200 p-4 text-left" style={appearance(data.appearance)}>
          {data.instruction}
        </p>

        {audioPlayer}

        {message && (
          <p className="text-center text-sm text-red-600">
            {message}
          </p>
        )}

        {data.questions.map((question, index) => (
          <div
            key={question.id}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="mb-4 flex justify-between gap-3 rounded-lg border border-purple-200 p-4" style={appearance(question.appearance)}>
              <div className="min-w-0 flex-1">
                {startNumber + index}. {question.text}
                {question.image && <img src={question.image} alt="Question picture" className="mt-3 max-h-[240px] max-w-full object-contain"/>}
              </div>

              <span className="whitespace-nowrap text-xs text-slate-500">
                [{question.marks} mark(s)]
              </span>
            </div>

            <div
              className={arrangementClass(
                question.arrangement
              )}
            >
              {question.options.map((option, i) => {
                const selected = (
                  answers[question.id] ?? []
                ).includes(i);

                return (
                  <button
                    key={i}
                    disabled={locked}
                    onClick={() =>
                      selectAnswer(question, i)
                    }
                    className={`rounded-lg border p-3 text-left transition ${
                      selected
                        ? "border-green-500 bg-green-100 text-green-800"
                        : "border-slate-300 bg-white hover:border-purple-500"
                    }`}
                  >
                    {question.type === "Multiple Select"
                      ? selected
                        ? "☑ "
                        : "☐ "
                      : selected
                        ? "● "
                        : "○ "}

                    {question.optionImages?.[i] && <img src={question.optionImages[i]} alt={`Answer ${i+1}`} className="mx-auto max-h-[180px] max-w-full object-contain"/>}
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // =========================
  // TEACHER VIEW
  // =========================

  return (
    <div className="space-y-4 text-slate-800">
      <div>
        <label className="mb-1 block text-sm font-semibold">
          Instruction <button type="button" className="ml-2 rounded border border-purple-200 px-2 py-1" onClick={()=>setSettings(settings==="instruction"?null:"instruction")}>⚙ Settings</button>
        </label>

        <input
          className={field}
          value={data.instruction}
          onChange={(e) =>
            update("instruction", e.target.value)
          }
        />
      </div>

      {settings === "instruction" && <FormatPanel value={data.appearance} onChange={v=>update("appearance",v)}/>}
      <div className="space-y-4 rounded-xl border border-purple-200 bg-white p-4">
        <h3 className="font-bold text-purple-700">
          Audio Source
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ["upload", "📁 Upload Audio"],
            ["record", "🎙 Record Audio"],
            ["ai", "✨ AI Voice / Text to Speech"],
          ].map(([value, label]) => (
            <button
              key={value}
              disabled={recording || playing}
              onClick={() =>
                update(
                  "source",
                  value as ListeningData["source"]
                )
              }
              className={`rounded-xl border p-4 text-sm font-semibold ${
                data.source === value
                  ? "border-purple-600 bg-purple-100 text-purple-700"
                  : "border-slate-200 bg-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {data.source === "upload" && (
          <div className="rounded-lg border border-dashed border-purple-300 p-5">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) =>
                uploadAudio(e.target.files?.[0])
              }
            />

            <p className="mt-2 text-xs text-slate-500">
              MP3, WAV, M4A — maximum 3 MB
            </p>
          </div>
        )}

        {data.source === "record" && (
          <div className="rounded-lg border border-dashed border-purple-300 p-5 text-center">
            <button
              onClick={
                recording
                  ? stopRecording
                  : startRecording
              }
              className={`rounded-lg px-5 py-3 font-semibold text-white ${
                recording
                  ? "bg-red-600"
                  : "bg-purple-600"
              }`}
            >
              {recording
                ? "■ Stop Recording"
                : "🎙 Start Recording"}
            </button>
          </div>
        )}

        {data.source === "ai" && (
          <div className="space-y-3">
            <label className="text-sm font-semibold">
              Audio Script
            </label>

            <textarea
              className={field}
              rows={5}
              value={data.script}
              placeholder="Enter the listening script..."
              onChange={(e) =>
                update("script", e.target.value)
              }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold">
                  Language
                </label>

                <select
                  className={field}
                  value={data.language}
                  onChange={(e) => {
                    update("language", e.target.value);
                    update("voice", "");
                  }}
                >
                  <option value="en-GB">English (UK)</option>
                  <option value="en-US">English (US)</option>
                  <option value="ms-MY">Bahasa Melayu</option>
                  <option value="ta-IN">Tamil</option>
                  <option value="zh-CN">Chinese</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold">
                  Voice
                </label>

                <select
                  className={field}
                  value={data.voice}
                  onChange={(e) =>
                    update("voice", e.target.value)
                  }
                >
                  <option value="">Default Voice</option>

                  {voices
                    .filter((v) =>
                      v.lang.startsWith(
                        data.language.split("-")[0]
                      )
                    )
                    .map((voice) => (
                      <option
                        key={voice.voiceURI}
                        value={voice.voiceURI}
                      >
                        {voice.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Browser voice preview. Voice availability
              depends on the device.
            </p>
          </div>
        )}

        {audioPlayer}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold">
              Playback Limit
            </label>

            <select
              className={field}
              value={data.playbackLimit}
              onChange={(e) =>
                update(
                  "playbackLimit",
                  Number(e.target.value)
                )
              }
            >
              <option value={1}>1 Time</option>
              <option value={2}>2 Times</option>
              <option value={3}>3 Times</option>
              <option value={0}>Unlimited</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold">
              Audio Speed
            </label>

            <select
              className={field}
              value={data.speed}
              onChange={(e) =>
                update("speed", Number(e.target.value))
              }
            >
              <option value={0.75}>Slow</option>
              <option value={1}>Normal</option>
              <option value={1.25}>Fast</option>
            </select>
          </div>
        </div>
      </div>

      {/* QUESTION EDITORS */}

      {data.questions.map((question, index) => (
        <div
          key={question.id}
          className="space-y-3 rounded-xl border border-purple-200 bg-white p-4"
        >
          <div className="flex items-center justify-between rounded-lg bg-purple-50 p-3">
            <span className="text-sm font-bold text-purple-700">
              Question {startNumber + index} — {question.type}
            </span>

            <button type="button" className="ml-auto mr-2 rounded border border-purple-200 px-2 py-1 text-sm" onClick={()=>setSettings(settings===question.id?null:question.id)}>⚙ Settings</button>
            <button
              className="rounded border border-red-200 bg-red-50 px-3 py-1 text-xs text-red-600"
              onClick={() =>
                removeQuestion(question.id)
              }
            >
              Delete
            </button>
          </div>

          {settings===question.id && <FormatPanel value={question.appearance} onChange={v=>updateQuestion(question.id,{appearance:v})}/>}
          <input
            className={field}
            style={appearance(question.appearance)}
            value={question.text}
            placeholder="Enter question..."
            onChange={(e) =>
              updateQuestion(question.id, {
                text: e.target.value,
              })
            }
          />

          <button type="button" className="rounded border border-purple-200 px-3 py-2 text-sm" onClick={()=>setPicture(picture===question.id?null:question.id)}>{question.image?"Edit question picture":"+ Add question picture"}</button>
          {(picture===question.id || question.image) && <ImageUploadSettings value={question.image??""} onChange={v=>{updateQuestion(question.id,{image:v});if(!v)setPicture(null)}}/>}
          <div
            className={arrangementClass(
              question.arrangement
            )}
          >
            {question.options.map((option, i) => (
              <div
                key={i}
                className="min-w-0 flex-1 space-y-2 rounded-lg border border-purple-100 p-2"
              >
                <div className="flex items-center gap-2">
                <input
                  type={
                    question.type === "Multiple Select"
                      ? "checkbox"
                      : "radio"
                  }
                  name={`correct-${question.id}`}
                  checked={question.correct.includes(i)}
                  onChange={() =>
                    setCorrect(question, i)
                  }
                  className="h-4 w-4 accent-green-600"
                />

                <input
                  className={field}
                  value={option}
                  placeholder={`Answer ${i + 1}`}
                  onChange={(e) =>
                    updateQuestion(question.id, {
                      options: question.options.map(
                        (old, j) =>
                          i === j ? e.target.value : old
                      ),
                    })
                  }
                />
                <button type="button" className="shrink-0 rounded border border-purple-200 px-2 py-1 text-xs" onClick={()=>setPicture(picture===`${question.id}-${i}`?null:`${question.id}-${i}`)}>+ Picture</button>
                </div>
                {(picture===`${question.id}-${i}` || question.optionImages?.[i]) && <ImageUploadSettings value={question.optionImages?.[i]??""} onChange={v=>{updateQuestion(question.id,{optionImages:{...question.optionImages,[i]:v}});if(!v)setPicture(null)}}/>}
              </div>
            ))}
          </div>

          <p className="text-xs text-green-700">
            Select the correct answer(s).
          </p>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <label className="text-xs font-semibold">
                Answer Arrangement
              </label>

              <select
                className={field}
                value={question.arrangement}
                onChange={(e) =>
                  updateQuestion(question.id, {
                    arrangement: e.target
                      .value as ListeningQuestion["arrangement"],
                  })
                }
              >
                <option>Horizontal</option>
                <option>Vertical</option>
                <option>Grid</option>
              </select>
            </div>

            <div className="w-24">
              <label className="text-xs font-semibold">
                Marks
              </label>

              <input
                type="number"
                min={1}
                className={field}
                value={question.marks}
                onChange={(e) =>
                  updateQuestion(question.id, {
                    marks: Math.max(
                      1,
                      Number(e.target.value) || 1
                    ),
                  })
                }
              />
            </div>
          </div>
        </div>
      ))}

      {/* ADD QUESTION */}

      <div className="space-y-3 rounded-xl border border-purple-200 bg-purple-50 p-3">
        <label className="text-sm font-semibold">
          Select Question {data.questions.length + 1} Type
        </label>

        <select
          className={field}
          value={questionType}
          onChange={(e) =>
            setQuestionType(e.target.value)
          }
        >
          <option value="">Choose question type</option>
          <option value="Multiple Choice">
            Multiple Choice
          </option>
          <option value="Multiple Select">
            Multiple Select
          </option>
          <option value="True or False">
            True or False
          </option>
        </select>

        <button
          disabled={!questionType}
          onClick={addQuestion}
          className="w-full rounded-lg border border-dashed border-purple-400 p-3 text-sm font-semibold text-purple-700 disabled:opacity-40"
        >
          + Add Question {data.questions.length + 1}
        </button>
      </div>

      {/* SAVE SET */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          <p>Total Questions: {data.questions.length}</p>

          <p>
            Total Marks:{" "}
            {data.questions.reduce(
              (sum, q) => sum + q.marks,
              0
            )}
          </p>
        </div>

        <button
          className={button}
          onClick={saveSet}
          disabled={recording}
        >
          Save Set
        </button>
      </div>

      {message && (
        <p
          className={`text-xs ${
            saved ? "text-green-600" : "text-slate-600"
          }`}
        >
          {message}
        </p>
      )}

      {saved && (
        <p className="text-xs font-semibold text-green-600">
          ✓ Saved successfully
        </p>
      )}
    </div>
  );
}
function FormatPanel({value,onChange}:{value?:Appearance;onChange:(v:Appearance)=>void}){
 const a=value??{}; const patch=(p:Appearance)=>onChange({...a,...p});
 return <div className="flex flex-wrap items-center gap-4 rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm">
 <label>Font size <input type="number" min={12} max={60} className="w-16 rounded border p-1" value={a.fontSize??20} onChange={e=>patch({fontSize:Math.max(12,Math.min(60,+e.target.value||20))})}/></label>
 <label>Text colour <input type="color" value={a.color??"#243044"} onChange={e=>patch({color:e.target.value})}/></label>
 <label>Background <input type="color" value={a.background??"#f3effb"} onChange={e=>patch({background:e.target.value})}/></label>
 {(["bold","italic","underline"] as const).map(k=><label key={k}><input type="checkbox" checked={!!a[k]} onChange={e=>patch({[k]:e.target.checked})}/> {k}</label>)}
 </div>;
}
