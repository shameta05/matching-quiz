"use client";

import {
  useId,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";

export type QuestionHeaderProps = {
  title: string;
  issues?: readonly string[];
  onDelete?: () => void;
  deleteDisabled?: boolean;
  defaultOpen?: boolean;
  children?: ReactNode;
};

const QUESTION_COLORS = [
  "#6D28D9",
  "#BE185D",
  "#15803D",
  "#4D7C0F",
  "#A16207",
  "#1D4ED8",
  "#3F3F46",
  "#C2410C",
  "#0F766E",
  "#86198F",
];

export default function QuestionHeader({
  title,
  issues = [],
  onDelete,
  deleteDisabled = false,
  defaultOpen = false,
  children,
}: QuestionHeaderProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const invalid = issues.length > 0;

  const match = title.match(
    /(?:question|block|set|pair|word|round|item)\s*#?\s*(\d+)/i
  );

  const questionNumber = Math.max(
    1,
    Number(match?.[1] || 1)
  );

  const questionColor =
    QUESTION_COLORS[
      (questionNumber - 1) % QUESTION_COLORS.length
    ];

  const headerColor = invalid
    ? "#B91C1C"
    : questionColor;

  return (
    <div
      className={`eqh-card ${
        invalid ? "eqh-invalid" : ""
      }`}
      style={
        {
          "--question-color": headerColor,
        } as CSSProperties
      }
    >
      <div className="eqh-header">
        <button
          type="button"
          className="eqh-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          <span
            className="eqh-chevron"
            aria-hidden="true"
          >
            {open ? "▾" : "▸"}
          </span>

          <span className="eqh-title">
            {title}
          </span>

          <span
            className={`eqh-status ${
              invalid
                ? "eqh-error"
                : "eqh-complete"
            }`}
          >
            {invalid
              ? "⚠ Action Required"
              : "✓ Complete"}
          </span>
        </button>

        {onDelete && (
          <button
            type="button"
            className="eqh-delete"
            disabled={deleteDisabled}
            title={`Delete ${title}`}
            aria-label={`Delete ${title}`}
            onClick={() => {
              if (
                window.confirm(
                  `Delete ${title}? This cannot be undone in the editor.`
                )
              ) {
                onDelete();
              }
            }}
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
              <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
            </svg>
          </button>
        )}
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="eqh-body"
      >
        {invalid && (
          <div
            className="eqh-warning"
            role="alert"
          >
            <strong>Please complete:</strong>

            <ul>
              {issues.map((issue, i) => (
                <li key={i}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        {children}
      </div>

      <style jsx>{`
        .eqh-card {
          border: 2px solid var(--question-color);
          border-radius: 10px;
          margin: 12px 0;
          background: #ffffff;
          overflow: hidden;
          min-width: 0;
        }

        .eqh-header {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--question-color);
          padding: 7px 12px;
        }

        .eqh-toggle {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 0;
          border: 0;
          background: transparent;
          color: #ffffff;
          padding: 8px 2px;
          text-align: left;
          cursor: pointer;
          font: inherit;
        }

        .eqh-title {
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
          flex: 1;
          min-width: 0;
        }

        .eqh-chevron {
          flex-shrink: 0;
          font-size: 18px;
          color: white;
        }

        .eqh-status {
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .eqh-complete {
          color: #ffffff;
        }

        .eqh-error {
          color: #ffffff;
        }

        .eqh-delete {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 34px;
          height: 34px;
          border: 1px solid #fecaca;
          border-radius: 6px;
          background: #ffffff;
          color: #dc2626;
          cursor: pointer;
        }

        .eqh-delete:hover:not(:disabled) {
          background: #fee2e2;
        }

        .eqh-delete:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .eqh-body {
          padding: 14px;
          background: #ffffff;
        }

        .eqh-body[hidden] {
          display: none;
        }

        .eqh-warning {
          border: 1px solid #efb4b4;
          background: #fff4f4;
          color: #b91c1c;
          padding: 10px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 10px;
        }

        .eqh-warning ul {
          margin: 5px 0 0;
          padding-left: 20px;
        }

        button:focus-visible {
          outline: 2px solid #eab308;
          outline-offset: 2px;
        }

        @media (max-width: 480px) {
          .eqh-toggle {
            flex-wrap: wrap;
            gap: 5px;
          }

          .eqh-status {
            white-space: normal;
          }

          .eqh-body {
            padding: 8px;
          }
        }
      `}</style>
    </div>
  );
}