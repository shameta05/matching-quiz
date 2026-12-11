"use client";

import { useState } from "react";
import type { ReactNode } from "react";

type Props = {
  teacherView: ReactNode;
  pupilView: ReactNode;
};

export default function MiniQuizView({
  teacherView,
  pupilView,
}: Props) {
  const [view, setView] = useState<
    "teacher" | "pupil"
  >("teacher");

  return (
    <div className="mini-quiz-view">
      <div className="view-tabs">
        <button
          type="button"
          className={`teacher-tab ${
            view === "teacher" ? "active" : ""
          }`}
          aria-pressed={view === "teacher"}
          onClick={() => setView("teacher")}
        >
          Teacher View
        </button>

        <button
          type="button"
          className={`pupil-tab ${
            view === "pupil" ? "active" : ""
          }`}
          aria-pressed={view === "pupil"}
          onClick={() => setView("pupil")}
        >
          Pupil View
        </button>
      </div>

      <div
        className="teacher-workspace"
        hidden={view !== "teacher"}
      >
        {teacherView}
      </div>

      {view === "pupil" && (
        <div className="pupil-workspace">
          {pupilView}
        </div>
      )}

      <style jsx>{`
        .mini-quiz-view {
          width: 100%;
          min-width: 0;
          background: #ddd6fe;
          border-radius: 12px;
          box-sizing: border-box;
        }

        .view-tabs {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin: 12px 0 20px;
          padding: 10px;
          background: #4c1d95;
          border-radius: 10px;
        }

        .view-tabs button {
          min-width: 150px;
          padding: 10px 20px;
          border: 2px solid transparent;
          border-radius: 7px;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .teacher-tab {
          background: #6d28d9;
        }

        .pupil-tab {
          background: #be185d;
        }

        .view-tabs button.active {
          border-color: #ffffff;
          box-shadow: 0 0 0 2px #ffffff40;
        }

        .view-tabs button:hover {
          filter: brightness(1.1);
        }

        .view-tabs button:focus-visible {
          outline: 2px solid #eab308;
          outline-offset: 2px;
        }

        .teacher-workspace {
          width: 100%;
          background: #ddd6fe;
          box-sizing: border-box;
          min-width: 0;
        }

        .teacher-workspace[hidden] {
          display: none;
        }

        .pupil-workspace {
          width: 100%;
          min-height: 500px;
          background: #ffffff;
          border: 2px solid #a78bfa;
          border-radius: 12px;
          overflow: hidden;
          box-sizing: border-box;
        }

        @media (max-width: 600px) {
          .view-tabs button {
            min-width: 0;
            flex: 1;
            padding: 10px;
          }
        }
      `}</style>
    </div>
  );
}