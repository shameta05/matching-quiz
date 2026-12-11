
"use client";

import {
  useState,
  useRef,
  useEffect,
} from "react";

import type { ReactNode } from "react";

export type SearchActivityType =
  | "Worksheet"
  | "Quiz Test"
  | "Mini Quiz";

export type SearchableActivity = {
  id: string;
  code: string;
  title: string;

  totalMarks?: number;
  durationMinutes?: number;
  gameType?: string;
};

type Props<T extends SearchableActivity> = {
  activityType: SearchActivityType;

  value: T | null;

  onChange: (activity: T | null) => void;

  onSearch: (
    code: string
  ) => Promise<T | null>;

  renderPreview: (
    activity: T
  ) => ReactNode;

  onPrintWorksheet?: (
    activity: T
  ) => void;

  disabled?: boolean;
};

const EXAMPLE_CODES: Record<
  SearchActivityType,
  string
> = {
  Worksheet: "WS-001",
  "Quiz Test": "TEST-001",
  "Mini Quiz": "MINI-001",
};

export default function ActivitySearchPreview<
  T extends SearchableActivity
>({
  activityType,
  value,
  onChange,
  onSearch,
  renderPreview,
  onPrintWorksheet,
  disabled = false,
}: Props<T>) {

  const [code, setCode] =
    useState(value?.code ?? "");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const searchVersion = useRef(0);

  const isWorksheet =
    activityType === "Worksheet";

  useEffect(() => {
    if (value) {
      setCode(value.code);
    }
  }, [value]);

  useEffect(() => {
    return () => {
      searchVersion.current += 1;
    };
  }, []);

  function changeCode(
    nextCode: string
  ) {
    searchVersion.current += 1;

    setCode(nextCode.toUpperCase());
    setError("");
    setLoading(false);

    if (value) {
      onChange(null);
    }
  }

  async function searchActivity() {
    if (disabled || loading) return;

    const searchCode =
      code.trim().toUpperCase();

    setError("");

    if (!searchCode) {
      setError(
        `Enter the ${activityType} code.`
      );
      return;
    }

    const version =
      ++searchVersion.current;

    setLoading(true);

    onChange(null);

    try {
      const result =
        await onSearch(searchCode);

      if (
        version !== searchVersion.current
      ) {
        return;
      }

      if (!result) {
        setError(
          `${activityType} not found or unavailable.`
        );

        return;
      }

      if (
        result.code.trim().toUpperCase() !==
        searchCode
      ) {
        setError(
          "The activity code does not match."
        );

        return;
      }

      if (!isWorksheet) {
        const marks = result.totalMarks;
        const duration =
          result.durationMinutes;

        if (
          typeof marks !== "number" ||
          !Number.isFinite(marks) ||
          marks <= 0 ||
          typeof duration !== "number" ||
          !Number.isFinite(duration) ||
          duration <= 0
        ) {
          setError(
            "This activity has incomplete marks or time settings."
          );

          return;
        }
      }

      onChange(result);

    } catch {
      if (
        version === searchVersion.current
      ) {
        setError(
          "Unable to search. Please try again."
        );
      }
    } finally {
      if (
        version === searchVersion.current
      ) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="activity-search">

      <div className="code-heading">
        {activityType.toUpperCase()} CODE
      </div>

      <div className="search-row">

        <input
          type="text"
          value={code}
          aria-label={`${activityType} code`}
          placeholder={
            EXAMPLE_CODES[activityType]
          }
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          onChange={(event) =>
            changeCode(
              event.target.value
            )
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void searchActivity();
            }
          }}
        />

        <button
          type="button"
          className="search-button"
          disabled={
            disabled ||
            loading ||
            !code.trim()
          }
          onClick={searchActivity}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle
              cx="11"
              cy="11"
              r="7"
            />
            <path d="M16 16l5 5"/>
          </svg>

          {loading
            ? "Searching..."
            : "Search"}

        </button>

      </div>

      {error && (
        <p
          className="error"
          role="alert"
        >
          {error}
        </p>
      )}

      {value && !loading && (
        <div className="preview-panel">

          <div className="preview-heading">
            {activityType} Preview
          </div>

          <div className="activity-details">

            <strong dir="auto">
              {value.title}
            </strong>

            <span className="activity-code">
              {value.code}
            </span>

            {value.gameType && (
              <span dir="auto">
                {value.gameType}
              </span>
            )}

          </div>

          <div className="preview-content">

            {renderPreview(value)}

          </div>

          {!isWorksheet && (
            <div className="activity-settings">

              <div className="setting-box">
                <span>Total Marks</span>

                <strong>
                  {value.totalMarks}
                </strong>
              </div>

              <div className="setting-box">
                <span>Duration</span>

                <strong>
                  {value.durationMinutes} min
                </strong>
              </div>

            </div>
          )}

          {isWorksheet &&
            onPrintWorksheet && (
              <div className="print-row">

                <button
                  type="button"
                  className="print-button"
                  disabled={disabled}
                  onClick={() =>
                    onPrintWorksheet(value)
                  }
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9V3h12v6"/>
                    <rect
                      x="3"
                      y="9"
                      width="18"
                      height="9"
                      rx="2"
                    />
                    <path d="M6 14h12v8H6z"/>
                    <path d="M17 12h1"/>
                  </svg>

                  Print Worksheet

                </button>

              </div>
            )}

        </div>
      )}

      <style jsx>{`
        .activity-search {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          gap: 16px;

          color: #111827;
        }

        .code-heading {
          padding: 14px;

          background: #173b79;
          border: 2px solid #60a5fa;
          border-radius: 7px;

          color: #ffffff;
          font-size: 17px;
          font-weight: 700;
          text-align: center;
        }

        .search-row {
          width: 100%;

          display: flex;
          align-items: stretch;
          gap: 10px;
        }

        input {
          flex: 1;
          min-width: 0;
          width: 100%;
          box-sizing: border-box;

          padding: 12px;

          background: #ffffff;
          border: 1px solid #94a3b8;
          border-radius: 6px;

          color: #111827;
          font-size: 16px;
          font-weight: 600;
          text-align: center;
          text-transform: uppercase;
        }

        .search-button,
        .print-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;

          padding: 11px 18px;
          border-radius: 6px;

          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;

          cursor: pointer;
        }

        .search-button {
          background: #4c1d95;
          border: 1px solid #a78bfa;
          color: #ffffff;
        }

        .preview-panel {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          border: 2px solid #60a5fa;
          border-radius: 9px;

          overflow: hidden;
          background: #ffffff;
        }

        .preview-heading {
          padding: 13px;

          background: #173b79;
          color: #ffffff;

          font-size: 15px;
          font-weight: 700;
          text-align: center;
        }

        .activity-details {
          padding: 16px;

          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;

          text-align: center;
          border-bottom: 1px solid #cbd5e1;
        }

        .activity-details strong {
          font-size: 18px;
          color: #30145e;
          overflow-wrap: anywhere;
        }

        .activity-details span {
          font-size: 13px;
          color: #475569;
        }

        .activity-code {
          font-weight: 600;
        }

        .preview-content {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          padding: 16px;

          overflow-x: auto;
          background: #ffffff;
        }

        .activity-settings {
          padding: 0 16px 16px;

          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .setting-box {
          padding: 15px 10px;

          border: 1px solid #94a3b8;
          border-radius: 7px;
          background: #f8fafc;

          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;

          text-align: center;
        }

        .setting-box span {
          color: #475569;
          font-size: 12px;
        }

        .setting-box strong {
          color: #173b79;
          font-size: 19px;
        }

        .print-row {
          display: flex;
          justify-content: center;

          padding: 16px;
          border-top: 1px solid #cbd5e1;
        }

        .print-button {
          background: #ffffff;
          border: 1px solid #7c3aed;
          color: #4c1d95;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 13px;
          font-weight: 600;
          text-align: center;
        }

        button:disabled,
        input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .search-row {
            gap: 7px;
          }

          .search-button {
            padding: 10px 12px;
          }

          .preview-content {
            padding: 8px;
          }

          .code-heading {
            font-size: 15px;
          }
        }
      `}</style>

    </section>
  );
}
