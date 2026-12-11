
"use client";

export type ReportFolder =
  | "parent-report"
  | "analysis";

type Props = {
  year: number;
  className: string;
  subjectName?: string;

  onSelectFolder: (
    folder: ReportFolder
  ) => void;

  onBack: () => void;
};

export default function ReportDashboard({
  year,
  className,
  subjectName,
  onSelectFolder,
  onBack,
}: Props) {
  const isOverall = !subjectName;

  return (
    <section className="report-dashboard">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <div className="page-heading">
        <h1>
          {isOverall
            ? "OVERALL PERFORMANCE"
            : "REPORT"}
        </h1>

        <p dir="auto">
          {year}
          {" | "}
          {className}

          {subjectName
            ? ` | ${subjectName}`
            : ""}
        </p>
      </div>

      <div className="folder-grid">
        <button
          type="button"
          className="folder-card purple"
          onClick={() =>
            onSelectFolder("parent-report")
          }
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />

            <path d="M14 2v6h6" />

            <path d="M8 12h8M8 16h8" />

            <path d="M8 8h2" />
          </svg>

          <span>
            {isOverall
              ? "Overall Parent Report"
              : "Parent Report"}
          </span>
        </button>

        <button
          type="button"
          className="folder-card blue"
          onClick={() =>
            onSelectFolder("analysis")
          }
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 3v18h18" />

            <rect
              x="6"
              y="12"
              width="3"
              height="6"
              rx="1"
            />

            <rect
              x="11"
              y="8"
              width="3"
              height="10"
              rx="1"
            />

            <rect
              x="16"
              y="4"
              width="3"
              height="14"
              rx="1"
            />
          </svg>

          <span>
            {isOverall
              ? "Overall Analysis (Evidence)"
              : "Analysis (Evidence)"}
          </span>
        </button>
      </div>

      <style jsx>{`
        .report-dashboard {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        .back-button {
          padding: 9px 14px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .page-heading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
        }

        h1 {
          margin: 0;
          color: #30145e;
          font-size: 24px;
          font-weight: 700;
        }

        p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .folder-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .folder-card {
          min-height: 150px;
          padding: 20px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-size: 18px;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
          transition: filter 0.15s ease;
        }

        .purple {
          background: #4c1d95;
          border: 2px solid #a78bfa;
        }

        .blue {
          background: #173b79;
          border: 2px solid #60a5fa;
        }

        .folder-card:hover {
          filter: brightness(1.12);
        }

        button:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 3px;
        }

        @media (max-width: 600px) {
          .report-dashboard {
            padding: 14px;
          }

          .folder-grid {
            gap: 10px;
          }

          .folder-card {
            min-height: 130px;
            padding: 12px;
            font-size: 14px;
          }

          h1 {
            font-size: 21px;
          }
        }
      `}</style>
    </section>
  );
}
