
"use client";

import { useState, type CSSProperties, type ComponentType } from "react";
import PassageMatching from "./PassageMatching";
import PassageMCQ from "./PassageMCQ";
import PassageMultipleSelect from "./PassageMultipleSelect";
import PassageTrueFalse from "./PassageTrueFalse";
import PassageLabelling from "./PassageLabelling";
import PassageFillInTheBlanks from "./PassageFillInTheBlanks";
import PassageRearrange from "./PassageRearrange";
import PassageSequencing from "./PassageSequencing";
import PassageGroupSorting from "./PassageGroupSorting";

type Format = {
  font: string;
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: "left" | "center" | "right" | "justify";
  color: string;
  highlight: string;
  lineHeight: number;
};

export type ReadingPassageData = {
  title: string;
  passage: string;
  titleFormat: Format;
  passageFormat: Format;
  imageCount: number;
  images: string[];
  arrangement: "Horizontal" | "Vertical" | "Grid";
  position: "Above" | "Below" | "Left" | "Right";
  imageSize: "Small" | "Medium" | "Large";
  questions: ReadingQuestion[];
};

type ReadingQuestion = {
  id: string;
  type: string;
  data?: unknown;
};

type Props = {
  initialData?: ReadingPassageData;
  pupilMode?: boolean;
  onSaveAnswer?: (result: unknown) => void;
  onSave: (
    data: ReadingPassageData
  ) => Promise<boolean> | boolean;
};

const questionTypes = [
  "Matching",
  "Multiple Choice (MCQ)",
  "Multiple Select",
  "True or False",
  "Labelling",
  "Fill in the Blanks",
  "Rearrange",
  "Sequencing",
  "Group Sorting",
];

// The copied editors have different data and result contracts.
const editors: Record<string, ComponentType<any>> = {
  "Matching": PassageMatching,
  "Multiple Choice (MCQ)": PassageMCQ,
  "Multiple Select": PassageMultipleSelect,
  "True or False": PassageTrueFalse,
  "Labelling": PassageLabelling,
  "Fill in the Blanks": PassageFillInTheBlanks,
  "Rearrange": PassageRearrange,
  "Sequencing": PassageSequencing,
  "Group Sorting": PassageGroupSorting,
 };
function countQuestions(q: ReadingQuestion): number {
  const d = q.data as { questions?: unknown[] } | undefined;
  return Math.max(1, d?.questions?.length ?? 1);
}
function PassageEditor({ question, number, pupil, onSave, onResult }: {
  question: ReadingQuestion; number: number; pupil: boolean;
  onSave: (value: unknown) => boolean; onResult?: (value: unknown) => void;
}) {
  const Editor = editors[question.type];
  if (!Editor) return <p>Unsupported question type: {question.type}</p>;
  if (pupil && !question.data) return <p>Question not saved by teacher.</p>;
  if (!pupil) return <Editor initialData={question.data} pupilMode={false}
    startNumber={number} embedded={question.type === "Matching"} onSave={onSave} />;
  const d = question.data as { questions?: {id?: string}[] };
  const units = Array.isArray(d.questions) ? d.questions.map(q => ({...d, questions:[q]})) : [d];
  return <>{units.map((unit, i) => <Editor key={`${question.id}:${i}`} initialData={unit}
    pupilMode={true} embedded={question.type === "Matching"} startNumber={number+i} activeQuestion={number+i}
    onSave={() => false} onSaveAnswer={onResult} />)}</>;
}

const fonts = [
  "Arial",
  "Calibri",
  "Times New Roman",
  "Verdana",
  "Tahoma",
  "Noto Sans Tamil",
  "Noto Sans SC",
];

const defaultFormat: Format = {
  font: "Arial",
  size: 16,
  bold: false,
  italic: false,
  underline: false,
  align: "justify",
  color: "#222222",
  highlight: "#ffffff",
  lineHeight: 1.5,
};

function createData(): ReadingPassageData {
  return {
    title: "",
    passage: "",
    titleFormat: {
      ...defaultFormat,
      size: 18,
      bold: true,
      align: "center",
    },
    passageFormat: { ...defaultFormat },
    imageCount: 0,
    images: ["", "", "", ""],
    arrangement: "Horizontal",
    position: "Below",
    imageSize: "Medium",
    questions: [],
  };
}

function textStyle(format: Format): CSSProperties {
  return {
    fontFamily: format.font,
    fontSize: format.size,
    fontWeight: format.bold ? "bold" : "normal",
    fontStyle: format.italic ? "italic" : "normal",
    textDecoration: format.underline
      ? "underline"
      : "none",
    textAlign: format.align,
    color: format.color,
    backgroundColor: format.highlight === "#ffffff" ? "transparent" : format.highlight,
    lineHeight: format.lineHeight,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  };
}

function FormatSettings({
  value,
  onChange,
}: {
  value: Format;
  onChange: (format: Format) => void;
}) {
  function update<K extends keyof Format>(
    key: K,
    next: Format[K]
  ) {
    onChange({ ...value, [key]: next });
  }

  return (
    <div className="rp-settings">
      <div className="rp-row">
        <label>
          Font Family
          <select
            value={value.font}
            onChange={(e) =>
              update("font", e.target.value)
            }
          >
            {fonts.map((font) => (
              <option key={font}>{font}</option>
            ))}
          </select>
        </label>

        <label>
          Font Size
          <select
            value={value.size}
            onChange={(e) =>
              update("size", Number(e.target.value))
            }
          >
            {[10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36].map(
              (size) => (
                <option key={size} value={size}>
                  {size} px
                </option>
              )
            )}
          </select>
        </label>
      </div>

      <div className="rp-row">
        {(["bold", "italic", "underline"] as const).map(
          (key, index) => (
            <button
              key={key}
              type="button"
              aria-label={key}
              aria-pressed={value[key]}
              className={value[key] ? "rp-active" : ""}
              onClick={() => update(key, !value[key])}
              style={{
                fontWeight: key === "bold" ? "bold" : "normal",
                fontStyle: key === "italic" ? "italic" : "normal",
                textDecoration:
                  key === "underline" ? "underline" : "none",
              }}
            >
              {["B", "I", "U"][index]}
            </button>
          )
        )}

        <select
          aria-label="Text alignment"
          value={value.align}
          onChange={(e) =>
            update("align", e.target.value as Format["align"])
          }
        >
          <option value="left">Left</option>
          <option value="center">Centre</option>
          <option value="right">Right</option>
          <option value="justify">Justify</option>
        </select>
      </div>

      <div className="rp-row">
        <label>
          Text Colour
          <input
            type="color"
            value={value.color}
            onChange={(e) => update("color", e.target.value)}
          />
        </label>

        <label>
          Background Highlight
          <input
            type="color"
            value={value.highlight}
            onChange={(e) =>
              update("highlight", e.target.value)
            }
          />
        </label>

        <label>
          Line Spacing
          <select
            value={value.lineHeight}
            onChange={(e) =>
              update("lineHeight", Number(e.target.value))
            }
          >
            {[1, 1.15, 1.5, 1.75, 2].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export default function ReadingPassageQuiz({
  initialData,
  pupilMode = false,
  onSave,
  onSaveAnswer,
}: Props) {
  const [data, setData] = useState<ReadingPassageData>(
    () => initialData ?? createData()
  );

  const [titleSettings, setTitleSettings] = useState(false);
  const [passageSettings, setPassageSettings] = useState(false);
  const [imageSettings, setImageSettings] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  function update<K extends keyof ReadingPassageData>(
    key: K,
    value: ReadingPassageData[K]
  ) {
    setData((old) => ({ ...old, [key]: value }));
    setNotice("Unsaved changes");
  }

  function uploadImage(index: number, file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice("Please select an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setData((old) => {
        const images = [...old.images];
        images[index] = String(reader.result);
        return { ...old, images };
      });
      setNotice("Unsaved changes");
    };

    reader.onerror = () => setNotice("Image upload failed.");
    reader.readAsDataURL(file);
  }

  function removeImage(index: number) {
    setData((old) => ({
      ...old,
      images: old.images.map((image, i) =>
        i === index ? "" : image
      ),
    }));
    setNotice("Unsaved changes");
  }

  function addQuestion(type: string) {
    setData((old) => ({
      ...old,
      questions: [
        ...old.questions,
        {
          id: crypto.randomUUID(),
          type,
        },
      ],
    }));
    setSelectedType("");
    setNotice("Unsaved changes");
  }

  function moveQuestion(index: number, direction: number) {
    const target = index + direction;

    if (target < 0 || target >= data.questions.length) return;

    const questions = [...data.questions];

    [questions[index], questions[target]] = [
      questions[target],
      questions[index],
    ];

    update("questions", questions);
  }

  const totalQuestions = data.questions.reduce((n,q)=>n+countQuestions(q),0);
  const numberAt = (index: number) => 1+data.questions.slice(0,index).reduce((n,q)=>n+countQuestions(q),0);
  function saveQuestion(id: string, value: unknown) {
    setData(old=>({...old, questions:old.questions.map(q=>q.id===id?{...q,data:value}:q)}));
    setNotice("Question updated in draft. Click Save Set to save the passage.");
    return true;
  }
  async function saveSet() {
    if (data.questions.some(q=>q.type === "Matching" && !(q.data as {pairs?: {question:string;answer:string;questionImage:string;answerImage:string;marks:number}[]} | undefined)?.pairs?.length)) {
      setNotice("Complete the matching pairs before saving."); return;
    }
    if (data.questions.some(q=>q.type === "Matching" && (q.data as {pairs:{question:string;answer:string;questionImage:string;answerImage:string;marks:number}[]}).pairs.some(p=>!(p.question.trim()||p.questionImage)||!(p.answer.trim()||p.answerImage)||!(p.marks>0)))) {
      setNotice("Complete all matching pairs and marks before saving."); return;
    }
    if (data.questions.some(q=>!q.data || !editors[q.type])) {
      setNotice("Save each question editor before saving the passage.");
      return;
    }

    if (!data.passage.trim()) {
      setNotice("Please enter the reading passage.");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const success = await onSave(data);

      setNotice(
        success
          ? "✓ Saved successfully"
          : "Not saved. Please try again."
      );
    } catch {
      setNotice("Saving failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const columns =
    data.arrangement === "Vertical"
      ? 1
      : data.arrangement === "Grid"
      ? Math.min(2, Math.max(1, data.imageCount))
      : Math.max(1, data.imageCount);

  const imageHeight =
    data.imageSize === "Small"
      ? 90
      : data.imageSize === "Medium"
      ? 150
      : 220;

  const visibleImages = data.images.slice(0, data.imageCount).filter(Boolean);
  const previewColumns = data.arrangement === "Vertical" ? 1 :
    data.arrangement === "Grid" ? Math.min(2, visibleImages.length) : visibleImages.length;

  const imagePreview = visibleImages.length > 0 ? (
    <div className="rp-preview-images" style={{
      gridTemplateColumns: `repeat(${previewColumns}, minmax(0, 1fr))`,
      width: `min(100%, ${previewColumns * imageHeight + (previewColumns - 1) * 8 + 18}px)`,
    }}>
      {visibleImages.map((image, index) => (
        <img key={index} src={image} alt={`Passage image ${index + 1}`}
          style={{ maxHeight: imageHeight }} />
      ))}
    </div>
  ) : null;

  const passagePreview = (
    <div className="rp-preview">
      {data.title.trim() && (
        <div style={textStyle(data.titleFormat)}>
          {data.title}
        </div>
      )}

      <div
        className={
          data.position === "Left" ||
          data.position === "Right"
            ? "rp-side-preview"
            : ""
        }
      >
        {(data.position === "Above" ||
          data.position === "Left") &&
          imagePreview}

        <div
          className="rp-passage-text"
          style={textStyle(data.passageFormat)}
        >
          {data.passage}
        </div>

        {(data.position === "Below" ||
          data.position === "Right") &&
          imagePreview}
      </div>
    </div>
  );

  return (
    <section className="rp">
      {!pupilMode && (
        <fieldset disabled={saving} className="rp-fieldset">
          <div className="rp-box">
            <div className="rp-head">
              <strong>Title (Optional)</strong>

              <button
                type="button"
                onClick={() => setTitleSettings(!titleSettings)}
              >
                ⚙ Settings
              </button>
            </div>

            <input
              className="rp-input"
              placeholder="Enter passage title"
              value={data.title}
              style={textStyle(data.titleFormat)}
              onChange={(e) => update("title", e.target.value)}
            />

            {titleSettings && (
              <FormatSettings
                value={data.titleFormat}
                onChange={(value) => update("titleFormat", value)}
              />
            )}

            <div className="rp-head">
              <strong>Reading Passage</strong>

              <button
                type="button"
                onClick={() =>
                  setPassageSettings(!passageSettings)
                }
              >
                ⚙ Settings
              </button>
            </div>

            <textarea
              className="rp-input"
              rows={7}
              placeholder="Type or paste your reading passage here..."
              value={data.passage}
              style={textStyle(data.passageFormat)}
              onChange={(e) => update("passage", e.target.value)}
            />

            {passageSettings && (
              <FormatSettings
                value={data.passageFormat}
                onChange={(value) =>
                  update("passageFormat", value)
                }
              />
            )}

            <hr />

            <div className="rp-head">
              <strong>Upload Images (Optional)</strong>

              <button
                type="button"
                onClick={() => setImageSettings(!imageSettings)}
              >
                ⚙ Settings
              </button>
            </div>

            <label>Number of Images</label>

            <div className="rp-row">
              {[0, 1, 2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  aria-pressed={data.imageCount === count}
                  className={
                    data.imageCount === count ? "rp-active" : ""
                  }
                  onClick={() => update("imageCount", count)}
                >
                  {count === 0 ? "None" : count}
                </button>
              ))}
            </div>

            {data.imageCount > 0 && (
              <>
                <div
                  className="rp-image-grid"
                  style={{
                    gridTemplateColumns:
                      `repeat(${columns}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({
                    length: data.imageCount,
                  }).map((_, index) => (
                    <div className="rp-upload" key={index}>
                      {data.images[index] && (
                        <img
                          src={data.images[index]}
                          alt={`Image ${index + 1}`}
                        />
                      )}

                      <label className="rp-upload-label">
                        {data.images[index]
                          ? "Replace Image"
                          : `＋ Upload Image ${index + 1}`}

                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            uploadImage(index, e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {data.images[index] && (
                        <button
                          type="button"
                          className="rp-delete"
                          onClick={() => removeImage(index)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rp-row">
                  <label>
                    Image Arrangement
                    <select
                      value={data.arrangement}
                      onChange={(e) =>
                        update(
                          "arrangement",
                          e.target.value as ReadingPassageData["arrangement"]
                        )
                      }
                    >
                      <option>Horizontal</option>
                      <option>Vertical</option>
                      <option>Grid</option>
                    </select>
                  </label>

                  <label>
                    Image Position
                    <select
                      value={data.position}
                      onChange={(e) =>
                        update(
                          "position",
                          e.target.value as ReadingPassageData["position"]
                        )
                      }
                    >
                      <option>Above</option>
                      <option>Below</option>
                      <option>Left</option>
                      <option>Right</option>
                    </select>
                  </label>
                </div>

                {imageSettings && (
                  <label>
                    Image Size
                    <select
                      value={data.imageSize}
                      onChange={(e) =>
                        update(
                          "imageSize",
                          e.target.value as ReadingPassageData["imageSize"]
                        )
                      }
                    >
                      <option>Small</option>
                      <option>Medium</option>
                      <option>Large</option>
                    </select>
                  </label>
                )}
              </>
            )}
          </div>

          {data.passage && (
            <>
              <small>Passage Preview</small>
              {passagePreview}
            </>
          )}

          {data.questions.map((question, index) => (
            <div className="rp-box" key={question.id}>
              <div className="rp-head">
                <strong>
                  Question {numberAt(index)} — {question.type}
                </strong>

                <div className="rp-row">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveQuestion(index, -1)}
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={index === data.questions.length - 1}
                    onClick={() => moveQuestion(index, 1)}
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className="rp-delete"
                    onClick={() =>
                      update(
                        "questions",
                        data.questions.filter(
                          (q) => q.id !== question.id
                        )
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>

              <PassageEditor question={question} number={numberAt(index)} pupil={false}
                onSave={value=>saveQuestion(question.id,value)} />
            </div>
          ))}

          <div className="rp-settings">
            <label>
              Select Question {totalQuestions + 1} Type
              <select value={selectedType} onChange={e => setSelectedType(e.target.value)}>
                <option value="">Choose question type</option>
                {questionTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <button type="button" className="rp-add" disabled={!selectedType}
              onClick={() => { if (selectedType) addQuestion(selectedType); }}>
              + Add Question {totalQuestions + 1}
            </button>
          </div>

          <div className="rp-head">
            <span>
              Total Questions: {totalQuestions}
            </span>

            <button data-eduvels-save-set="true"
              type="button"
              className="rp-save"
              disabled={saving}
              onClick={saveSet}
            >
              {saving ? "Saving..." : "Save Set"}
            </button>
          </div>

          <small role="status">{notice}</small>
        </fieldset>
      )}

      {pupilMode && (
        <>
          <p>Read the passage and answer the questions.</p>

          {passagePreview}

          {data.questions.map((question, index) => (
            <div className="rp-box" key={question.id}>
              {question.type === "Matching" && <strong>Question {numberAt(index)}</strong>}
              <PassageEditor question={question} number={numberAt(index)} pupil={true}
                onSave={()=>false} onResult={onSaveAnswer} />
            </div>
          ))}
        </>
      )}

      <style jsx global>{`
        .rp {
          color: #344054;
          font-family: Arial, sans-serif;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .rp * {
          box-sizing: border-box;
        }

        .rp-fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .rp-box {
          border: 1px solid #d8c9f3;
          border-radius: 10px;
          background: white;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .rp-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .rp-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .rp-input {
          width: 100%;
          border: 1px solid #cfc2e8;
          border-radius: 7px;
          padding: 12px;
        }

        .rp textarea {
          resize: vertical;
        }

        .rp button,
        .rp select {
          border: 1px solid #cbb8ee;
          border-radius: 7px;
          padding: 9px 12px;
          background: white;
          color: #6240b5;
          cursor: pointer;
        }

        .rp button:focus-visible,
        .rp input:focus-visible,
        .rp textarea:focus-visible,
        .rp select:focus-visible {
          outline: 2px solid #7540db;
          outline-offset: 2px;
        }

        .rp button:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .rp button.rp-active {
          background: #7540db;
          color: white;
        }

        .rp-settings {
          background: #f6f1ff;
          border: 1px solid #ded1f5;
          border-radius: 8px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .rp label:not(.mq label) {
          font-size: 13px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .rp-image-grid {
          display: grid;
          gap: 10px;
          width: 100%;
        }

        .rp-image-grid img {
          width: 100%;
          max-width: 100%;
          object-fit: contain;
          border-radius: 6px;
        }

        .rp-upload {
          border: 1px dashed #b99be9;
          background: #faf7ff;
          border-radius: 8px;
          min-height: 120px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-width: 0;
        }

        .rp-upload img {
          height: 110px;
        }

        .rp-upload-label {
          color: #7540db;
          cursor: pointer;
          text-align: center;
          width: 100%;
        }

        .rp-upload-label input {
          width: 100%;
          font-size: 11px;
        }

        .rp-preview {
          background: #edf4ff;
          border: 1px solid #91afd0;
          border-radius: 8px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .rp-passage-text {
          padding: 8px;
          flex: 1;
          min-width: 0;
        }

        .rp-side-preview {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rp-preview-images {
          display: grid;
          gap: 8px;
          margin: 8px auto;
          padding: 8px;
          border: 1px solid #91afd0;
          border-radius: 6px;
          background: white;
          align-items: center;
          justify-items: center;
        }

        .rp-preview-images img {
          display: block;
          width: 100%;
          height: auto;
          aspect-ratio: 1 / 1;
          object-fit: contain;
          min-width: 0;
          border: 1px solid #91afd0;
          border-radius: 4px;
          padding: 4px;
          background: white;
        }

        .rp-side-preview .rp-preview-images {
          max-width: 40%;
          flex-shrink: 0;
        }

        .rp button.rp-add {
          width: 100%;
          border: 1px dashed #7540db;
          background: #f3edff;
          padding: 14px;
          font-weight: bold;
        }

        .rp button.rp-save {
          background: #7540db;
          color: white;
          padding: 12px 22px;
          font-weight: bold;
        }

        .rp button.rp-delete {
          color: #dc2626;
          border-color: #efb7b7;
          background: #fff1f1;
        }

        .rp-placeholder {
          background: #f5f5f5;
          border-radius: 6px;
          padding: 12px;
          color: #667085;
        }

        .rp-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: #0006;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .rp-modal {
          background: white;
          border-radius: 14px;
          padding: 20px;
          width: 650px;
          max-width: 100%;
          max-height: 85vh;
          overflow: auto;
        }

        .rp-type-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-top: 16px;
        }

        .rp-type-grid button {
          text-align: left;
          padding: 14px;
        }

        .rp hr {
          border: 0;
          border-top: 1px solid #e2d8f4;
          width: 100%;
        }

        @media (max-width: 600px) {
          .rp-side-preview {
            flex-direction: column;
          }

          .rp-side-preview .rp-preview-images {
            max-width: 100%;
          }

          .rp-image-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }

          .rp-type-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
