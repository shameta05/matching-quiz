
"use client";

import type {
  AdditionalInfoItem,
} from "../05-worksheet/WorksheetPage";

export type {
  AdditionalInfoItem,
} from "../05-worksheet/WorksheetPage";

type Props = {
  value: AdditionalInfoItem[];

  onChange: (
    items: AdditionalInfoItem[]
  ) => void;

  disabled?: boolean;
};

export function validateAdditionalInformation(
  items: AdditionalInfoItem[]
): string | null {
  for (const item of items) {
    const heading = item.heading.trim();
    const content = item.content.trim();

    if (!heading && !content) {
      continue;
    }

    if (!heading || !content) {
      return "Complete both the heading and content.";
    }
  }

  return null;
}

export function cleanAdditionalInformation(
  items: AdditionalInfoItem[]
): AdditionalInfoItem[] {
  return items
    .filter(
      (item) =>
        item.heading.trim() &&
        item.content.trim()
    )
    .map((item) => ({
      ...item,
      heading: item.heading.trim(),
    }));
}

export function extractLearningStandard(
  items: AdditionalInfoItem[]
): string {
  return items
    .filter(
      (item) =>
        item.heading
          .trim()
          .toLowerCase() ===
          "learning standard" &&
        item.content.trim()
    )
    .map((item) => item.content)
    .join("\n");
}

export function getPupilAdditionalInformation(
  items: AdditionalInfoItem[]
): AdditionalInfoItem[] {
  return cleanAdditionalInformation(
    items
  ).filter(
    (item) => item.showToPupils
  );
}

export default function AdditionalInformation({
  value,
  onChange,
  disabled = false,
}: Props) {

  function addInformation() {
    if (disabled) return;

    onChange([
      ...value,
      {
        id: crypto.randomUUID(),
        heading: "",
        content: "",
        showToPupils: false,
      },
    ]);
  }

  function updateInformation(
    id: string,
    changes: Partial<
      Omit<AdditionalInfoItem, "id">
    >
  ) {
    if (disabled) return;

    onChange(
      value.map((item) =>
        item.id === id
          ? {
              ...item,
              ...changes,
            }
          : item
      )
    );
  }

  function deleteInformation(
    id: string
  ) {
    if (disabled) return;

    const item = value.find(
      (entry) => entry.id === id
    );

    if (!item) return;

    if (
      (
        item.heading.trim() ||
        item.content.trim()
      ) &&
      !window.confirm(
        "Delete this information?"
      )
    ) {
      return;
    }

    onChange(
      value.filter(
        (entry) => entry.id !== id
      )
    );
  }

  return (
    <section className="additional-information">

      <div className="section-heading">

        <h3>Additional Information</h3>

        <button
          type="button"
          className="add-button"
          disabled={disabled}
          onClick={addInformation}
        >
          + Add
        </button>

      </div>

      {value.map((item, index) => (
        <div
          key={item.id}
          className="information-card"
        >

          <div className="information-heading">

            <span>
              Information {index + 1}
            </span>

            <button
              type="button"
              className="delete-button"
              aria-label={
                `Delete information ${index + 1}`
              }
              title="Delete Information"
              disabled={disabled}
              onClick={() =>
                deleteInformation(
                  item.id
                )
              }
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18"/>
                <path d="M8 6V3h8v3"/>
                <path d="M5 6l1 15h12l1-15"/>
                <path d="M10 10v7M14 10v7"/>
              </svg>
            </button>

          </div>

          <div className="field">

            <label
              htmlFor={
                `info-heading-${item.id}`
              }
            >
              Heading
            </label>

            <input
              id={
                `info-heading-${item.id}`
              }
              type="text"
              dir="auto"
              value={item.heading}
              placeholder="Enter heading"
              disabled={disabled}
              onChange={(event) =>
                updateInformation(
                  item.id,
                  {
                    heading:
                      event.target.value,
                  }
                )
              }
            />

          </div>

          <div className="field">

            <label
              htmlFor={
                `info-content-${item.id}`
              }
            >
              Content
            </label>

            <textarea
              id={
                `info-content-${item.id}`
              }
              dir="auto"
              rows={3}
              value={item.content}
              placeholder="Enter content"
              disabled={disabled}
              onChange={(event) =>
                updateInformation(
                  item.id,
                  {
                    content:
                      event.target.value,
                  }
                )
              }
            />

          </div>

          <label className="visibility-option">

            <input
              type="checkbox"
              checked={
                item.showToPupils
              }
              disabled={disabled}
              onChange={(event) =>
                updateInformation(
                  item.id,
                  {
                    showToPupils:
                      event.target.checked,
                  }
                )
              }
            />

            Show to Pupils

          </label>

        </div>
      ))}

      <style jsx>{`
        .additional-information {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          gap: 15px;

          color: #111827;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        h3 {
          margin: 0;
          color: #30145e;
          font-size: 17px;
          font-weight: 700;
        }

        .add-button {
          padding: 9px 18px;

          background: #4c1d95;
          border: 1px solid #a78bfa;
          border-radius: 6px;

          color: #ffffff;
          font-size: 13px;
          font-weight: 600;

          cursor: pointer;
        }

        .information-card {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          padding: 16px;

          background: #ffffff;
          border: 1px solid #94a3b8;
          border-radius: 8px;

          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .information-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;

          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
        }

        .delete-button {
          display: flex;
          align-items: center;
          justify-content: center;

          width: 32px;
          height: 32px;

          background: #fff1f2;
          border: 1px solid #fca5a5;
          border-radius: 5px;

          color: #b91c1c;
          cursor: pointer;
        }

        .delete-button:hover:not(:disabled) {
          background: #fee2e2;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .field label {
          color: #334155;
          font-size: 13px;
          font-weight: 600;
        }

        input[type="text"],
        textarea {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          padding: 11px;

          background: #ffffff;
          border: 1px solid #94a3b8;
          border-radius: 6px;

          color: #111827;
          font: inherit;
          font-size: 14px;
          line-height: 1.6;
          text-align: start;
        }

        textarea {
          min-height: 90px;
          resize: vertical;
        }

        .visibility-option {
          display: flex;
          align-items: center;
          gap: 9px;

          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }

        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          margin: 0;
          accent-color: #4c1d95;
          cursor: pointer;
        }

        button:disabled,
        input:disabled,
        textarea:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .information-card {
            padding: 12px;
          }

          h3 {
            font-size: 15px;
          }
        }
      `}</style>

    </section>
  );
}
