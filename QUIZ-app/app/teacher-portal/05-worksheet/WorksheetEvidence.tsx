
"use client";

import { useRef, useState } from "react";

import type {
  WorksheetEvidenceItem,
  WorksheetPupilRecord,
} from "./WorksheetMonitoring";

import type {
  WorksheetAssignment,
} from "./WorksheetPage";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

type Props = {
  assignment: WorksheetAssignment;
  pupil: ClassPupil;
  record: WorksheetPupilRecord;

  onSave: (
    record: WorksheetPupilRecord
  ) => Promise<void> | void;

  onClose: () => void;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid image."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Unable to read image."));
    };

    reader.readAsDataURL(file);
  });
}

export default function WorksheetEvidence({
  assignment,
  pupil,
  record,
  onSave,
  onClose,
}: Props) {
  const [images, setImages] = useState<
    WorksheetEvidenceItem[]
  >(() => record.evidence.map(
    (item) => ({ ...item })
  ));

  const [preview, setPreview] =
    useState<WorksheetEvidenceItem | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<WorksheetEvidenceItem | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [changed, setChanged] =
    useState(false);

  const [error, setError] =
    useState("");

  const fileInput =
    useRef<HTMLInputElement>(null);

  const actionLock = useRef(false);

  const busy = uploading || saving;

  async function uploadImages(
    files: FileList | null
  ) {
    if (
      !files ||
      files.length === 0 ||
      actionLock.current
    ) {
      return;
    }

    setError("");

    const selectedFiles = Array.from(files);

    if (
      images.length + selectedFiles.length >
      MAX_IMAGES
    ) {
      setError(
        `Maximum ${MAX_IMAGES} images per worksheet.`
      );
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !ALLOWED_TYPES.includes(file.type) ||
        file.size === 0 ||
        file.size > MAX_FILE_SIZE
    );

    if (invalidFile) {
      setError(
        "Use JPG, PNG or WEBP images up to 5 MB each."
      );
      return;
    }

    actionLock.current = true;
    setUploading(true);

    try {
      const newImages = await Promise.all(
        selectedFiles.map(async (file) => {
          const url = await readImage(file);

          const item: WorksheetEvidenceItem = {
            id: crypto.randomUUID(),
            name: file.name,
            url,
            uploadedAt: new Date().toISOString(),
          };

          return item;
        })
      );

      setImages((previous) => [
        ...previous,
        ...newImages,
      ]);

      setChanged(true);
    } catch {
      setError(
        "Unable to upload images. Please try again."
      );
    } finally {
      actionLock.current = false;
      setUploading(false);
    }
  }

  function deleteImage() {
    if (!deleteTarget || busy) return;

    setImages((previous) =>
      previous.filter(
        (image) => image.id !== deleteTarget.id
      )
    );

    if (preview?.id === deleteTarget.id) {
      setPreview(null);
    }

    setDeleteTarget(null);
    setChanged(true);
  }

  function closeModal() {
    if (busy) return;

    if (
      changed &&
      !window.confirm(
        "Discard unsaved evidence changes?"
      )
    ) {
      return;
    }

    onClose();
  }

  async function saveEvidence() {
    if (actionLock.current) return;

    actionLock.current = true;
    setSaving(true);
    setError("");

    try {
      await onSave({
        ...record,
        evidence: images.map(
          (item) => ({ ...item })
        ),
      });

      setChanged(false);
      onClose();
    } catch {
      setError(
        "Unable to save evidence. Please try again."
      );
    } finally {
      actionLock.current = false;
      setSaving(false);
    }
  }

  const information = [
    ["Pupil Name", pupil.name],
    ["Worksheet Code", assignment.code],
    ["Subject", assignment.subjectName],
    [
      "Marks",
      record.marks === null
        ? `— / ${assignment.totalMarks}`
        : `${record.marks} / ${assignment.totalMarks}`,
    ],
  ];

  return (
    <div
      className="evidence-overlay"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (preview) {
            setPreview(null);
          } else if (deleteTarget) {
            setDeleteTarget(null);
          } else {
            closeModal();
          }
        }
      }}
    >
      <section
        className="evidence-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-title"
      >
        <div className="modal-heading">
          <h2 id="evidence-title">
            WORKSHEET EVIDENCE
          </h2>

          <button
            type="button"
            className="close-button"
            aria-label="Close evidence"
            disabled={busy}
            onClick={closeModal}
            autoFocus
          >
            ×
          </button>
        </div>

        <div className="modal-content">
          <table className="information-table">
            <tbody>
              {information.map(
                ([label, value]) => (
                  <tr key={label}>
                    <th scope="row">
                      {label}
                    </th>

                    <td dir="auto">
                      {value}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(event) => {
              const files = event.target.files;

              void uploadImages(files);

              event.target.value = "";
            }}
          />

          <button
            type="button"
            className="upload-box"
            disabled={
              busy ||
              images.length >= MAX_IMAGES
            }
            onClick={() =>
              fileInput.current?.click()
            }
          >
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="2"
              />

              <circle
                cx="8.5"
                cy="8.5"
                r="1.5"
              />

              <path d="m3 17 5-5 4 4 4-5 5 6" />
            </svg>

            <strong>
              {uploading
                ? "Uploading..."
                : "+ Upload Images"}
            </strong>

            <span>
              JPG, PNG, WEBP · Max 5 MB each
            </span>
          </button>

          <div className="gallery-heading">
            <h3>Uploaded Evidence</h3>

            <span>
              {images.length} / {MAX_IMAGES}
            </span>
          </div>

          <div className="image-grid">
            {images.map((image, index) => (
              <div
                className="image-card"
                key={image.id}
              >
                <button
                  type="button"
                  className="image-preview"
                  onClick={() =>
                    setPreview(image)
                  }
                  aria-label={
                    `View evidence ${index + 1}`
                  }
                >
                  <img
                    src={image.url}
                    alt={`Worksheet evidence ${index + 1}`}
                  />
                </button>

                <div className="image-details">
                  <strong>
                    Evidence {index + 1}
                  </strong>

                  <span
                    className="file-name"
                    title={image.name}
                    dir="auto"
                  >
                    {image.name}
                  </span>

                  <div className="image-actions">
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() =>
                        setPreview(image)
                      }
                    >
                      View
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      disabled={busy}
                      aria-label={
                        `Delete evidence ${index + 1}`
                      }
                      onClick={() =>
                        setDeleteTarget(image)
                      }
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V3h8v3" />
                        <path d="M5 6l1 15h12l1-15" />
                        <path d="M10 10v7M14 10v7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {images.length === 0 && (
            <p className="empty">
              No evidence uploaded
            </p>
          )}

          {deleteTarget && (
            <div className="delete-confirm">
              <p>
                Delete this evidence image?
              </p>

              <div className="confirm-actions">
                <button
                  type="button"
                  className="outline-button"
                  onClick={() =>
                    setDeleteTarget(null)
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="danger-button"
                  disabled={busy}
                  onClick={deleteImage}
                >
                  Delete
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="outline-button"
              disabled={busy}
              onClick={closeModal}
            >
              Close
            </button>

            <button
              type="button"
              className="save-button"
              disabled={
                busy ||
                !changed ||
                deleteTarget !== null
              }
              onClick={saveEvidence}
            >
              {saving
                ? "Saving..."
                : "Save Evidence"}
            </button>
          </div>
        </div>
      </section>

      {preview && (
        <div
          className="preview-overlay"
          onClick={() =>
            setPreview(null)
          }
        >
          <section
            className="full-preview"
            role="dialog"
            aria-modal="true"
            aria-label="Evidence image preview"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="preview-heading">
              <span dir="auto">
                {preview.name}
              </span>

              <button
                type="button"
                className="close-button"
                aria-label="Close image preview"
                autoFocus
                onClick={() =>
                  setPreview(null)
                }
              >
                ×
              </button>
            </div>

            <div className="full-image">
              <img
                src={preview.url}
                alt="Full worksheet evidence"
              />
            </div>
          </section>
        </div>
      )}

      <style jsx>{`
        .evidence-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .evidence-modal {
          width: 100%;
          max-width: 760px;
          max-height: 92vh;
          overflow-y: auto;
          background: #ffffff;
          color: #111827;
          border: 2px solid #4c1d95;
          border-radius: 12px;
        }

        .modal-heading,
        .preview-heading {
          padding: 14px 18px;
          background: #4c1d95;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
        }

        .close-button {
          width: 30px;
          height: 30px;
          flex-shrink: 0;
          border: 1px solid #a78bfa;
          border-radius: 5px;
          background: transparent;
          color: #ffffff;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
        }

        .modal-content {
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .information-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 11px 12px;
          vertical-align: middle;
        }

        th {
          width: 40%;
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
          text-align: start;
        }

        td {
          text-align: center;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .upload-box {
          width: 100%;
          min-height: 145px;
          padding: 20px;
          border: 2px dashed #a78bfa;
          border-radius: 10px;
          background: #faf5ff;
          color: #4c1d95;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
        }

        .upload-box strong {
          font-size: 16px;
        }

        .upload-box span {
          font-size: 12px;
          color: #64748b;
        }

        .gallery-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
        }

        .gallery-heading span {
          color: #64748b;
          font-size: 13px;
        }

        .image-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 14px;
        }

        .image-card {
          min-width: 0;
          border: 1px solid #a78bfa;
          border-radius: 9px;
          overflow: hidden;
          background: #ffffff;
        }

        .image-preview {
          width: 100%;
          height: 240px;
          padding: 0;
          border: 0;
          background: #e2e8f0;
          display: block;
          overflow: hidden;
          cursor: zoom-in;
        }

        .image-preview img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .image-details {
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .image-details strong {
          font-size: 14px;
        }

        .file-name {
          font-size: 12px;
          color: #64748b;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .image-actions,
        .modal-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .outline-button {
          padding: 8px 15px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .delete-button {
          width: 34px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #fca5a5;
          border-radius: 6px;
          background: #ffffff;
          color: #b91c1c;
          cursor: pointer;
        }

        .save-button {
          padding: 11px 22px;
          border: 1px solid #34d399;
          border-radius: 7px;
          background: #065f46;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .delete-confirm {
          padding: 15px;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          background: #fff7f7;
        }

        .delete-confirm p {
          margin: 0 0 12px;
          font-size: 14px;
          color: #991b1b;
        }

        .confirm-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .danger-button {
          padding: 8px 16px;
          border: 1px solid #dc2626;
          border-radius: 6px;
          background: #b91c1c;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
        }

        .preview-overlay {
          position: fixed;
          inset: 0;
          z-index: 1100;
          background: rgba(0, 0, 0, 0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .full-preview {
          width: 100%;
          max-width: 1000px;
          max-height: 94vh;
          overflow: auto;
          background: #111827;
          border: 2px solid #a78bfa;
          border-radius: 10px;
        }

        .preview-heading span {
          min-width: 0;
          overflow-wrap: anywhere;
          font-size: 14px;
        }

        .full-image {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
        }

        .full-image img {
          max-width: 100%;
          max-height: 78vh;
          object-fit: contain;
          display: block;
        }

        .empty {
          margin: 0;
          padding: 20px;
          color: #64748b;
          text-align: center;
          font-size: 14px;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 14px;
          text-align: center;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .evidence-overlay {
            padding: 10px;
          }

          .modal-content {
            padding: 14px;
          }

          .image-grid {
            gap: 10px;
          }

          .image-preview {
            height: 170px;
          }

          .image-details {
            padding: 9px;
          }

          th,
          td {
            padding: 10px 8px;
          }
        }
      `}</style>
    </div>
  );
}
