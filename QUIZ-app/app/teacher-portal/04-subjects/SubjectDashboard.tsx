
"use client";

export type SubjectFolder =
  | "pupils"
  | "overall-performance"
  | "worksheet"
  | "quiz-test"
  | "mini-quiz"
  | "results"
  | "report";

type Props = {
  year: number;
  className: string;
  subjectName: string;
  onSelectFolder: (folder: SubjectFolder) => void;
  onBack: () => void;
};

export default function SubjectDashboard({
  year,
  className,
  subjectName,
  onSelectFolder,
  onBack,
}: Props) {
  const folders = [
    {id:"pupils" as const,name:"Pupils",background:"#4C1D95",border:"#A78BFA",icon:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></>},
    {id:"overall-performance" as const,name:"Performance",background:"#065F46",border:"#34D399",icon:<><path d="M3 3v18h18M8 16v-5M13 16v-9M18 16V4"/></>},
    {
      id: "worksheet" as const,
      name: "Worksheet",
      background: "#4C1D95",
      border: "#A78BFA",
      icon: (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ),
    },
    {
      id: "quiz-test" as const,
      name: "Quiz Test",
      background: "#173B79",
      border: "#60A5FA",
      icon: (
        <>
          <rect
            x="8"
            y="2"
            width="8"
            height="4"
            rx="1"
          />
          <path d="M16 4h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3" />
          <path d="M8 11h8M8 15h8M8 19h5" />
        </>
      ),
    },
    {
      id: "mini-quiz" as const,
      name: "Mini Quiz",
      background: "#065F46",
      border: "#34D399",
      icon: (
        <>
          <path d="M6 7h12a4 4 0 0 1 4 4l1 5a3 3 0 0 1-5 3l-3-3H9l-3 3a3 3 0 0 1-5-3l1-5a4 4 0 0 1 4-4Z" />
          <path d="M7 10v6M4 13h6" />
          <circle cx="17" cy="11" r="0.8" />
          <circle cx="19" cy="14" r="0.8" />
        </>
      ),
    },
    {
      id: "results" as const,
      name: "Results",
      background: "#92400E",
      border: "#FBBF24",
      icon: (
        <>
          <path d="M3 3v18h18" />
          <rect x="6" y="12" width="3" height="6" />
          <rect x="11" y="8" width="3" height="10" />
          <rect x="16" y="4" width="3" height="14" />
        </>
      ),
    },
    {
      id: "report" as const,
      name: "Report",
      background: "#9D174D",
      border: "#F472B6",
      icon: (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 18v-4M12 18v-7M16 18v-3" />
        </>
      ),
    },
  ];

  return (
    <section
      className="subject-dashboard"
      aria-label={`${year} ${className} ${subjectName}`}
    >
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1 dir="auto">{subjectName}</h1>

      <div className="folder-grid">
        {folders.map((folder) => (
          <button
            key={folder.id}
            type="button"
            className="folder-card"
            style={{
              background: folder.background,
              border: `2px solid ${folder.border}`,
            }}
            onClick={() =>
              onSelectFolder(folder.id)
            }
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {folder.icon}
            </svg>

            <span>{folder.name}</span>
          </button>
        ))}
      </div>

      <style jsx>{`
        .subject-dashboard {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        .back-button {
          padding: 8px 16px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-weight: 600;
          cursor: pointer;
        }

        h1 {
          margin: 4px 0 10px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
          text-transform: uppercase;
          overflow-wrap: anywhere;
        }

        .folder-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 14px;
        }

        .folder-card {
          width: 100%;
          min-height: 140px;
          padding: 20px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 18px;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
          transition: filter 0.15s ease;
        }

        .folder-card:last-child {
          grid-column: 1 / -1;
        }

        .folder-card:hover {
          filter: brightness(1.1);
        }

        button:focus-visible {
          outline: 3px solid #7c3aed;
          outline-offset: 3px;
        }

        @media (max-width: 600px) {
          .subject-dashboard {
            padding: 14px;
          }

          .folder-card {
            min-height: 120px;
            padding: 14px;
            font-size: 15px;
          }

          h1 {
            font-size: 20px;
          }
        }
      `}</style>
    </section>
  );
}
