
"use client";

import type { ClassPupil } from "./PupilList";

export type PupilProfileFolder =
  | "all-work"
  | "incomplete-work"
  | "completed-work"
  | "notifications"
  | "performance-report";

type Props = {
  year: number;
  className: string;
  pupil: ClassPupil;
  onSelectFolder: (folder: PupilProfileFolder) => void;
  onBack: () => void;
};

export default function PupilProfile({
  year,
  className,
  pupil,
  onSelectFolder,
  onBack,
}: Props) {
  const folders = [
    {
      id: "all-work" as const,
      name: "All Work",
      background: "#4C1D95",
      border: "#A78BFA",
      icon: (
        <>
          <path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2" />
          <path d="M3 7h18l-2 14H5L3 7Z" />
        </>
      ),
    },
    {
      id: "incomplete-work" as const,
      name: "Incomplete Work",
      background: "#92400E",
      border: "#FBBF24",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      ),
    },
    {
      id: "completed-work" as const,
      name: "Completed Work",
      background: "#065F46",
      border: "#34D399",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      ),
    },
    {
      id: "notifications" as const,
      name: "Notifications",
      background: "#9D174D",
      border: "#F472B6",
      icon: (
        <>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      ),
    },
    {
      id: "performance-report" as const,
      name: "Performance Report",
      background: "#173B79",
      border: "#60A5FA",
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
    <section className="pupil-profile">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <div className="profile-card">
        <div className="avatar">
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
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
          </svg>
        </div>

        <h1 dir="auto">{pupil.name}</h1>

        <div className="pupil-code">
          {pupil.pupilCode}
        </div>

        <div className="class-details">
          <span>{year}</span>
          <span className="separator">|</span>
          <span dir="auto">{className}</span>
        </div>
      </div>

      <div className="folder-grid">
        {folders.map((folder) => (
          <button
            key={folder.id}
            type="button"
            className="folder-card"
            onClick={() =>
              onSelectFolder(folder.id)
            }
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
        .pupil-profile {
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

        .profile-card {
          border: 2px solid #173b79;
          border-radius: 12px;
          background: #ffffff;
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          text-align: center;
        }

        .avatar {
          width: 76px;
          height: 76px;
          border: 1px solid #a78bfa;
          border-radius: 50%;
          background: #ede9fe;
          color: #4c1d95;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        h1 {
          margin: 4px 0 0;
          font-size: 24px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .pupil-code {
          font-size: 15px;
          color: #4c1d95;
          font-weight: 600;
        }

        .class-details {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 14px;
          color: #6b7280;
        }

        .separator {
          color: #cbd5e1;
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
          font-size: 17px;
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

        button:focus-visible {
          outline: 3px solid #7c3aed;
          outline-offset: 3px;
        }

        @media (max-width: 600px) {
          .pupil-profile {
            padding: 14px;
          }

          .folder-card {
            min-height: 120px;
            padding: 14px;
            font-size: 14px;
          }

          h1 {
            font-size: 20px;
          }
        }
      `}</style>
    </section>
  );
}
