"use client";

import { useState, useEffect, useRef } from "react";
import ImageUploadSettings from "../../shared/ImageUploadSettings";
type Appearance = { fontSize?: number; color?: string; background?: string; bold?: boolean; italic?: boolean; underline?: boolean; fontFamily?: string; imageSize?: number };


type SpeakingType =
  | "Look and Say"
  | "Read Aloud"
  | "Listen and Repeat"
  | "Answer a Question"
  | "Describe a Picture"
  | "Speak on a Topic";

type Question = {
  id: string;
  type: SpeakingType;
  instruction: string;
  text: string;
  image: string;
  audio: string;
  answers: string[];
  duration: number;
  attempts: number;
  marks: number;
  appearance?: Appearance;
  marking: "Automatic" | "Teacher" | "AI Assisted";
};

export type SpeakingData = {
  questions: Question[];
};

export type SpeakingResult = {
  questionId: string;
  audio: string;
  attempts: number;
  marks: number | null;
  totalMarks: number;
  status: "Pending Review";
};

type Props = {
  initialData?: SpeakingData;
  pupilMode?: boolean;
  startNumber?: number;
  activeQuestion?: number;
  locked?: boolean;
  onCountChange?: (n: number) => void;
  onSave: (data: SpeakingData) => Promise<boolean> | boolean;
  onAnswer?: (n: number) => void;
  onSaveAnswer?: (result: SpeakingResult) => void;
};

const types: SpeakingType[] = [
  "Look and Say",
  "Read Aloud",
  "Listen and Repeat",
  "Answer a Question",
  "Describe a Picture",
  "Speak on a Topic",
];

const instructions: Record<SpeakingType, string> = {
  "Look and Say": "Look at the picture and say the word.",
  "Read Aloud": "Read aloud.",
  "Listen and Repeat": "Listen and repeat.",
  "Answer a Question": "Answer the question.",
  "Describe a Picture": "Look at the picture and describe it.",
  "Speak on a Topic": "Speak about the given topic.",
};

const newQuestion = (
  type: SpeakingType = "Look and Say"
): Question => ({
  id: crypto.randomUUID(),
  type,
  instruction: instructions[type],
  text: "",
  image: "",
  audio: "",
  answers: [""],
  duration: 30,
  attempts: 3,
  marks: 1,
  marking: "Teacher",
});

const field =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-purple-500";

const purple =
  "rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-40";

const outline =
  "rounded-lg border border-purple-300 bg-white px-3 py-2 text-sm text-purple-700 disabled:opacity-40";

function readFile(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SpeakingQuiz({
  initialData,
  pupilMode = false,
  startNumber = 1,
  activeQuestion = 0,
  locked = false,
  onCountChange,
  onSave,
  onAnswer,
  onSaveAnswer,
}: Props) {
  const [questions, setQuestions] = useState<Question[]>(
    () =>
      initialData?.questions?.length
        ? initialData.questions
        : [newQuestion()]
  );

  const [nextType, setNextType] =
    useState<SpeakingType | "">("");

  const [pictureOpen, setPictureOpen] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState("");
  const [settings, setSettings] = useState<string[]>([]);

  const [recordings, setRecordings] = useState<
    Record<string, string>
  >({});

  const [attempts, setAttempts] = useState<
    Record<string, number>
  >({});

  const [recordingId, setRecordingId] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [savedAnswers, setSavedAnswers] = useState<string[]>([]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const totalMarks = questions.reduce(
    (sum, q) => sum + q.marks,
    0
  );

  useEffect(() => {
    onCountChange?.(questions.length);
  }, [questions.length, onCountChange]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }

      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function updateQuestion(
    id: string,
    changes: Partial<Question>
  ) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, ...changes } : q
      )
    );

    setSaveStatus("Unsaved changes");
  }

  function addQuestion() {
    if (!nextType) return;

    setQuestions((prev) => [
      ...prev,
      newQuestion(nextType),
    ]);

    setNextType("");
    setSaveStatus("Unsaved changes");
  }

  function deleteQuestion(id: string) {
    if (questions.length <= 1) return;

    setQuestions((prev) =>
      prev.filter((q) => q.id !== id)
    );

    setSaveStatus("Unsaved changes");
  }

  function toggleSettings(id: string) {
    setSettings((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  }

  async function upload(
    id: string,
    file: File | undefined,
    type: "image" | "audio"
  ) {
    if (!file) return;

    try {
      const data = await readFile(file);
      updateQuestion(id, { [type]: data });
    } catch {
      setError("Unable to read the selected file.");
    }
  }

  async function saveSet() {
    setSaveStatus("Saving...");

    try {
      const result = await onSave({ questions });

      setSaveStatus(
        result === false
          ? "Unable to save"
          : "Saved successfully ✓"
      );
    } catch {
      setSaveStatus("Unable to save");
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (
      recorderRef.current &&
      recorderRef.current.state !== "inactive"
    ) {
      recorderRef.current.stop();
    }
  }

  async function startRecording(
    q: Question,
    teacherRecording = false
  ) {
    if (busyRef.current || locked) return;

    if (
      !teacherRecording &&
      (attempts[q.id] || 0) >= q.attempts
    ) {
      return;
    }

    busyRef.current = true;
    setProcessing(true);
    setError("");

    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        throw new Error("Recording is not supported.");
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());

        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        try {
          const blob = new Blob(chunks, {
            type: recorder.mimeType || "audio/webm",
          });

          if (!blob.size) {
            throw new Error("No audio was recorded.");
          }

          const data = await readFile(blob);

          if (!mountedRef.current) return;

          if (teacherRecording) {
            updateQuestion(q.id, { audio: data });
          } else {
            setRecordings((prev) => ({
              ...prev,
              [q.id]: data,
            }));
          }
        } catch {
          if (mountedRef.current) {
            setError("Unable to save the recording.");
          }
        } finally {
          busyRef.current = false;

          if (mountedRef.current) {
            setRecordingId("");
            setProcessing(false);
          }
        }
      };

      recorder.onerror = () => {
        setError("Recording failed. Please try again.");
        stopRecording();
      };

      recorder.start();

      setRecordingId(q.id);
      setSeconds(0);
      setProcessing(false);

      if (!teacherRecording) {
        setAttempts((prev) => ({
          ...prev,
          [q.id]: (prev[q.id] || 0) + 1,
        }));
      }

      let elapsed = 0;

      timerRef.current = setInterval(() => {
        elapsed += 1;
        setSeconds(elapsed);

        if (elapsed >= q.duration) {
          stopRecording();
        }
      }, 1000);
    } catch {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      busyRef.current = false;
      setProcessing(false);
      setRecordingId("");
      setError(
        "Unable to access the microphone. Please allow microphone permission."
      );
    }
  }

  function formatTime(value: number) {
    return `${String(Math.floor(value / 60)).padStart(
      2,
      "0"
    )}:${String(value % 60).padStart(2, "0")}`;
  }

  function savePupilAnswer(q: Question) {
    if (
      !recordings[q.id] ||
      recordingId ||
      processing ||
      locked ||
      savedAnswers.includes(q.id)
    ) {
      return;
    }

    if (!onSaveAnswer) {
      setError("Answer storage is not connected yet.");
      return;
    }

    try {
      onSaveAnswer({
        questionId: q.id,
        audio: recordings[q.id],
        attempts: attempts[q.id] || 0,
        marks: null,
        totalMarks: q.marks,
        status: "Pending Review",
      });

      setSavedAnswers((prev) => [...prev, q.id]);
      onAnswer?.(activeQuestion);
    } catch {
      setError("Unable to save the answer.");
    }
  }

  // =========================
  // PUPIL VIEW
  // =========================

  if (pupilMode) {
    const q = questions[activeQuestion];

    if (!q) {
      return <p>No speaking question available.</p>;
    }

    const usedAttempts = attempts[q.id] || 0;
    const isRecording = recordingId === q.id;
    const isSaved = savedAnswers.includes(q.id);

    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 rounded-xl border border-purple-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="rounded-lg bg-purple-600 px-3 py-2 font-bold text-white">
            Question {startNumber + activeQuestion}
          </h3>

          <span className="rounded-lg bg-purple-100 px-3 py-1 text-sm text-purple-700">
            {q.marks} mark(s)
          </span>
        </div>

        <div className="space-y-4 rounded-xl border border-purple-200 p-5 text-left" style={{backgroundColor:q.appearance?.background??"#f3effb",color:q.appearance?.color??"#243044",fontFamily:q.appearance?.fontFamily??"inherit"}}>
          <p className="font-semibold" style={{fontSize:18}}>
            {q.instruction}
          </p>

          {q.image && (
            <img
              src={q.image}
              alt="Speaking question"
              className="mx-auto max-w-full rounded-lg object-contain" style={{width:q.appearance?.imageSize??300,height:"auto",maxHeight:q.appearance?.imageSize??300}}
            />
          )}

          {q.text && (
            <p className="whitespace-pre-wrap leading-relaxed" style={{fontSize:q.appearance?.fontSize??24,fontWeight:q.appearance?.bold?700:400,fontStyle:q.appearance?.italic?"italic":"normal",textDecoration:q.appearance?.underline?"underline":"none"}}>
              {q.text}
            </p>
          )}

          {q.audio && (
            <audio
              controls
              src={q.audio}
              className="mx-auto max-w-full"
            />
          )}
        </div>

        <div className="space-y-4 rounded-xl border bg-gray-50 p-6 text-center">
          <div className="text-3xl font-bold text-purple-700">
            {formatTime(isRecording ? seconds : 0)}
            {" / "}
            {formatTime(q.duration)}
          </div>

          {isRecording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="rounded-full bg-red-600 px-8 py-4 font-bold text-white"
            >
              ■ Stop Recording
            </button>
          ) : (
            <button
              type="button"
              disabled={
                locked ||
                isSaved ||
                processing ||
                !!recordingId ||
                usedAttempts >= q.attempts
              }
              onClick={() => startRecording(q)}
              className="rounded-full bg-purple-600 px-8 py-4 font-bold text-white disabled:opacity-40"
            >
              🎙 {recordings[q.id]
                ? "Record Again"
                : "Start Recording"}
            </button>
          )}

          <p className="text-sm text-gray-500">
            Attempts remaining:{" "}
            {Math.max(0, q.attempts - usedAttempts)}
          </p>

          {processing && (
            <p className="text-sm text-purple-600">
              Processing audio...
            </p>
          )}

          {recordings[q.id] && !isRecording && (
            <div className="space-y-2 rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-700">
                ✓ Recording completed
              </p>

              <audio
                controls
                src={recordings[q.id]}
                className="mx-auto max-w-full"
              />
            </div>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <div className="flex justify-end border-t pt-4">
          <button
            type="button"
            className={purple}
            disabled={
              locked ||
              isSaved ||
              processing ||
              !!recordingId ||
              !recordings[q.id]
            }
            onClick={() => savePupilAnswer(q)}
          >
            {isSaved ? "Saved ✓" : "Save & Next →"}
          </button>
        </div>
      </div>
    );
  }

  // =========================
  // TEACHER VIEW
  // =========================

  return (
    <div className="space-y-4">
      {questions.map((q, index) => {
        const showImage =
          q.type === "Look and Say" ||
          q.type === "Describe a Picture" ||
          q.type === "Answer a Question";

        const showAudio =
          q.type === "Listen and Repeat" ||
          q.type === "Answer a Question";

        const showAnswers =
          q.type !== "Describe a Picture" &&
          q.type !== "Speak on a Topic";

        return (
          <div
            key={q.id}
            className="space-y-4 rounded-xl border border-purple-200 bg-white p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-800">
                Question {startNumber + index}
              </h3>

              <div className="flex gap-2">
                <button
                  type="button"
                  className={outline}
                  onClick={() => toggleSettings(q.id)}
                >
                  ⚙ Settings
                </button>

                <button
                  type="button"
                  disabled={questions.length === 1 || !!recordingId}
                  onClick={() => deleteQuestion(q.id)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 disabled:opacity-40"
                >
                  Delete
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Speaking Question Type
              </label>

              <select
                className={field}
                value={q.type}
                onChange={(e) => {
                  const type = e.target.value as SpeakingType;

                  updateQuestion(q.id, {
                    type,
                    instruction: instructions[type],
                  });
                }}
              >
                {types.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Instruction
              </label>

              <input
                className={field}
                value={q.instruction}
                onChange={(e) =>
                  updateQuestion(q.id, {
                    instruction: e.target.value,
                  })
                }
              />
            </div>

            {q.type !== "Look and Say" &&
              q.type !== "Listen and Repeat" && (
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    {q.type === "Speak on a Topic"
                      ? "Topic"
                      : q.type === "Read Aloud"
                      ? "Reading Text"
                      : "Question / Text"}
                  </label>

                  <textarea
                    className={field}
                    rows={3}
                    value={q.text}
                    placeholder="Enter text here..."
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        text: e.target.value,
                      })
                    }
                  />
                </div>
              )}

            {showImage && (
              <div>
                {!q.image && !pictureOpen.includes(q.id) && <button type="button" className={outline} onClick={() => setPictureOpen(old => [...old, q.id])}>+ Add Picture</button>}
                {(q.image || pictureOpen.includes(q.id)) && <ImageUploadSettings value={q.image} onChange={v => {updateQuestion(q.id,{image:v}); if(!v) setPictureOpen(old=>old.filter(id=>id!==q.id));}} />}
              </div>
            )}

            {showAudio && (
              <div className="space-y-3 rounded-lg border bg-gray-50 p-3">
                <label className="block text-sm font-semibold">
                  Audio
                </label>

                <div className="flex flex-wrap gap-2">
                  <label className={`${outline} cursor-pointer`}>
                    + Upload Audio

                    <input
                      type="file"
                      accept="audio/*"
                      hidden
                      onChange={(e) =>
                        upload(
                          q.id,
                          e.target.files?.[0],
                          "audio"
                        )
                      }
                    />
                  </label>

                  {recordingId === q.id ? (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
                    >
                      ■ Stop ({formatTime(seconds)})
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={purple}
                      disabled={!!recordingId || processing}
                      onClick={() => startRecording(q, true)}
                    >
                      🎙 Record Audio
                    </button>
                  )}
                </div>

                {q.audio && (
                  <>
                    <audio
                      controls
                      src={q.audio}
                      className="max-w-full"
                    />

                    <button
                      type="button"
                      className="text-sm text-red-600"
                      onClick={() =>
                        updateQuestion(q.id, { audio: "" })
                      }
                    >
                      Remove Audio
                    </button>
                  </>
                )}
              </div>
            )}

            {showAnswers && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Accepted Answer(s)
                </label>

                {q.answers.map((answer, answerIndex) => (
                  <div
                    key={answerIndex}
                    className="flex gap-2"
                  >
                    <input
                      className={field}
                      value={answer}
                      placeholder="Enter accepted answer"
                      onChange={(e) =>
                        updateQuestion(q.id, {
                          answers: q.answers.map((a, i) =>
                            i === answerIndex
                              ? e.target.value
                              : a
                          ),
                        })
                      }
                    />

                    {q.answers.length > 1 && (
                      <button
                        type="button"
                        className="px-3 text-red-600"
                        onClick={() =>
                          updateQuestion(q.id, {
                            answers: q.answers.filter(
                              (_, i) => i !== answerIndex
                            ),
                          })
                        }
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  className="text-sm font-medium text-purple-600"
                  onClick={() =>
                    updateQuestion(q.id, {
                      answers: [...q.answers, ""],
                    })
                  }
                >
                  + Add Alternative Answer
                </button>
              </div>
            )}

            {settings.includes(q.id) && (
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-purple-200 bg-purple-50 p-3 sm:grid-cols-2">
                <div className="sm:col-span-2 grid grid-cols-2 gap-3">
                  <label>Font Size<input className={field} type="number" min={12} max={60} value={q.appearance?.fontSize??24} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,fontSize:Math.max(12,Math.min(60,Number(e.target.value)||24))}})}/></label>
                  <label>Font Family<select className={field} value={q.appearance?.fontFamily??"inherit"} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,fontFamily:e.target.value}})}>{["inherit","Arial","Verdana","Times New Roman","Noto Sans Tamil","Noto Sans"].map(f=><option key={f} value={f}>{f==="inherit"?"Default":f}</option>)}</select></label>
                  <label>Text Colour <input type="color" value={q.appearance?.color??"#243044"} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,color:e.target.value}})}/></label>
                  <label>Background Colour <input type="color" value={q.appearance?.background??"#f3effb"} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,background:e.target.value}})}/></label>
                  <label>Picture Size<select className={field} value={q.appearance?.imageSize??300} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,imageSize:Number(e.target.value)}})}><option value={180}>Small</option><option value={300}>Medium</option><option value={440}>Large</option></select></label>
                  <div className="flex flex-wrap gap-3 items-center">{(["bold","italic","underline"] as const).map(k=><label key={k}><input type="checkbox" checked={!!q.appearance?.[k]} onChange={e=>updateQuestion(q.id,{appearance:{...q.appearance,[k]:e.target.checked}})}/> {k}</label>)}</div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Recording Time
                  </label>

                  <select
                    className={field}
                    value={q.duration}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        duration: Number(e.target.value),
                      })
                    }
                  >
                    {[10, 15, 20, 30, 45, 60, 90, 120, 180].map(
                      (time) => (
                        <option key={time} value={time}>
                          {time} seconds
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Recording Attempts
                  </label>

                  <select
                    className={field}
                    value={q.attempts}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        attempts: Number(e.target.value),
                      })
                    }
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} attempt(s)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-3">
              <div className="w-56">
                <label className="mb-1 block text-sm font-semibold">
                  Marking Method
                </label>

                <select
                  className={field}
                  value={q.marking}
                  onChange={(e) =>
                    updateQuestion(q.id, {
                      marking: e.target.value as Question["marking"],
                    })
                  }
                >
                  <option value="Teacher">
                    Teacher Marking
                  </option>

                  <option value="Automatic">
                    Automatic (planned)
                  </option>

                  <option value="AI Assisted">
                    AI Assisted (planned)
                  </option>
                </select>
              </div>

              <div className="w-24">
                <label className="mb-1 block text-sm font-semibold">
                  Marks
                </label>

                <input
                  type="number"
                  min={1}
                  className={field}
                  value={q.marks}
                  onChange={(e) =>
                    updateQuestion(q.id, {
                      marks: Math.max(
                        1,
                        Math.floor(Number(e.target.value) || 1)
                      ),
                    })
                  }
                />
              </div>
            </div>
          </div>
        );
      })}

      <div className="space-y-3 rounded-xl border border-purple-200 bg-purple-50 p-4">
        <label className="block text-sm font-semibold">
          Select Question {startNumber + questions.length} Type
        </label>

        <select
          className={field}
          value={nextType}
          onChange={(e) =>
            setNextType(e.target.value as SpeakingType | "")
          }
        >
          <option value="">Choose question type</option>

          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!nextType}
          onClick={addQuestion}
          className="w-full rounded-lg border border-dashed border-purple-400 bg-white p-3 text-sm font-semibold text-purple-600 disabled:opacity-40"
        >
          + Add Question {startNumber + questions.length}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-gray-700">
          <p>Total Questions: {questions.length}</p>
          <p>Total Marks: {totalMarks}</p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`text-xs ${
              saveStatus.startsWith("Saved")
                ? "text-green-600"
                : "text-gray-500"
            }`}
          >
            {saveStatus}
          </span>

          <button
            type="button"
            onClick={saveSet}
            disabled={!!recordingId || processing}
            className={purple}
          >
            Save Set
          </button>
        </div>
      </div>
    </div>
  );
}
