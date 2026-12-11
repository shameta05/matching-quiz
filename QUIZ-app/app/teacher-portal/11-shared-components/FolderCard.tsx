
"use client";

import type { ReactNode } from "react";

export type FolderColor =
  | "purple"
  | "blue"
  | "green"
  | "brown"
  | "pink"
  | "teal";

export type FolderIconName =
  | "folder"
  | "settings"
  | "school"
  | "teacher"
  | "pupils"
  | "subjects"
  | "worksheet"
  | "quiz-test"
  | "mini-quiz"
  | "results"
  | "report"
  | "all-work"
  | "incomplete-work"
  | "completed-work"
  | "notifications";

type Props = {
  title: string;

  color?: FolderColor;

  icon?: FolderIconName | ReactNode;

  size?: "standard" | "compact";

  fullWidth?: boolean;

  disabled?: boolean;

  onClick: () => void;
};

export const FOLDER_COLORS: Record<
  FolderColor,
  {
    background: string;
    border: string;
  }
> = {
  purple: {
    background: "#4c1d95",
    border: "#a78bfa",
  },

  blue: {
    background: "#173b79",
    border: "#60a5fa",
  },

  green: {
    background: "#065f46",
    border: "#34d399",
  },

  brown: {
    background: "#92400e",
    border: "#f59e0b",
  },

  pink: {
    background: "#9d174d",
    border: "#f472b6",
  },

  teal: {
    background: "#155e75",
    border: "#22d3ee",
  },
};

function FolderIcon({
  name,
  size,
}: {
  name: FolderIconName;
  size: number;
}) {
  const paths: Record<
    FolderIconName,
    ReactNode
  > = {
    folder: (
      <>
        <path d="M3 7a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      </>
    ),

    settings: (
      <>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>
        <circle cx="12" cy="12" r="7"/>
        <circle cx="12" cy="12" r="3"/>
      </>
    ),

    school: (
      <>
        <path d="M2 10l10-7 10 7"/>
        <path d="M4 9v12h16V9"/>
        <path d="M10 21v-6h4v6"/>
        <path d="M7 12h2M15 12h2"/>
        <circle cx="12" cy="8" r="1"/>
      </>
    ),

    teacher: (
      <>
        <circle cx="12" cy="7" r="4"/>
        <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
      </>
    ),

    pupils: (
      <>
        <circle cx="9" cy="7" r="3"/>
        <path d="M2 20v-3a7 7 0 0 1 14 0v3"/>
        <path d="M16 4a3 3 0 0 1 0 6"/>
        <path d="M18 13a5 5 0 0 1 4 5v2"/>
      </>
    ),

    subjects: (
      <>
        <path d="M12 6v15"/>
        <path d="M12 6C8 3 4 3 2 4v15c4-1 7 0 10 2"/>
        <path d="M12 6c4-3 8-3 10-2v15c-4-1-7 0-10 2"/>
      </>
    ),

    worksheet: (
      <>
        <path d="M5 2h9l5 5v15H5z"/>
        <path d="M14 2v6h5"/>
        <path d="M8 12h8M8 16h8M8 19h5"/>
      </>
    ),

    "quiz-test": (
      <>
        <rect
          x="5"
          y="4"
          width="14"
          height="18"
          rx="2"
        />
        <rect
          x="9"
          y="2"
          width="6"
          height="4"
          rx="1"
        />
        <path d="M8 11l2 2 3-3M8 17l2 2 3-3M15 12h2M15 18h2"/>
      </>
    ),

    "mini-quiz": (
      <>
        <path d="M7 7h10c3 0 5 5 5 9 0 3-2 4-4 2l-3-3H9l-3 3c-2 2-4 1-4-2 0-4 2-9 5-9z"/>
        <path d="M7 9v6M4 12h6"/>
        <circle cx="17" cy="11" r="1"/>
        <circle cx="19" cy="14" r="1"/>
      </>
    ),

    results: (
      <>
        <path d="M3 3v18h18"/>
        <path d="M7 17v-6M12 17V6M17 17V9"/>
      </>
    ),

    report: (
      <>
        <path d="M5 2h9l5 5v15H5z"/>
        <path d="M14 2v6h5"/>
        <path d="M8 18v-4M12 18v-7M16 18v-5"/>
      </>
    ),

    "all-work": (
      <>
        <rect
          x="7"
          y="3"
          width="13"
          height="16"
          rx="2"
        />
        <path d="M4 7v15h12"/>
        <path d="M10 8h7M10 12h7M10 16h5"/>
      </>
    ),

    "incomplete-work": (
      <>
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 6v6l4 3"/>
      </>
    ),

    "completed-work": (
      <>
        <circle cx="12" cy="12" r="9"/>
        <path d="M8 12l3 3 6-6"/>
      </>
    ),

    notifications: (
      <>
        <path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z"/>
        <path d="M10 21h4M12 2v2"/>
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function FolderCard({
  title,
  color = "purple",
  icon = "folder",
  size = "standard",
  fullWidth = false,
  disabled = false,
  onClick,
}: Props) {
  const palette =
    FOLDER_COLORS[color];

  const iconSize =
    size === "compact" ? 30 : 46;

  return (
    <button
      type="button"
      className={[
        "folder-card",
        size,
        fullWidth ? "full-width" : "",
      ].filter(Boolean).join(" ")}
      style={{
        background: palette.background,
        borderColor: palette.border,
      }}
      disabled={disabled}
      onClick={onClick}
    >

      <span
        className="folder-icon"
        aria-hidden="true"
      >
        {typeof icon === "string" ? (
          <FolderIcon
            name={icon as FolderIconName}
            size={iconSize}
          />
        ) : (
          icon
        )}
      </span>

      <span
        className="folder-title"
        dir="auto"
      >
        {title}
      </span>

      <style jsx>{`
        .folder-card {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          border: 2px solid;
          border-radius: 12px;

          color: #ffffff;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          text-align: center;
          font-family: inherit;
          cursor: pointer;

          transition:
            box-shadow 150ms ease,
            transform 150ms ease;
        }

        .standard {
          min-height: 140px;
          padding: 20px;
          gap: 14px;
        }

        .compact {
          min-height: 90px;
          padding: 14px;
          gap: 9px;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .folder-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #ffffff;
        }

        .folder-title {
          max-width: 100%;
          font-size: 18px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .compact .folder-title {
          font-size: 14px;
        }

        .folder-card:hover:not(:disabled) {
          transform: translateY(-2px);

          box-shadow:
            0 5px 12px
            rgba(15, 23, 42, 0.15);
        }

        .folder-card:active:not(:disabled) {
          transform: translateY(0);
        }

        .folder-card:focus-visible {
          outline: 3px solid #7c3aed;
          outline-offset: 3px;
        }

        .folder-card:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .standard {
            min-height: 115px;
            padding: 14px;
            gap: 10px;
          }

          .folder-title {
            font-size: 15px;
          }

          .compact .folder-title {
            font-size: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .folder-card {
            transition: none;
          }

          .folder-card:hover:not(:disabled) {
            transform: none;
          }
        }
      `}</style>

    </button>
  );
}
