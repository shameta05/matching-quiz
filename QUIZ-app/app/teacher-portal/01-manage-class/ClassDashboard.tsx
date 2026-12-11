
"use client";

type Props = {
  year: number;
  className: string;
  onPupils: () => void;
  onSubjects: () => void;
  onOverallPerformance: () => void;
  onBack: () => void;
};

export default function ClassDashboard({
  year,
  className,
  onPupils,
  onSubjects,
  onOverallPerformance,
  onBack,
}: Props) {
  const folders = [
    {
      name: "Pupils",
      background: "#4C1D95",
      border: "#A78BFA",
      onClick: onPupils,
      icon: (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      ),
    },
    {
      name: "Subjects",
      background: "#173B79",
      border: "#60A5FA",
      onClick: onSubjects,
      icon: (
        <>
          <path d="M12 7v14" />
          <path d="M3 18V4a9 9 0 0 1 9 3 9 9 0 0 1 9-3v14a9 9 0 0 0-9 3 9 9 0 0 0-9-3Z" />
        </>
      ),
    },
    {
      name: "Overall Performance",
      background: "#065F46",
      border: "#34D399",
      onClick: onOverallPerformance,
      icon: (
        <>
          <path d="M3 3v18h18" />
          <path d="M8 16v-5" />
          <path d="M13 16V7" />
          <path d="M18 16V4" />
        </>
      ),
    },
  ];

  return (
    <section
      className="class-dashboard"
      aria-label={`${year} ${className}`}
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

      <h1>{className}</h1>

      <div className="folder-grid">
        {folders.map((folder) => (
          <button
            key={folder.name}
            type="button"
            className="folder-card"
            onClick={folder.onClick}
            style={{
              background: folder.background,
              border: `2px solid ${folder.border}`,
            }}
          >
            <svg
              width="36"
              height="36"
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
        .class-dashboard {
          width: 100%;
          padding: 20px;
          box-sizing: border-box;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        .back-button {
          background: #ffffff;
          color: #4c1d95;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          padding: 8px 16px;
          font-weight: 600;
          cursor: pointer;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .folder-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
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
        }

        .folder-card:last-child {
          grid-column: 1 / -1;
        }

        .folder-card:hover {
          filter: brightness(1.1);
        }

        .folder-card:focus-visible,
        .back-button:focus-visible {
          outline: 3px solid #7c3aed;
          outline-offset: 3px;
        }
      `}</style>
    </section>
  );
}
