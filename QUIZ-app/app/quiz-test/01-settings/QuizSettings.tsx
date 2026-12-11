
"use client";

import { CoverEditor } from "../04-paper/QuizCoverPage";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

export type QuizDetails = {
  quizType: string;
  country: string;
  level: string;
  subject: string;
  language: string;
  year: string; // Legacy saved quizzes
  difficulty?: string;
  name: string;
  learningStandard?: string;
  description: string;
  startingAge: string;
  endingAge: string;
  instructions: string;
  timeLimit: string;
  coverEnabled?: string;
  coverLogo?: string;
  coverLogoMode?: string;
  schoolName?: string;
  assessmentTitle?: string;
  preparedBy?: string;
  coverFormatting?: string;
};

type Props = {
  quizType: string;
  onBack: () => void;
  onSubmit: (details: QuizDetails) => void;
  sharingSection?: ReactNode;
  initialData?: QuizDetails;
  nextLabel?: string;
};

export default function QuizSettings({
  quizType,
  onBack,
  onSubmit,
  sharingSection,
  initialData,
  nextLabel = "NEXT →",
}: Props) {
  const [details, setDetails] = useState<QuizDetails>({
    quizType,
    country: "",
    level: "",
    subject: "",
    language: "",
    year: "",
    difficulty: "Easy",
    name: "",
    learningStandard: "",
    description: "",
    startingAge: "",
    endingAge: "",
    instructions: "",
    timeLimit: "",
    ...initialData,
  });

  function update(
    field: keyof QuizDetails,
    value: string
  ) {
    setDetails((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      details.startingAge &&
      details.endingAge &&
      Number(details.startingAge) >
        Number(details.endingAge)
    ) {
      alert("Ending age must not be below starting age.");
      return;
    }

    onSubmit({ ...details, quizType });
  }

  function dropdown(
    label: string,
    field: keyof QuizDetails,
    placeholder: string,
    options: string[]
  ) {
    return (
      <label className="field">
        <span>{label}</span>
        <select
          value={details[field] ?? ""}
          onChange={(e) => update(field, e.target.value)}
          required
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <section className="settings-panel">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ←
        </button>

        <h1>
          {initialData ? "Edit" : "Create"}{" "}
          {quizType === "QUIZ TEST"
            ? "Quiz Test"
            : "Mini Quiz"}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">

          {dropdown(
            "Country",
            "country",
            "Select country",
            [
              "Malaysia",
              "India",
              "Singapore",
              "Indonesia",
              "Thailand",
              "United Kingdom",
              "United States",
              "Other",
            ]
          )}

          {dropdown(
            "Select level here",
            "level",
            "Select level",
            [
              "Preschool",
              "Primary",
              "Secondary",
              "Higher Education",
              "Other",
            ]
          )}

          {dropdown(
            "Subject",
            "subject",
            "Select subject",
            [
              "English",
              "Bahasa Melayu",
              "Tamil",
              "Chinese",
              "Mathematics",
              "Science",
              "History",
              "Geography",
              "Moral Education",
              "Other",
            ]
          )}

          {dropdown(
            "Language",
            "language",
            "Select language",
            [
              "English",
              "Malay",
              "Tamil",
              "Chinese",
              "Hindi",
              "Other",
            ]
          )}

          <label className="field full-width">
            <span>Quiz Name</span>
            <input
              required
              placeholder="Enter quiz name"
              value={details.name}
              onChange={(e) =>
                update("name", e.target.value)
              }
            />
          </label>

          <label className="field full-width">
            <span>Learning Standard (Optional)</span>
            <input
              placeholder="Enter learning standard"
              value={details.learningStandard ?? ""}
              onChange={(e) =>
                update("learningStandard", e.target.value)
              }
            />
          </label>

          <label className="field">
            <span>Starting Age</span>
            <input
              type="number"
              min="1"
              placeholder="Enter starting age"
              value={details.startingAge}
              onChange={(e) =>
                update("startingAge", e.target.value)
              }
            />
          </label>

          <label className="field">
            <span>Ending Age</span>
            <input
              type="number"
              min="1"
              placeholder="Enter ending age"
              value={details.endingAge}
              onChange={(e) =>
                update("endingAge", e.target.value)
              }
            />
          </label>

          <label className="field full-width">
            <span>Quiz Description</span>
            <textarea
              rows={3}
              placeholder="Enter quiz description"
              value={details.description}
              onChange={(e) =>
                update("description", e.target.value)
              }
            />
          </label>

          <label className="field full-width">
            <span>General Instructions</span>
            <textarea
              rows={3}
              placeholder="Enter quiz instructions"
              value={details.instructions}
              onChange={(e) =>
                update("instructions", e.target.value)
              }
            />
          </label>

          <label className="field">
            <span>Overall Time Limit (Minutes)</span>
            <input
              type="number"
              min="1"
              placeholder="Enter time limit"
              value={details.timeLimit}
              onChange={(e) =>
                update("timeLimit", e.target.value)
              }
            />
            <small>
              Leave empty if no time limit is required.
            </small>
          </label>

          {dropdown("Difficulty", "difficulty", "Select difficulty", ["Easy", "Medium", "Hard"])}

          {quizType === "QUIZ TEST" && <div className="full-width cover-settings">
            <h3>Cover Page Settings</h3>
            <label><input type="checkbox" checked={details.coverEnabled !== "no"} onChange={e=>update("coverEnabled",e.target.checked?"yes":"no")}/> Enable cover page</label>
            {details.coverEnabled !== "no" && <CoverEditor details={details} onChange={patch=>setDetails(old=>({...old,...patch}))}/>}

          </div>}
          <div className="full-width sharing">
            {sharingSection || (
              <div className="sharing-placeholder">
                <h3>Share with</h3>
                <p>
                  Sharing options will be connected
                  in the next step.
                </p>
              </div>
            )}
          </div>

        </div>

        <div className="actions">
          <button
            type="submit"
            className="submit-button"
          >
            {nextLabel === "NEXT →" ? "SAVE & NEXT →" : nextLabel}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={onBack}
          >
            CANCEL
          </button>
        </div>
      </form>

      <style jsx>{`
        .cover-settings {background:#f5f0ff;border:1px solid #c4b5fd;border-radius:10px;padding:18px;}
        .cover-settings h3 {margin:0 0 12px;color:#4c1d95;}
        .settings-panel {
          background: #ffffff;
          border: 1px solid #e5dff5;
          border-radius: 16px;
          padding: 25px 40px;
          color: #344054;
          font-family: Arial, sans-serif;
        }

        .top-row {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 30px;
        }

        .top-row h1 {
          font-size: 24px;
          font-weight: 700;
          color: #344054;
          margin: 0;
        }

        .back-button {
          background: #eeeeee;
          border: none;
          border-radius: 7px;
          width: 44px;
          height: 38px;
          font-size: 22px;
          color: #344054;
          cursor: pointer;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: 25px;
          row-gap: 28px;
        }

        .settings-panel :global(.field) {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 14px;
          color: #53647d;
        }

        .settings-panel :global(.field > span) {
          font-weight: 500;
        }

        .settings-panel :global(.field > input),
        .settings-panel :global(.field > select),
        .settings-panel :global(.field > textarea) {
          width: 100%;
          box-sizing: border-box;
          background: #ffffff;
          color: #344054;
          border: 1px solid #dcd2fa;
          border-radius: 4px;
          padding: 12px 14px;
          font-family: inherit;
          font-size: 14px;
          outline: none;
        }

        .settings-panel :global(.field > input),
        .settings-panel :global(.field > select) {
          height: 46px;
        }

        .settings-panel :global(.field > input::placeholder),
        .settings-panel :global(.field > textarea::placeholder) {
          color: #a49abb;
        }

        .settings-panel :global(.field > input:focus),
        .settings-panel :global(.field > select:focus),
        .settings-panel :global(.field > textarea:focus) {
          border-color: #7043e8;
          box-shadow: 0 0 0 2px #7043e815;
        }

        .settings-panel :global(.field > textarea) {
          resize: vertical;
        }

        .settings-panel :global(.field > select) {
          appearance: auto;
          cursor: pointer;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        small {
          color: #8993a5;
          font-size: 12px;
        }

        .sharing {
          border-top: 1px solid #e5dff5;
          padding-top: 20px;
        }

        .sharing-placeholder h3 {
          font-size: 16px;
          font-weight: 600;
          color: #53647d;
        }

        .sharing-placeholder p {
          font-size: 13px;
          color: #8993a5;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 15px;
          margin-top: 35px;
          margin-bottom: 15px;
        }

        .submit-button,
        .cancel-button {
          width: 300px;
          padding: 13px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .submit-button {
          background: #7043e8;
          border: 1px solid #7043e8;
          color: white;
        }

        .submit-button:hover {
          background: #592acb;
        }

        .cancel-button {
          background: white;
          color: #344054;
          border: 1px solid #344054;
        }

        @media (max-width: 750px) {
          .form-grid {
            grid-template-columns: 1fr;
          }

          .settings-panel {
            padding: 20px;
          }

          .actions button {
            width: 50%;
          }
        }
      `}</style>
    </section>
  );
}
