
"use client";

import { useState, useRef, type CSSProperties } from "react";
import type { QuizDetails } from "../01-settings/QuizSettings";
import ImageUploadSettings, {
  type ImageFormat,
} from "../../shared/ImageUploadSettings";

const fields = [
  "schoolName",
  "assessmentTitle",
  "name",
  "subject",
  "year",
  "timeLimit",
  "marks",
  "preparedBy",
  "instructions",
  "pupilName",
  "className",
  "code",
] as const;

type Field = typeof fields[number];

type Format = {
  font: string;
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: CSSProperties["textAlign"];
  color: string;
  highlight: string;
  spacing: number;
  hidden: boolean;
  language: string;
};

type CoverImage = {
  id: string;
  src: string;
  format: ImageFormat;
};

type Config = {
  styles: Partial<Record<Field, Format>>;
  logoSize: number;
  logoAlign: CSSProperties["textAlign"];
  images?: CoverImage[];
  border: string;
  background: string;
};

const labels: Record<Field, string> = {
  schoolName: "School Name",
  assessmentTitle: "Assessment Title",
  name: "Quiz Name",
  subject: "Subject",
  year: "Year / Level",
  timeLimit: "Duration",
  marks: "Total Marks",
  preparedBy: "Prepared By",
  instructions: "General Instructions",
  pupilName: "Pupil Name",
  className: "Class",
  code: "Quiz Code",
};

const fonts: Record<string, string[]> = {
  "English / Malay": [
    "Arial",
    "Times New Roman",
    "Calibri",
    "Verdana",
    "Georgia",
  ],
  Tamil: ["Noto Sans Tamil", "Latha"],
  Chinese: ["Noto Sans SC", "SimSun"],
  Hindi: ["Noto Sans Devanagari", "Mangal"],
  Jawi: ["Noto Naskh Arabic", "Arial"],
};

function config(d: QuizDetails): Config {
  const base: Config = {
    styles: {},
    logoSize: 90,
    logoAlign: "center",
    border: "#6d28d9",
    background: "#ffffff",
  };

  try {
    return {
      ...base,
      ...JSON.parse(d.coverFormatting || "{}"),
    };
  } catch {
    return base;
  }
}

function emptyImage(id: string): CoverImage {
  return {
    id,
    src: "",
    format: {
      size: "Medium",
      fit: "contain",
    },
  };
}

function getImages(
  details: QuizDetails,
  c: Config
): CoverImage[] {
  if (Array.isArray(c.images) && c.images.length) {
    return c.images.map((image, index) => ({
      ...image,
      id: image.id || `cover-image-${index}`,
    }));
  }

  return [
    {
      id: "legacy-logo",
      src: details.coverLogo || "",
      format: {
        size: "Medium",
        fit: "contain",
      },
    },
  ];
}

function format(c: Config, k: Field): Format {
  return {
    font: "Arial",
    size:
      k === "name"
        ? 28
        : k === "assessmentTitle"
        ? 24
        : 14,
    bold: [
      "name",
      "assessmentTitle",
      "schoolName",
      "subject",
    ].includes(k),
    italic: false,
    underline: false,
    align:
      k === "instructions"
        ? "justify"
        : [
            "pupilName",
            "className",
            "timeLimit",
            "marks",
            "code",
          ].includes(k)
        ? "left"
        : "center",
    color: "#27272a",
    highlight: "#ffffff",
    spacing: 1.5,
    hidden: k === "code",
    language: "English / Malay",
    ...c.styles[k],
  };
}

/* =========================================
   COVER PAGE — SHARED PREVIEW
========================================= */

export default function QuizCoverPage({
  details,
  onStart,
  totalMarks,
  quizCode,
}: {
  details: QuizDetails;
  onStart?: () => void;
  totalMarks?: number;
  quizCode?: string;
}) {
  const c = config(details);

  const images = getImages(details, c).filter(
    (image) => image.src
  );

  const values: Record<Field, string> = {
    schoolName: details.schoolName || "",
    assessmentTitle:
      details.assessmentTitle || "ASSESSMENT PAPER",
    name: details.name,
    subject: details.subject,
    year: details.year || details.level,
    timeLimit: details.timeLimit
      ? `Duration: ${details.timeLimit} minutes`
      : "No time limit",
    marks:
      totalMarks === undefined
        ? "Total Marks: —"
        : `Total Marks: ${totalMarks}`,
    preparedBy: details.preparedBy
      ? `Prepared by: ${details.preparedBy}`
      : "",
    instructions: details.instructions,
    pupilName: "Name: ________________________",
    className: "Class: ________________________",
    code: quizCode ? `Quiz Code: ${quizCode}` : "",
  };

  return (
    <section
      style={{
        boxSizing: "border-box",
        width: "100%",
        minHeight: 550,
        border: `2px solid ${c.border}`,
        padding: 24,
        background: c.background,
        color: "#27272a",
        overflowWrap: "anywhere",
      }}
    >
      {/* COVER IMAGES */}

      {details.coverLogoMode === "school" &&
        images.length > 0 && (
          <div
            style={{
              display: "flex",
              width: "100%",
              boxSizing: "border-box",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 20,
              justifyContent:
                c.logoAlign === "left"
                  ? "flex-start"
                  : c.logoAlign === "right"
                  ? "flex-end"
                  : c.logoAlign === "justify"
                  ? images.length === 1
                    ? "center"
                    : "space-between"
                  : "center",
            }}
          >
            {images.map((image, index) => {
              const size =
                image.format.size === "Small"
                  ? 60
                  : image.format.size === "Large"
                  ? 140
                  : 100;

              return (
                <img
                  key={image.id}
                  src={image.src}
                  alt={`Cover image ${index + 1}`}
                  style={{
                    display: "block",
                    flex: "0 1 auto",
                    width: size,
                    height: size,
                    maxWidth: "100%",
                    objectFit: image.format.fit,
                    margin: 0,
                    padding: 0,
                    border: 0,
                  }}
                />
              );
            })}
          </div>
        )}

      {/* COVER PAGE TEXT */}

      {fields.map((k) => {
        const f = format(c, k);

        return !f.hidden && values[k] ? (
          <div
            key={k}
            style={{
              margin: "14px 0",
              whiteSpace: "pre-wrap",
              fontFamily: f.font,
              fontSize: f.size,
              fontWeight: f.bold ? 700 : 400,
              fontStyle: f.italic ? "italic" : "normal",
              textDecoration: f.underline
                ? "underline"
                : "none",
              textAlign: f.align,
              color: f.color,
              lineHeight: f.spacing,
            }}
          >
            <span
              style={{
                backgroundColor: f.highlight,
              }}
            >
              {values[k]}
            </span>
          </div>
        ) : null;
      })}

      {onStart && (
        <div style={{ textAlign: "center", marginTop: 30 }}>
          <button
            type="button"
            onClick={onStart}
            style={{
              background: "#047857",
              color: "white",
              padding: "12px 24px",
              border: 0,
              borderRadius: 8,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Start Quiz →
          </button>
        </div>
      )}
    </section>
  );
}

/* =========================================
   TEACHER COVER PAGE EDITOR
========================================= */

export function CoverEditor({
  details,
  onChange,
}: {
  details: QuizDetails;
  onChange: (patch: Partial<QuizDetails>) => void;
}) {
  const [open, setOpen] = useState<Field | null>(null);

  const c = config(details);

  const latest = useRef({ details, c });
  latest.current = { details, c };

  const images = getImages(details, c);

  function change(patch: Partial<Config>) {
    const next = {
      ...latest.current.c,
      ...patch,
    };

    latest.current.c = next;

    onChange({
      coverFormatting: JSON.stringify(next),
    });
  }

  function edit(k: Field, patch: Partial<Format>) {
    const current = latest.current.c;

    change({
      styles: {
        ...current.styles,
        [k]: {
          ...format(current, k),
          ...patch,
        },
      },
    });
  }

  function changeImageCount(count: number) {
    const current = getImages(
      latest.current.details,
      latest.current.c
    );

    if (
      count < current.length &&
      current.slice(count).some((image) => image.src)
    ) {
      if (
        !window.confirm(
          "Remove the extra images?"
        )
      ) {
        return;
      }
    }

    change({
      images: Array.from(
        { length: count },
        (_, index) =>
          current[index] ??
          emptyImage(
            `cover-${Date.now()}-${index}`
          )
      ),
    });
  }

  function updateImage(
    id: string,
    patch: Partial<CoverImage>
  ) {
    const current = getImages(
      latest.current.details,
      latest.current.c
    );

    change({
      images: current.map((image) =>
        image.id === id
          ? { ...image, ...patch }
          : image
      ),
    });
  }

  function removeImage(id: string) {
    const current = getImages(
      latest.current.details,
      latest.current.c
    );

    const image = current.find(
      (item) => item.id === id
    );

    if (
      image?.src &&
      !window.confirm("Remove this image?")
    ) {
      return;
    }

    const next = current.filter(
      (item) => item.id !== id
    );

    change({
      images: next.length
        ? next
        : [emptyImage(`cover-${Date.now()}`)],
    });
  }

  const editable = [
    "schoolName",
    "assessmentTitle",
    "preparedBy",
    "instructions",
  ] as const;

  return (
    <div className="cover-grid">
      <div className="cover-controls">
        <h4>TEACHER SETTINGS</h4>

        {/* SCHOOL LOGO / COVER IMAGES */}

        <label className="cover-checkbox">
          <input
            type="checkbox"
            checked={
              details.coverLogoMode === "school"
            }
            onChange={(e) =>
              onChange({
                coverLogoMode: e.target.checked
                  ? "school"
                  : "none",
              })
            }
          />
          School Logo / Cover Images
        </label>

        {details.coverLogoMode === "school" && (
          <div className="cover-image-section">
            <div className="cover-image-header">
              SCHOOL LOGO / COVER IMAGES
            </div>

            <div className="cover-image-toolbar">
              <label>
                Number of Images
                <select
                  value={images.length}
                  onChange={(e) =>
                    changeImageCount(
                      Number(e.target.value)
                    )
                  }
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Image" : "Images"}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Image Arrangement
                <select
                  value={c.logoAlign || "center"}
                  onChange={(e) =>
                    change({
                      logoAlign:
                        e.target.value as CSSProperties["textAlign"],
                    })
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Centre</option>
                  <option value="right">Right</option>
                  <option value="justify">Justify</option>
                </select>
              </label>
            </div>

            <div className="image-align-buttons">
              {(
                [
                  "left",
                  "center",
                  "right",
                  "justify",
                ] as const
              ).map((alignment) => (
                <button
                  type="button"
                  key={alignment}
                  aria-pressed={
                    c.logoAlign === alignment
                  }
                  onClick={() =>
                    change({
                      logoAlign: alignment,
                    })
                  }
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M3 5h18 M3 19h18" />
                    {alignment === "left" && (
                      <path d="M3 10h12 M3 14h12" />
                    )}
                    {alignment === "center" && (
                      <path d="M6 10h12 M6 14h12" />
                    )}
                    {alignment === "right" && (
                      <path d="M9 10h12 M9 14h12" />
                    )}
                    {alignment === "justify" && (
                      <path d="M3 10h18 M3 14h18" />
                    )}
                  </svg>

                  {alignment === "left"
                    ? "Left"
                    : alignment === "center"
                    ? "Centre"
                    : alignment === "right"
                    ? "Right"
                    : "Justify"}
                </button>
              ))}
            </div>

            {/* EXISTING SHARED IMAGE UPLOAD */}

            {images.map((image, index) => (
              <div
                className="cover-image-card"
                key={image.id}
              >
                <div className="cover-row">
                  <strong>Image {index + 1}</strong>

                  <button
                    type="button"
                    className="delete-image"
                    onClick={() =>
                      removeImage(image.id)
                    }
                  >
                    Delete
                  </button>
                </div>

                <ImageUploadSettings
                  value={image.src}
                  format={image.format}
                  onChange={(src) =>
                    updateImage(image.id, { src })
                  }
                  onFormat={(format) =>
                    updateImage(image.id, { format })
                  }
                />
              </div>
            ))}

            {images.length < 6 && (
              <button
                type="button"
                className="add-cover-image"
                onClick={() =>
                  changeImageCount(images.length + 1)
                }
              >
                ＋ Add Image
              </button>
            )}
          </div>
        )}

        {/* INDIVIDUAL TEXT SETTINGS */}

        {fields.map((k) => {
          const f = format(c, k);
          const isEditable = editable.some(
            (x) => x === k
          );

          return (
            <div className="cover-field" key={k}>
              <div className="cover-row">
                <strong>{labels[k]}</strong>

                <label className="cover-checkbox">
                  <input
                    type="checkbox"
                    checked={!f.hidden}
                    onChange={(e) =>
                      edit(k, {
                        hidden: !e.target.checked,
                      })
                    }
                  />
                  Show
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setOpen(open === k ? null : k)
                  }
                >
                  ⚙ Settings
                </button>
              </div>

              {isEditable ? (
                k === "instructions" ? (
                  <textarea
                    rows={4}
                    value={details.instructions}
                    onChange={(e) =>
                      onChange({
                        instructions: e.target.value,
                      })
                    }
                  />
                ) : (
                  <input
                    value={
                      details[
                        k as typeof editable[number]
                      ] || ""
                    }
                    onChange={(e) =>
                      onChange({
                        [k]: e.target.value,
                      })
                    }
                  />
                )
              ) : (
                <small>
                  {k === "marks"
                    ? "Calculated after questions are saved"
                    : k === "code"
                    ? "Assigned quiz code"
                    : k === "pupilName" ||
                      k === "className"
                    ? "Blank space"
                    : "Automatic from Quiz Settings"}
                </small>
              )}

              {open === k && (
                <div className="cover-format">
                  <div className="format-grid">
                    <label>
                      Language
                      <select
                        value={f.language}
                        onChange={(e) =>
                          edit(k, {
                            language: e.target.value,
                            font: fonts[e.target.value][0],
                          })
                        }
                      >
                        {Object.keys(fonts).map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Font Style
                      <select
                        value={f.font}
                        onChange={(e) =>
                          edit(k, {
                            font: e.target.value,
                          })
                        }
                      >
                        {(
                          fonts[f.language] ||
                          fonts["English / Malay"]
                        ).map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Font Size
                      <input
                        type="number"
                        min={10}
                        max={48}
                        value={f.size}
                        onChange={(e) =>
                          edit(k, {
                            size: Math.max(
                              10,
                              Math.min(
                                48,
                                Number(e.target.value)
                              )
                            ),
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="cover-row">
                    <button
                      type="button"
                      aria-pressed={f.bold}
                      onClick={() =>
                        edit(k, { bold: !f.bold })
                      }
                    >
                      <b>B</b>
                    </button>

                    <button
                      type="button"
                      aria-pressed={f.italic}
                      onClick={() =>
                        edit(k, { italic: !f.italic })
                      }
                    >
                      <i>I</i>
                    </button>

                    <button
                      type="button"
                      aria-pressed={f.underline}
                      onClick={() =>
                        edit(k, {
                          underline: !f.underline,
                        })
                      }
                    >
                      <u>U</u>
                    </button>
                  </div>

                  <label>Text Alignment</label>

                  <div className="cover-row">
                    {(
                      [
                        "left",
                        "center",
                        "right",
                        "justify",
                      ] as const
                    ).map((alignment) => (
                      <button
                        type="button"
                        key={alignment}
                        aria-pressed={
                          f.align === alignment
                        }
                        onClick={() =>
                          edit(k, {
                            align: alignment,
                          })
                        }
                      >
                        {alignment === "center"
                          ? "Centre"
                          : alignment.charAt(0).toUpperCase() +
                            alignment.slice(1)}
                      </button>
                    ))}
                  </div>

                  <div className="format-grid">
                    <label>
                      Text Colour
                      <input
                        type="color"
                        value={f.color}
                        onChange={(e) =>
                          edit(k, {
                            color: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Highlight
                      <input
                        type="color"
                        value={f.highlight}
                        onChange={(e) =>
                          edit(k, {
                            highlight: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Line Spacing
                      <select
                        value={f.spacing}
                        onChange={(e) =>
                          edit(k, {
                            spacing: Number(
                              e.target.value
                            ),
                          })
                        }
                      >
                        {[1, 1.25, 1.5, 2, 2.5].map(
                          (x) => (
                            <option key={x}>{x}</option>
                          )
                        )}
                      </select>
                    </label>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* COVER PAGE COLOURS */}

        <div className="cover-field">
          <strong>Cover Page Appearance</strong>

          <div className="format-grid">
            <label>
              Border Colour
              <input
                type="color"
                value={c.border}
                onChange={(e) =>
                  change({ border: e.target.value })
                }
              />
            </label>

            <label>
              Background Colour
              <input
                type="color"
                value={c.background}
                onChange={(e) =>
                  change({
                    background: e.target.value,
                  })
                }
              />
            </label>
          </div>
        </div>
      </div>

      {/* LIVE COVER PAGE PREVIEW */}

      <div className="cover-preview">
        <h4>LIVE COVER PAGE</h4>

        <QuizCoverPage details={details} />
      </div>

      <style jsx>{`
        .cover-grid {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr) minmax(0, 1fr);
          gap: 12px;
          margin-top: 12px;
          align-items: start;
        }

        .cover-controls,
        .cover-preview {
          min-width: 0;
          background: #ddd6fe;
          padding: 10px;
          border-radius: 8px;
        }

        .cover-preview {
          position: sticky;
          top: 12px;
        }

        .cover-grid h4 {
          background: #4c1d95;
          color: white;
          padding: 12px;
          margin: 0 0 10px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 14px;
        }

        .cover-preview h4 {
          background: #047857;
        }

        .cover-checkbox {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
        }

        .cover-image-section {
          background: white;
          border: 1px solid #a78bfa;
          border-radius: 9px;
          padding: 10px;
          margin: 10px 0;
          display: grid;
          gap: 12px;
        }

        .cover-image-header {
          background: #6d28d9;
          color: white;
          border-radius: 6px;
          padding: 10px;
          font-size: 13px;
          font-weight: 700;
        }

        .cover-image-toolbar {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .cover-image-toolbar label,
        .format-grid label {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #4c1d95;
        }

        .cover-image-toolbar select {
          width: 100%;
          min-width: 0;
          background: white;
          border: 1px solid #c4b5fd;
          border-radius: 6px;
          padding: 9px;
          color: #344054;
          box-sizing: border-box;
        }

        .image-align-buttons {
          display: grid;
          grid-template-columns:
            repeat(4, minmax(0, 1fr));
          gap: 6px;
        }

        .image-align-buttons button {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-width: 0;
          font-size: 11px;
          padding: 9px 3px;
        }

        .cover-image-card {
          border: 1px solid #c4b5fd;
          background: #faf8ff;
          border-radius: 8px;
          padding: 10px;
          min-width: 0;
        }

        .cover-image-card strong {
          color: #4c1d95;
          font-size: 13px;
        }

        .cover-image-card .delete-image {
          color: #b91c1c;
          border-color: #fca5a5;
        }

        .cover-image-section .add-cover-image {
          width: 100%;
          padding: 10px;
          background: #047857;
          border-color: #047857;
          color: white;
          font-weight: 600;
        }

        .cover-field {
          background: white;
          border: 1px solid #c4b5fd;
          border-radius: 6px;
          padding: 10px;
          margin: 8px 0;
          display: grid;
          gap: 8px;
        }

        .cover-row {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .cover-row strong {
          flex: 1;
        }

        .cover-grid button {
          border: 1px solid #a78bfa;
          background: white;
          color: #4c1d95;
          border-radius: 5px;
          padding: 6px 9px;
          cursor: pointer;
        }

        .cover-grid button[aria-pressed="true"] {
          background: #6d28d9;
          color: white;
          border-color: #6d28d9;
        }

        .cover-field > input:not([type="checkbox"]),
        .cover-field > textarea,
        .cover-format select,
        .cover-format input:not([type="color"]) {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          border: 1px solid #c4b5fd;
          padding: 8px;
          border-radius: 4px;
          background: white;
          color: #344054;
        }

        .cover-format {
          display: grid;
          gap: 10px;
          background: #f5f3ff;
          padding: 10px;
          border-radius: 6px;
        }

        .format-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .cover-format label {
          display: grid;
          gap: 4px;
          font-size: 12px;
        }

        input[type="color"] {
          width: 100%;
          height: 32px;
          padding: 2px;
          border: 1px solid #c4b5fd;
          border-radius: 4px;
          cursor: pointer;
          background: white;
        }

        @media (max-width: 800px) {
          .cover-grid {
            grid-template-columns: 1fr;
          }

          .cover-preview {
            position: static;
          }
        }
      `}</style>
    </div>
  );
}
