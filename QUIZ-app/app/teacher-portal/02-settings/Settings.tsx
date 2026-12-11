
"use client";

type Props = {
  onSchoolProfile: () => void;
  onTeacherProfile: () => void;
  onClassSettings: () => void;
  onMarksSettings: () => void;
  onBack: () => void;
};

export default function Settings({
  onSchoolProfile,
  onTeacherProfile,
  onClassSettings,
  onMarksSettings,
  onBack,
}: Props) {
  const folders = [
    {
      name: "School Profile",
      background: "#4C1D95",
      border: "#A78BFA",
      onClick: onSchoolProfile,
      icon: (
        <>
          <path d="M3 21h18" />
          <path d="M5 21V10l7-7 7 7v11" />
          <path d="M9 21v-6h6v6" />
          <circle cx="12" cy="9" r="1.5" />
        </>
      ),
    },
    {
      name: "Teacher Profile",
      background: "#173B79",
      border: "#60A5FA",
      onClick: onTeacherProfile,
      icon: (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </>
      ),
    },
    {
      name: "Class Settings",
      background: "#065F46",
      border: "#34D399",
      onClick: onClassSettings,
      icon: (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M7 8h10M7 12h10M7 16h6" />
        </>
      ),
    },
    {
      name: "Marks Settings",
      background: "#92400E",
      border: "#FBBF24",
      onClick: onMarksSettings,
      icon: (
        <>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <path d="M8 6h8" />
          <path d="M8 11h2M14 11h2" />
          <path d="M8 15h2M14 15h2" />
          <path d="M8 19h2M14 19h2" />
        </>
      ),
    },
  ];

  return (
    <section className="teacher-settings">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>SETTINGS</h1>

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
        .teacher-settings {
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
