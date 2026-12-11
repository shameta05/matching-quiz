
"use client";

import { useState, type ComponentType } from "react";
import LegacyVideoQuiz, { type VideoData as LegacyVideoData } from "./LegacyVideoQuiz";

import PassageMCQ from "../11-reading-passage/PassageMCQ";
import PassageMultipleSelect from "../11-reading-passage/PassageMultipleSelect";
import PassageTrueFalse from "../11-reading-passage/PassageTrueFalse";
import PassageFillInTheBlanks from "../11-reading-passage/PassageFillInTheBlanks";
import PassageMatching from "../11-reading-passage/PassageMatching";
import PassageRearrange from "../11-reading-passage/PassageRearrange";

const questionTypes = [
  "Multiple Choice (MCQ)",
  "Multiple Select",
  "True or False",
  "Fill in the Blanks",
  "Matching",
  "Rearrange",
] as const;

type QuestionType = (typeof questionTypes)[number];

type QuestionData = {
  questions: { marks?: number; [key: string]: unknown }[];
};

type QuestionSet = {
  id: string;
  type: QuestionType;
  data?: QuestionData;
  count: number;
};

export type VideoQuizData = {
  title: string;
  instruction: string;
  videoUrl: string;
  videoType: "url" | "upload";
  sets: QuestionSet[];
};

type Props = {
  initialData?: VideoQuizData;
  pupilMode?: boolean;
  startNumber?: number;
  onSave?: (
    data: VideoQuizData
  ) => boolean | void | Promise<boolean | void>;
  onUploadVideo?: (file: File) => Promise<string>;
  onCountChange?: (count: number) => void;
  locked?: boolean;
  onAnswer?: (number: number, complete: boolean) => void;
};

type EditorProps = {
  initialData?: QuestionData;
  pupilMode?: boolean;
  startNumber?: number;
  onCountChange?: (count: number) => void;
  onSave?: (data: QuestionData) => boolean;
  locked?: boolean;
  activeQuestion?: number;
  onAnswer?: (number: number) => void;
};

const editors = {
  "Multiple Choice (MCQ)": PassageMCQ,
  "Multiple Select": PassageMultipleSelect,
  "True or False": PassageTrueFalse,
  "Fill in the Blanks": PassageFillInTheBlanks,
  Matching: PassageMatching,
  Rearrange: PassageRearrange,
} as unknown as Record<
  QuestionType,
  ComponentType<EditorProps>
>;

function createSet(
  type: QuestionType = "Multiple Choice (MCQ)"
): QuestionSet {
  return {
    id: crypto.randomUUID(),
    type,
    count: 1,
  };
}

function getYouTubeEmbed(url: string) {
  try {
    const parsed = new URL(url);

    let id = "";

    if (parsed.hostname === "youtu.be") {
      id = parsed.pathname.slice(1);
    } else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
      ].includes(parsed.hostname)
    ) {
      id =
        parsed.searchParams.get("v") ||
        parsed.pathname.split("/").pop() ||
        "";
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null;
  } catch {
    return null;
  }
}

function validVideoUrl(url: string) {
  if (/^data:video\/(mp4|webm|ogg);base64,/.test(url)) return true;
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function VideoPlayer({ url }: { url: string }) {
  const youtube = getYouTubeEmbed(url);

  if (!url || !validVideoUrl(url)) {
    return (
      <div className="vq-empty-video">
        <span className="vq-play-icon">▶</span>
        <strong>Video Preview</strong>
        <small>Upload a video or enter a video link.</small>
      </div>
    );
  }

  if (youtube) {
    return (
      <iframe
        className="vq-video"
        src={youtube}
        title="Video Quiz"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <video
      className="vq-video"
      src={url}
      controls
      playsInline
      preload="metadata"
    />
  );
}

function NewVideoQuiz({
  initialData,
  pupilMode,
  startNumber = 1,
  onSave,
  onUploadVideo,
  onCountChange,
  locked = false,
  onAnswer,
}: Props) {
  const [data, setData] = useState<VideoQuizData>(
    () =>
      initialData ?? {
        title: "",
        instruction: "Watch the video and answer the questions.",
        videoUrl: "",
        videoType: "url",
        sets: [createSet()],
      }
  );

  const [completed, setCompleted] = useState<Record<number, boolean>>({});
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isPupil = pupilMode ?? preview;

  const totalQuestions = data.sets.reduce(
    (sum, set) => sum + set.count,
    0
  );

  const totalMarks = data.sets.reduce(
    (sum, set) =>
      sum +
      (set.data?.questions.reduce(
        (marks, question) => marks + (question.marks ?? 1),
        0
      ) ?? 0),
    0
  );

  function update(patch: Partial<VideoQuizData>) {
    setData((old) => ({ ...old, ...patch }));
    setMessage("");
  }

  function updateSet(
    id: string,
    patch: Partial<QuestionSet>
  ) {
    setData((old) => ({
      ...old,
      sets: old.sets.map((set) =>
        set.id === id ? { ...set, ...patch } : set
      ),
    }));

    setMessage("");
  }

  function addQuestion() {
    const newSet = createSet();

    update({
      sets: [...data.sets, newSet],
    });

    onCountChange?.(totalQuestions + 1);
  }

  function deleteQuestion(id: string) {
    if (!confirm("Delete this question block?")) return;

    const next = data.sets.filter((set) => set.id !== id);

    update({ sets: next });

    onCountChange?.(
      next.reduce((sum, set) => sum + set.count, 0)
    );
  }

  function changeQuestionType(
    set: QuestionSet,
    type: QuestionType
  ) {
    if (set.type === type) return;

    if (
      set.data &&
      !confirm("Changing the question type will remove its saved content. Continue?")
    ) {
      return;
    }

    updateSet(set.id, {
      type,
      data: undefined,
      count: 1,
    });
  }

  function saveQuestion(
    id: string,
    questionData: QuestionData
  ) {
    updateSet(id, {
      data: questionData,
      count: questionData.questions.length,
    });

    setMessage("✓ Question block saved.");

    return true;
  }

  async function uploadVideo(file?: File) {
    if (!file) return;

    if (!["video/mp4", "video/webm", "video/ogg"].includes(file.type)) {
      setMessage("Please select an MP4, WebM or OGG video.");
      return;
    }

    if (!onUploadVideo && file.size > 10 * 1024 * 1024) {
      setMessage("Maximum 10 MB for local prototype uploads.");
      return;
    }

    setUploading(true);

    try {
      const url = onUploadVideo ? await onUploadVideo(file) : await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      if (!validVideoUrl(url)) {
        throw new Error("Invalid uploaded video URL");
      }

      update({
        videoUrl: url,
        videoType: "upload",
      });

      setMessage("✓ Video uploaded.");
    } catch {
      setMessage("Video upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function saveSet() {
    if (!data.title.trim()) {
      setMessage("Please enter the video quiz title.");
      return;
    }

    if (!validVideoUrl(data.videoUrl) || (data.videoType === "url" && !getYouTubeEmbed(data.videoUrl))) {
      setMessage("Please upload a video or enter a valid video URL.");
      return;
    }

    if (
      !data.sets.length ||
      data.sets.some((set) => !set.data?.questions.length)
    ) {
      setMessage("Please complete and save every question block.");
      return;
    }

    if (!onSave) {
      setMessage("Connect Video Quiz to the main Quiz Builder to save.");
      return;
    }

    setSaving(true);

    try {
      const result = await onSave(data);

      if (result === false) {
        throw new Error("Save failed");
      }

      onCountChange?.(totalQuestions);
      setMessage("✓ Video Quiz saved successfully.");
    } catch {
      setMessage("Unable to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  let questionNumber = startNumber;

  return (
    <section className="vq-root">
      <style>{css}</style>

      {/* HEADER */}

      <div className="vq-header">
        <div>
          <h2>▶ Video Quiz</h2>
          <small>Watch, understand and answer.</small>
        </div>

        {pupilMode === undefined && (
          <div className="vq-view-buttons">
            <button
              type="button"
              className={!preview ? "vq-active" : ""}
              onClick={() => setPreview(false)}
            >
              Teacher View
            </button>

            <button
              type="button"
              className={preview ? "vq-active" : ""}
              onClick={() => setPreview(true)}
            >
              Pupil View
            </button>
          </div>
        )}
      </div>

      {/* TEACHER SETTINGS */}

      {!isPupil && (
        <div className="vq-card">
          <div className="vq-row">
            <strong>Video Settings</strong>

            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
            >
              {showSettings ? "Collapse ⌃" : "Expand ⌄"}
            </button>
          </div>

          {showSettings && (
            <>
              <label className="vq-field">
                Video Quiz Title
                <input
                  value={data.title}
                  placeholder="Enter video quiz title"
                  onChange={(e) =>
                    update({ title: e.target.value })
                  }
                />
              </label>

              <label className="vq-field">
                Instruction
                <textarea
                  value={data.instruction}
                  onChange={(e) =>
                    update({ instruction: e.target.value })
                  }
                />
              </label>

              <label className="vq-field">
                Video Source
                <select
                  value={data.videoType}
                  onChange={(e) =>
                    update({
                      videoUrl: "",
                       videoType: e.target.value as
                        | "url"
                        | "upload",
                    })
                  }
                >
                  <option value="url">YouTube Video</option>
                  <option value="upload">Upload Video</option>
                </select>
              </label>

              {data.videoType === "url" ? (
                <label className="vq-field">
                  Video Link
                  <input
                    type="url"
                    value={data.videoUrl}
                    placeholder="Paste YouTube video link"
                    onChange={(e) =>
                      update({ videoUrl: e.target.value })
                    }
                  />
                </label>
              ) : (
                <label className="vq-upload">
                  {uploading ? "Uploading..." : "＋ Upload Video"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/ogg"
                    disabled={uploading}
                    onChange={(e) => {
                      uploadVideo(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  <small>MP4, WebM or OGG</small>
                </label>
              )}

              {data.videoUrl && (
                <button
                  type="button"
                  className="vq-danger"
                  onClick={() => update({ videoUrl: "" })}
                >
                  Remove Video
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* PUPIL TITLE */}

      {isPupil && (
        <div className="vq-title">
          <h2>{data.title || "Video Quiz"}</h2>
          <p>{data.instruction}</p>
        </div>
      )}

      {/* VIDEO AND QUESTIONS */}

      <div className="vq-workspace">
        <aside className="vq-video-panel">
          <div className="vq-card">
            <strong>
              {isPupil ? "Watch the Video" : "Live Video Preview"}
            </strong>

            <VideoPlayer url={data.videoUrl} />

            <div className="vq-summary">
              <span>{totalQuestions} Questions</span>
              <span>{totalMarks} Saved Marks</span>
            </div>
          </div>
        </aside>

        <div className="vq-question-panel">
          {data.sets.map((set, index) => {
            const Editor = editors[set.type];

            const number = questionNumber;
            questionNumber += set.count;

            const isCollapsed = collapsed.includes(set.id);

            if (isPupil && !set.data) {
              return (
                <div className="vq-card" key={set.id}>
                  Question block {index + 1} has not been saved.
                </div>
              );
            }

            return (
              <article className="vq-card" key={set.id}>
                {!isPupil && (
                  <>
                    <div className="vq-row">
                      <span className="vq-number">
                        Question Block {index + 1}
                      </span>

                      <div className="vq-actions">
                        <span>
                          {set.data ? "✓ Saved" : "Not saved"}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setCollapsed((old) =>
                              old.includes(set.id)
                                ? old.filter((id) => id !== set.id)
                                : [...old, set.id]
                            )
                          }
                        >
                          {isCollapsed ? "Expand" : "Collapse"}
                        </button>

                        <button
                          type="button"
                          className="vq-danger"
                          onClick={() => deleteQuestion(set.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <label className="vq-field">
                      Select Question Type

                      <select
                        value={set.type}
                        onChange={(e) =>
                          changeQuestionType(
                            set,
                            e.target.value as QuestionType
                          )
                        }
                      >
                        {questionTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}

                {/* REUSE ORIGINAL QUESTION EDITOR */}

                <div hidden={!isPupil && isCollapsed}>
                  <Editor
                    key={`${set.id}-${set.type}`}
                    initialData={set.data}
                    pupilMode={isPupil}
                    startNumber={number}
                    locked={locked}
                    activeQuestion={isPupil ? number + (positions[set.id] ?? 0) : undefined}
                    onAnswer={(n) => {
                      if (!isPupil || locked) return;
                      const next = { ...completed, [n]: true };
                      setCompleted(next);
                      onAnswer?.(startNumber, Object.keys(next).length >= totalQuestions);
                    }}
                    onCountChange={(count) => {
                      setData((old) => {
                        const current = old.sets.find(
                          (item) => item.id === set.id
                        );

                        if (!current || current.count === count) {
                          return old;
                        }

                        return {
                          ...old,
                          sets: old.sets.map((item) =>
                            item.id === set.id
                              ? { ...item, count }
                              : item
                          ),
                        };
                      });
                    }}
                    onSave={(questionData) =>
                      saveQuestion(set.id, questionData)
                    }
                  />
                </div>
                {isPupil && set.count > 1 && <div className="vq-row">
                  <button type="button" disabled={(positions[set.id] ?? 0) === 0} onClick={() => setPositions(old => ({...old, [set.id]: Math.max(0, (old[set.id] ?? 0)-1)}))}>Previous</button>
                  <span>{(positions[set.id] ?? 0)+1} / {set.count}</span>
                  <button type="button" disabled={(positions[set.id] ?? 0) >= set.count-1} onClick={() => setPositions(old => ({...old, [set.id]: Math.min(set.count-1, (old[set.id] ?? 0)+1)}))}>Next</button>
                </div>}
              </article>
            );
          })}

          {!isPupil && (
            <>
              <button
                type="button"
                className="vq-add"
                onClick={addQuestion}
              >
                ＋ Add Question
              </button>

              <div className="vq-card vq-row">
                <div>
                  <strong>{totalQuestions} Questions</strong>
                  <p>{totalMarks} Total Saved Marks</p>
                </div>

                <button data-eduvels-save-set="true"
                  type="button"
                  className="vq-primary"
                  disabled={saving || uploading}
                  onClick={saveSet}
                >
                  {saving ? "Saving..." : "Save Set"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {message && (
        <div
          role="status"
          className={
            message.startsWith("✓")
              ? "vq-success"
              : "vq-warning"
          }
        >
          {message}
        </div>
      )}
    </section>
  );
}

const css = `
.vq-root {
  font-family: Arial, sans-serif;
  color: #344054;
  display: grid;
  gap: 16px;
  min-width: 0;
}

.vq-root * {
  box-sizing: border-box;
}

.vq-root [hidden] {
  display: none !important;
}

.vq-header {
  background: #7043e8;
  color: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.vq-header h2 {
  margin: 0 0 6px;
  font-size: 22px;
}

.vq-view-buttons,
.vq-actions,
.vq-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.vq-row {
  justify-content: space-between;
}

.vq-root button,
.vq-root input,
.vq-root textarea,
.vq-root select {
  font: inherit;
  color: inherit;
}

.vq-root button {
  cursor: pointer;
}

.vq-root button:disabled {
  opacity: .5;
  cursor: default;
}

.vq-header button,
.vq-row > button,
.vq-actions > button {
  padding: 9px 13px;
  border: 1px solid #cbb5f5;
  border-radius: 7px;
  background: white;
  color: #6037c5;
}

.vq-header button.vq-active {
  background: #e5d9ff;
  color: #50218c;
  font-weight: bold;
}

.vq-card {
  display: grid;
  gap: 14px;
  padding: 16px;
  background: white;
  border: 1px solid #d7c7f5;
  border-radius: 12px;
  min-width: 0;
}

.vq-field {
  display: grid;
  gap: 7px;
  font-size: 14px;
  font-weight: 600;
}

.vq-field > input,
.vq-field > textarea,
.vq-field > select {
  width: 100%;
  min-width: 0;
  padding: 11px;
  border: 1px solid #c5afff;
  border-radius: 8px;
  background: white;
}

.vq-field > textarea {
  min-height: 70px;
  resize: vertical;
}

.vq-upload {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 120px;
  border: 2px dashed #ad8cf1;
  border-radius: 10px;
  background: #f5f0ff;
  color: #7043e8;
  font-weight: bold;
  cursor: pointer;
}

.vq-upload input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.vq-upload:focus-within {
  outline: 2px solid #7043e8;
}

.vq-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.vq-video-panel {
  position: static;
  min-width: 0;
}

.vq-question-panel {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.vq-video,
.vq-empty-video {
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 9px;
  background: #171720;
}

.vq-video {
  object-fit: contain;
}

.vq-empty-video {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 15px;
  text-align: center;
  color: white;
}

.vq-play-icon {
  font-size: 40px;
  color: white;
}

.vq-title {
  text-align: center;
  padding: 16px;
  border: 1px solid #c5afff;
  border-radius: 10px;
  background: #f5f0ff;
}

.vq-title h2 {
  margin: 0 0 10px;
}

.vq-title p {
  margin: 0;
  white-space: pre-wrap;
}

.vq-summary {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  background: #f5f0ff;
  border-radius: 8px;
  padding: 12px;
  font-size: 13px;
  font-weight: bold;
  color: #6037c5;
}

.vq-number {
  background: #eee5ff;
  color: #6037c5;
  padding: 8px 12px;
  border-radius: 7px;
  font-weight: bold;
}

.vq-root button.vq-danger {
  color: #c62828;
  background: #fff1f1;
  border: 1px solid #efb6b6;
  padding: 9px 12px;
  border-radius: 7px;
}

.vq-add {
  padding: 15px;
  border: 2px dashed #b69be9;
  background: #f5f0ff;
  color: #7043e8 !important;
  border-radius: 10px;
  font-weight: bold !important;
}

.vq-root button.vq-primary {
  background: #7043e8;
  color: white;
  padding: 12px 25px;
  border: 0;
  border-radius: 8px;
  font-weight: bold;
}

.vq-success,
.vq-warning {
  padding: 13px;
  border-radius: 8px;
  font-size: 14px;
}

.vq-success {
  background: #e5f7e9;
  color: #16803c;
}

.vq-warning {
  background: #fff0f0;
  color: #b42318;
}

.vq-root :focus-visible {
  outline: 2px solid #7043e8;
  outline-offset: 2px;
}

@media (max-width: 900px) {
  .vq-workspace {
    grid-template-columns: 1fr;
  }

  .vq-video-panel {
    position: static;
  }
}
`;

export type VideoData = VideoQuizData | LegacyVideoData;
export function videoTotal(data: VideoData): number {
  return "sets" in data ? data.sets.reduce((sum, set) => sum + (set.data?.questions.reduce((n,q)=>n+(q.marks??1),0)??0),0) : data.questions.reduce((n,q)=>n+q.marks,0);
}
export default function VideoQuiz(props: Omit<Props,"initialData"|"onSave"> & {initialData?: VideoData; onSave: (data: VideoData)=>Promise<boolean>; onSaveAnswer?: (r:{marks:number;totalMarks:number})=>void}) {
  if (props.initialData && "questions" in props.initialData) return <LegacyVideoQuiz {...props} initialData={props.initialData}/>;
  return <NewVideoQuiz {...props} initialData={props.initialData}/>;
}
