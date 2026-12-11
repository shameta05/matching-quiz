
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  getResultOutcome,
  type ResultSelection,
} from "./ResultsPage";

export type AnswerStatus =
  | "Correct"
  | "Wrong"
  | "Unanswered"
  | "Awaiting Marks";

export type AnsweredQuestion = {
  id: string;
  questionNumber: number;
  instruction?: string;
  question: string;
  questionImage?: string;
  pupilAnswer: string;
  pupilAnswerImage?: string;
  pupilAnswerAudio?: string;
  correctAnswer: string;
  correctAnswerImage?: string;
  status: AnswerStatus;
  marks: number | null;
  totalMarks: number;
};

export type AnsweredEvidence = {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
};

export type AnsweredActivityData = {
  assignmentId: string;
  pupilId: string;
  gameType?: string;
  questions: AnsweredQuestion[];
  evidence: AnsweredEvidence[];
};

type Props = {
  selection: ResultSelection;

  data: AnsweredActivityData | null;

  loading?: boolean;

  error?: string;

  renderOriginalActivity?: (
    data: AnsweredActivityData
  ) => ReactNode;

  onBack: () => void;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-MY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kuala_Lumpur",
  });
}

function answerClass(status: AnswerStatus) {
  switch (status) {
    case "Correct":
      return "correct";

    case "Wrong":
      return "wrong";

    case "Unanswered":
      return "unanswered";

    default:
      return "awaiting";
  }
}

function answerSymbol(status: AnswerStatus) {
  switch (status) {
    case "Correct":
      return "✓";

    case "Wrong":
      return "✕";

    default:
      return "!";
  }
}

export default function AnsweredActivity({
  selection,
  data,
  loading = false,
  error = "",
  renderOriginalActivity,
  onBack,
}: Props) {
  const [expandedImage, setExpandedImage] =
    useState<AnsweredEvidence | null>(null);

  const {
    activity,
    pupil,
    record,
  } = selection;

  const outcome = getResultOutcome(
    activity,
    record
  );

  const marked =
    outcome === "Pass" ||
    outcome === "Fail";

  const percentage =
    marked && record.marks !== null
      ? (
          (record.marks /
            activity.totalMarks) *
          100
        ).toFixed(2)
      : null;

  const isWorksheet =
    activity.activityType === "Worksheet";

  const validData =
    data !== null &&
    data.assignmentId === activity.id &&
    data.pupilId === pupil.id &&
    record.completed &&
    activity.pupilIds.includes(pupil.id);

  const resultClass =
    outcome === "Pass"
      ? "pass"
      : outcome === "Fail"
        ? "fail"
        : "pending";

  useEffect(() => {
    setExpandedImage(null);
  }, [activity.id, pupil.id]);

  useEffect(() => {
    if (!expandedImage) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpandedImage(null);
      }
    }

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKey
      );
    };
  }, [expandedImage]);

  return (
    <section className="answered-page">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <div className="page-title">
        <h1>{activity.code}</h1>

        <h2 dir="auto">
          {activity.title}
        </h2>

        <span>
          {activity.activityType}
        </span>
      </div>

      <div className="pupil-panel">
        <div className="pupil-heading">
          <h2 dir="auto">
            {pupil.name}
          </h2>

          <p>{pupil.pupilCode}</p>
        </div>

        <div className="information-grid">
          <div className="information-cell">
            <span>Academic Year</span>

            <strong>
              {activity.year}
            </strong>
          </div>

          <div className="information-cell">
            <span>Class</span>

            <strong dir="auto">
              {activity.className}
            </strong>
          </div>

          <div className="information-cell">
            <span>Subject</span>

            <strong dir="auto">
              {activity.subjectName}
            </strong>
          </div>

          <div className="information-cell">
            <span>Learning Standard</span>

            <strong dir="auto">
              {activity.learningStandard || "—"}
            </strong>
          </div>

          <div className="information-cell">
            <span>Submitted Date &amp; Time</span>

            <strong>
              {formatDate(record.submittedAt)}
            </strong>
          </div>

          <div className="information-cell">
            <span>Passing Marks</span>

            <strong>
              {activity.passingMarks}
            </strong>
          </div>
        </div>

        <div className="marks-summary">
          <strong
            className={`total-marks ${resultClass}`}
          >
            {marked
              ? `${record.marks} / ${activity.totalMarks}`
              : "—"}
          </strong>

          <span className={resultClass}>
            {percentage !== null
              ? `${percentage}% — ${outcome}`
              : outcome}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="empty">
          Loading activity...
        </div>
      ) : error ? (
        <div className="error" role="alert">
          {error}
        </div>
      ) : !validData || !data ? (
        <div className="empty">
          Saved activity unavailable.
        </div>
      ) : (
        <>
          {isWorksheet ? (
            <div className="evidence-panel">
              <div className="panel-heading">
                Worksheet Evidence
              </div>

              {data.evidence.length === 0 ? (
                <div className="empty">
                  No evidence uploaded.
                </div>
              ) : (
                <div className="evidence-grid">
                  {data.evidence.map(
                    (image, index) => (
                      <button
                        key={image.id}
                        type="button"
                        className="evidence-card"
                        onClick={() =>
                          setExpandedImage(image)
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image.url}
                          alt={image.name}
                          loading="lazy"
                        />

                        <div className="evidence-caption">
                          <span>
                            Page {index + 1}
                          </span>

                          <span>⤢</span>
                        </div>
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              {activity.activityType ===
                "Mini Quiz" &&
                data.gameType && (
                  <div className="game-information">
                    <span>Game Type</span>

                    <strong dir="auto">
                      {data.gameType}
                    </strong>
                  </div>
                )}

              {renderOriginalActivity ? (
                <div className="original-activity">
                  {renderOriginalActivity(data)}
                </div>
              ) : (
                <div className="question-list">
                  {data.questions.map(
                    (question) => (
                      <article
                        key={question.id}
                        className="question-card"
                      >
                        <div className="question-heading">
                          <div className="question-top">
                            <strong>
                              Question{" "}
                              {question.questionNumber}
                            </strong>

                            <span>
                              {question.marks ?? "—"}
                              {" / "}
                              {question.totalMarks}
                            </span>
                          </div>

                          {question.instruction && (
                            <p
                              className="instruction"
                              dir="auto"
                            >
                              {question.instruction}
                            </p>
                          )}

                          {question.question && (
                            <p
                              className="question-text"
                              dir="auto"
                            >
                              {question.question}
                            </p>
                          )}

                          {question.questionImage && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              className="question-image"
                              src={question.questionImage}
                              alt={`Question ${question.questionNumber}`}
                            />
                          )}
                        </div>

                        <div className="answer-content">
                          <label>
                            Pupil&apos;s Answer
                          </label>

                          <div
                            className={
                              `answer-box ${answerClass(question.status)}`
                            }
                          >
                            <div className="answer-row">
                              <div
                                className="answer-text"
                                dir="auto"
                              >
                                {question.pupilAnswer ||
                                  (!question.pupilAnswerImage &&
                                  !question.pupilAnswerAudio
                                    ? question.status ===
                                      "Unanswered"
                                      ? "Unanswered"
                                      : "—"
                                    : "")}
                              </div>

                              <strong
                                className="answer-symbol"
                                aria-label={
                                  question.status
                                }
                              >
                                {answerSymbol(
                                  question.status
                                )}
                              </strong>
                            </div>

                            {question.pupilAnswerImage && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                className="answer-image"
                                src={
                                  question.pupilAnswerImage
                                }
                                alt="Pupil answer"
                              />
                            )}

                            {question.pupilAnswerAudio && (
                              <audio
                                controls
                                preload="none"
                                src={
                                  question.pupilAnswerAudio
                                }
                              />
                            )}

                            <span className="answer-status">
                              {question.status}
                            </span>
                          </div>

                          {(question.status === "Wrong" ||
                            question.status ===
                              "Unanswered") &&
                            (question.correctAnswer ||
                              question.correctAnswerImage) && (
                              <div className="correct-answer">
                                <label>
                                  Correct Answer
                                </label>

                                <div
                                  className="correct-text"
                                  dir="auto"
                                >
                                  {question.correctAnswer}
                                </div>

                                {question.correctAnswerImage && (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    className="answer-image"
                                    src={
                                      question.correctAnswerImage
                                    }
                                    alt="Correct answer"
                                  />
                                )}
                              </div>
                            )}
                        </div>
                      </article>
                    )
                  )}

                  {data.questions.length === 0 && (
                    <div className="empty">
                      No detailed answers available.
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      )}

      {expandedImage && validData && (
        <div
          className="image-overlay"
          onClick={() =>
            setExpandedImage(null)
          }
        >
          <div
            className="image-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Worksheet evidence"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="image-toolbar">
              <strong dir="auto">
                {expandedImage.name}
              </strong>

              <button
                type="button"
                autoFocus
                className="close-button"
                aria-label="Close image"
                onClick={() =>
                  setExpandedImage(null)
                }
              >
                ✕
              </button>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={expandedImage.url}
              alt={expandedImage.name}
              className="full-image"
            />

            <div className="image-date">
              Uploaded:{" "}
              {formatDate(
                expandedImage.uploadedAt
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .answered-page {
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

        .outline-button {
          padding: 9px 14px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .page-title {
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        h1,
        h2,
        p {
          margin: 0;
        }

        .page-title h1 {
          font-size: 25px;
          color: #30145e;
          font-weight: 700;
        }

        .page-title h2 {
          font-size: 17px;
          font-weight: 600;
        }

        .page-title span {
          font-size: 13px;
          color: #64748b;
        }

        .pupil-panel {
          border: 2px solid #173b79;
          border-radius: 10px;
          overflow: hidden;
        }

        .pupil-heading {
          padding: 20px;
          text-align: center;
          background: #173b79;
          color: #ffffff;
        }

        .pupil-heading h2 {
          font-size: 20px;
          font-weight: 700;
        }

        .pupil-heading p {
          margin-top: 7px;
          font-size: 13px;
        }

        .information-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .information-cell {
          border: 1px solid #cbd5e1;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .information-cell span {
          font-size: 12px;
          color: #64748b;
        }

        .information-cell strong {
          font-size: 14px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .marks-summary {
          padding: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .total-marks {
          font-size: 34px;
          font-weight: 700;
        }

        .pass {
          color: #15803d;
          font-weight: 600;
        }

        .fail {
          color: #b91c1c;
          font-weight: 600;
        }

        .pending {
          color: #b45309;
          font-weight: 600;
        }

        .evidence-panel {
          border: 2px solid #173b79;
          border-radius: 9px;
          overflow: hidden;
        }

        .panel-heading {
          padding: 14px 18px;
          background: #173b79;
          color: #ffffff;
          font-weight: 600;
        }

        .evidence-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 15px;
          padding: 16px;
        }

        .evidence-card {
          min-width: 0;
          padding: 10px;
          background: #ffffff;
          border: 1px solid #94a3b8;
          border-radius: 8px;
          cursor: pointer;
          overflow: hidden;
        }

        .evidence-card img {
          width: 100%;
          height: 280px;
          object-fit: contain;
          display: block;
          background: #f8fafc;
        }

        .evidence-caption {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 4px 0;
          font-size: 13px;
          font-weight: 600;
          color: #4c1d95;
        }

        .game-information {
          border: 1px solid #94a3b8;
          border-radius: 8px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .game-information span {
          font-size: 12px;
          color: #64748b;
        }

        .question-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .question-card {
          border: 1px solid #94a3b8;
          border-radius: 9px;
          overflow: hidden;
        }

        .question-heading {
          padding: 16px;
          background: #1e293b;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .question-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .question-top span {
          font-size: 13px;
          white-space: nowrap;
        }

        .instruction {
          font-size: 13px;
          white-space: pre-wrap;
        }

        .question-text {
          font-size: 16px;
          font-weight: 600;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .question-image {
          width: 100%;
          max-height: 300px;
          object-fit: contain;
          display: block;
          border-radius: 6px;
        }

        .answer-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        label {
          font-size: 13px;
          color: #64748b;
          font-weight: 600;
        }

        .answer-box {
          border: 1px solid;
          border-radius: 7px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: #ffffff;
        }

        .answer-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .answer-text {
          flex: 1;
          min-width: 0;
          font-size: 15px;
          font-weight: 600;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .answer-symbol {
          font-size: 20px;
        }

        .answer-status {
          font-size: 12px;
          font-weight: 600;
        }

        .correct {
          border-color: #16a34a;
          color: #15803d;
        }

        .wrong {
          border-color: #dc2626;
          color: #b91c1c;
        }

        .unanswered {
          border-color: #d97706;
          color: #b45309;
        }

        .awaiting {
          border-color: #94a3b8;
          color: #475569;
        }

        .correct-answer {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding-top: 6px;
        }

        .correct-text {
          color: #15803d;
          font-size: 15px;
          font-weight: 600;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .answer-image {
          width: 100%;
          max-height: 250px;
          object-fit: contain;
          display: block;
        }

        audio {
          width: 100%;
        }

        .image-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .image-dialog {
          width: min(900px, 100%);
          max-height: 90vh;
          overflow: auto;
          border-radius: 10px;
          background: #ffffff;
          color: #111827;
        }

        .image-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 18px;
          background: #30145e;
          color: #ffffff;
        }

        .image-toolbar strong {
          overflow-wrap: anywhere;
        }

        .close-button {
          border: 0;
          background: transparent;
          color: #ffffff;
          font-size: 20px;
          cursor: pointer;
        }

        .full-image {
          width: 100%;
          max-height: 72vh;
          object-fit: contain;
          display: block;
        }

        .image-date {
          padding: 12px;
          font-size: 12px;
          text-align: center;
          color: #64748b;
        }

        .empty,
        .error {
          padding: 24px;
          text-align: center;
          font-size: 14px;
          color: #64748b;
        }

        .error {
          color: #b91c1c;
        }

        button:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .answered-page {
            padding: 14px;
          }

          .evidence-grid {
            grid-template-columns: 1fr;
          }

          .evidence-card img {
            height: 240px;
          }
        }
      `}</style>
    </section>
  );
}
