
"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";

import {
  getResultOutcome,
  type ResultSelection,
  type ResultActivityType,
} from "./ResultsPage";

export type FollowupMode =
  | "Remedial"
  | "Improvement";

export type FollowupResource = {
  id: string;
  code: string;
  title: string;
  activityType: ResultActivityType;
  totalMarks: number | null;
  durationMinutes?: number;
  gameType?: string;
};

export type FollowupAssignment = {
  id: string;

  originalAssignmentId: string;
  originalActivityCode: string;

  resourceId: string;
  code: string;
  title: string;

  activityType: ResultActivityType;
  followupMode: FollowupMode;

  year: number;
  className: string;
  subjectName: string;

  pupilIds: string[];

  learningStandard: string;
  teacherRemarks: string;

  totalMarks: number;
  passingMarks: number;

  durationMinutes?: number;
  gameType?: string;

  assignedAt: string;
  completedCount: number;

  mode: "print-and-do" | "online";
};

type Props = {
  selection: ResultSelection;

  mode: FollowupMode;

  defaultPassingPercentage?: number;

  onSearchActivity: (
    activityType: ResultActivityType,
    code: string
  ) => Promise<FollowupResource | null>;

  renderActivityPreview: (
    resource: FollowupResource
  ) => ReactNode;

  onPrintWorksheet?: (
    resource: FollowupResource
  ) => void;

  onAssign: (
    assignment: FollowupAssignment
  ) => Promise<void> | void;

  onBack: () => void;
};

const activityTypes = [
  {
    name: "Worksheet",
    background: "#4C1D95",
    border: "#A78BFA",
  },
  {
    name: "Quiz Test",
    background: "#173B79",
    border: "#60A5FA",
  },
  {
    name: "Mini Quiz",
    background: "#065F46",
    border: "#34D399",
  },
] as const;

function ActivityIcon({
  type,
}: {
  type: ResultActivityType;
}) {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "Worksheet" ? (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ) : type === "Quiz Test" ? (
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
          <path d="M9 11h6M9 15h6M9 19h6" />
        </>
      ) : (
        <>
          <path d="M7 6h10a4 4 0 0 1 4 4l1 6a3 3 0 0 1-5 3l-3-3h-4l-3 3a3 3 0 0 1-5-3l1-6a4 4 0 0 1 4-4z" />
          <path d="M7 9v6M4 12h6M16 10h.01M19 13h.01" />
        </>
      )}
    </svg>
  );
}

export default function RemedialImprovement({
  selection,
  mode,
  defaultPassingPercentage = 50,
  onSearchActivity,
  renderActivityPreview,
  onPrintWorksheet,
  onAssign,
  onBack,
}: Props) {
  const {
    activity,
    pupil,
    record,
  } = selection;

  const [activityType, setActivityType] =
    useState<ResultActivityType>("Worksheet");

  const [code, setCode] = useState("");

  const [resource, setResource] =
    useState<FollowupResource | null>(null);

  const [totalMarks, setTotalMarks] =
    useState("");

  const [passingMarks, setPassingMarks] =
    useState("");

  const [learningStandard, setLearningStandard] =
    useState(activity.learningStandard);

  const [teacherRemarks, setTeacherRemarks] =
    useState("");

  const [searching, setSearching] =
    useState(false);

  const [assigning, setAssigning] =
    useState(false);

  const [assigned, setAssigned] =
    useState<FollowupAssignment | null>(null);

  const [error, setError] = useState("");

  const searchVersion = useRef(0);
  const assignmentLock = useRef(false);

  const outcome = getResultOutcome(
    activity,
    record
  );

  const marked =
    outcome === "Pass" ||
    outcome === "Fail";

  const eligible =
    marked &&
    activity.pupilIds.includes(pupil.id) &&
    record.assignmentId === activity.id &&
    record.pupilId === pupil.id &&
    pupil.joiningStatus === "Joined";

  const percentage =
    marked && record.marks !== null
      ? (
          (record.marks /
            activity.totalMarks) *
          100
        ).toFixed(2)
      : null;

  const passingPercentage = Math.min(
    100,
    Math.max(
      0,
      Number.isFinite(defaultPassingPercentage)
        ? defaultPassingPercentage
        : 50
    )
  );

  const marksValid =
    totalMarks.trim() !== "" &&
    passingMarks.trim() !== "" &&
    Number.isFinite(Number(totalMarks)) &&
    Number.isFinite(Number(passingMarks)) &&
    Number(totalMarks) > 0 &&
    Number(passingMarks) >= 0 &&
    Number(passingMarks) <= Number(totalMarks);

  function suggestedPassingMarks(
    total: number
  ) {
    return String(
      Math.min(
        total,
        Math.round(
          total * passingPercentage
        ) / 100
      )
    );
  }

  function resetResource() {
    searchVersion.current += 1;

    setResource(null);
    setTotalMarks("");
    setPassingMarks("");
    setSearching(false);
    setError("");
  }

  function changeType(
    next: ResultActivityType
  ) {
    if (assigning || assigned) return;

    setActivityType(next);
    setCode("");
    resetResource();
  }

  function changeCode(value: string) {
    if (assigning || assigned) return;

    setCode(value);
    resetResource();
  }

  async function searchActivity() {
    const searchCode =
      code.trim().toUpperCase();

    if (!searchCode) {
      setError("Enter activity code.");
      return;
    }

    const version = ++searchVersion.current;

    setSearching(true);
    setResource(null);
    setTotalMarks("");
    setPassingMarks("");
    setError("");

    try {
      const result =
        await onSearchActivity(
          activityType,
          searchCode
        );

      if (
        version !== searchVersion.current
      ) {
        return;
      }

      if (
        !result ||
        result.activityType !== activityType
      ) {
        setError(
          "Activity not found or unavailable."
        );
        return;
      }

      if (
        result.code.trim().toUpperCase() ===
          activity.code.trim().toUpperCase() &&
        result.activityType ===
          activity.activityType
      ) {
        setError(
          "Select a new activity code."
        );
        return;
      }

      if (
        activityType !== "Worksheet" &&
        (
          result.totalMarks === null ||
          !Number.isFinite(result.totalMarks) ||
          result.totalMarks <= 0 ||
          !Number.isFinite(
            result.durationMinutes
          ) ||
          Number(result.durationMinutes) <= 0
        )
      ) {
        setError(
          "Invalid activity marks or duration."
        );
        return;
      }

      setResource(result);
      setCode(result.code);

      if (
        result.totalMarks !== null &&
        Number.isFinite(result.totalMarks) &&
        result.totalMarks > 0
      ) {
        setTotalMarks(
          String(result.totalMarks)
        );

        setPassingMarks(
          suggestedPassingMarks(
            result.totalMarks
          )
        );
      }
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
        setSearching(false);
      }
    }
  }

  function updateTotalMarks(
    value: string
  ) {
    setTotalMarks(value);
    setError("");

    const total = Number(value);

    setPassingMarks(
      value.trim() !== "" &&
      Number.isFinite(total) &&
      total > 0
        ? suggestedPassingMarks(total)
        : ""
    );
  }

  async function confirmAssignment() {
    if (
      !resource ||
      !eligible ||
      assigned ||
      assignmentLock.current
    ) {
      return;
    }

    if (!marksValid) {
      setError(
        "Enter valid total and passing marks."
      );
      return;
    }

    const newAssignment:
      FollowupAssignment = {
        id: crypto.randomUUID(),

        originalAssignmentId: activity.id,
        originalActivityCode: activity.code,

        resourceId: resource.id,
        code: resource.code,
        title: resource.title,

        activityType:
          resource.activityType,

        followupMode: mode,

        year: activity.year,
        className: activity.className,
        subjectName: activity.subjectName,

        pupilIds: [pupil.id],

        learningStandard:
          learningStandard,

        teacherRemarks:
          teacherRemarks.trim(),

        totalMarks: Number(totalMarks),

        passingMarks:
          Number(passingMarks),

        durationMinutes:
          resource.durationMinutes,

        gameType: resource.gameType,

        assignedAt:
          new Date().toISOString(),

        completedCount: 0,

        mode:
          activityType === "Worksheet"
            ? "print-and-do"
            : "online",
      };

    assignmentLock.current = true;

    setAssigning(true);
    setError("");

    try {
      await onAssign(newAssignment);

      setAssigned(newAssignment);
    } catch {
      setError(
        "Unable to assign activity. Please try again."
      );
    } finally {
      assignmentLock.current = false;
      setAssigning(false);
    }
  }

  return (
    <section className="followup-page">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          disabled={assigning}
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>{mode.toUpperCase()}</h1>

      <div className="original-panel">
        <div className="pupil-heading">
          <h2 dir="auto">
            {pupil.name}
          </h2>

          <p>
            {pupil.pupilCode}
            {" | "}
            {activity.className}
          </p>
        </div>

        <div className="original-content">
          <h3>Original Result</h3>

          <table>
            <tbody>
              <tr>
                <th>Activity Code</th>
                <td>{activity.code}</td>
              </tr>

              <tr>
                <th>Activity Type</th>
                <td>{activity.activityType}</td>
              </tr>

              <tr>
                <th>Learning Standard</th>

                <td dir="auto">
                  {activity.learningStandard || "—"}
                </td>
              </tr>

              <tr>
                <th>Marks</th>

                <td>
                  {marked
                    ? `${record.marks} / ${activity.totalMarks}`
                    : "—"}
                </td>
              </tr>

              <tr>
                <th>Percentage</th>

                <td>
                  {percentage !== null
                    ? `${percentage}%`
                    : "—"}
                </td>
              </tr>

              <tr>
                <th>Result</th>

                <td
                  className={
                    outcome === "Pass"
                      ? "pass"
                      : outcome === "Fail"
                        ? "fail"
                        : "pending"
                  }
                >
                  {outcome}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {!eligible && (
        <p className="error" role="alert">
          This pupil is not eligible for
          a follow-up assignment.
        </p>
      )}

      {eligible && !assigned && (
        <div className="assignment-panel">
          <fieldset disabled={assigning}>
            <h3>Select Activity Type</h3>

            <div className="activity-grid">
              {activityTypes.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className="activity-card"
                  aria-pressed={
                    activityType === item.name
                  }
                  onClick={() =>
                    changeType(item.name)
                  }
                  style={{
                    background:
                      item.background,

                    border:
                      activityType === item.name
                        ? "3px solid #FBBF24"
                        : `2px solid ${item.border}`,
                  }}
                >
                  <ActivityIcon
                    type={item.name}
                  />

                  <span>{item.name}</span>

                  {activityType === item.name && (
                    <span className="selected-icon">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>

            <hr />

            <h2 className="code-heading">
              {activityType.toUpperCase()} CODE
            </h2>

            <form
              className="search-row"
              onSubmit={(event) => {
                event.preventDefault();
                searchActivity();
              }}
            >
              <input
                value={code}
                placeholder="Enter activity code"
                aria-label="Activity code"
                autoComplete="off"
                spellCheck={false}
                onChange={(event) =>
                  changeCode(
                    event.target.value
                  )
                }
              />

              <button
                type="submit"
                className="purple-button"
                disabled={
                  searching ||
                  !code.trim()
                }
              >
                {searching
                  ? "Searching..."
                  : "Search"}
              </button>
            </form>

            {resource && (
              <>
                <div className="preview-panel">
                  <div className="preview-heading">
                    {activityType} Preview
                  </div>

                  <div className="preview-content">
                    {renderActivityPreview(
                      resource
                    )}
                  </div>
                </div>

                {activityType === "Worksheet" &&
                  onPrintWorksheet && (
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() =>
                        onPrintWorksheet(
                          resource
                        )
                      }
                    >
                      Print Worksheet
                    </button>
                  )}

                <div className="marks-grid">
                  <div className="field">
                    <label htmlFor="followup-total">
                      Total Marks
                    </label>

                    <input
                      id="followup-total"
                      type="number"
                      min={0}
                      step="any"
                      value={totalMarks}
                      readOnly={
                        activityType !== "Worksheet"
                      }
                      className={
                        activityType !== "Worksheet"
                          ? "readonly-input"
                          : ""
                      }
                      onChange={(event) =>
                        updateTotalMarks(
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="followup-passing">
                      Passing Marks
                    </label>

                    <input
                      id="followup-passing"
                      type="number"
                      min={0}
                      max={
                        Number(totalMarks) || 0
                      }
                      step="any"
                      value={passingMarks}
                      onChange={(event) => {
                        setPassingMarks(
                          event.target.value
                        );

                        setError("");
                      }}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="followup-standard">
                    Learning Standard
                  </label>

                  <textarea
                    id="followup-standard"
                    rows={2}
                    dir="auto"
                    value={learningStandard}
                    onChange={(event) =>
                      setLearningStandard(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="followup-remarks">
                    Teacher&apos;s Remarks
                  </label>

                  <textarea
                    id="followup-remarks"
                    rows={3}
                    dir="auto"
                    placeholder="Optional remarks"
                    value={teacherRemarks}
                    onChange={(event) =>
                      setTeacherRemarks(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="assigned-pupil">
                  <span>Assign To</span>

                  <strong dir="auto">
                    {pupil.name}
                    {" — "}
                    {pupil.pupilCode}
                  </strong>
                </div>

                <button
                  type="button"
                  className="green-button"
                  disabled={
                    assigning ||
                    !marksValid
                  }
                  onClick={confirmAssignment}
                >
                  {assigning
                    ? "Assigning..."
                    : "Confirm & Assign"}
                </button>
              </>
            )}

            {error && (
              <p
                className="error"
                role="alert"
              >
                {error}
              </p>
            )}
          </fieldset>
        </div>
      )}

      {assigned && (
        <div className="success-panel">
          <h2>
            ✓ {mode} Activity Assigned
          </h2>

          <table>
            <tbody>
              <tr>
                <th>Pupil Name</th>
                <td dir="auto">{pupil.name}</td>
              </tr>

              <tr>
                <th>Original Activity</th>
                <td>{activity.code}</td>
              </tr>

              <tr>
                <th>New Activity</th>
                <td>{assigned.code}</td>
              </tr>

              <tr>
                <th>Activity Type</th>
                <td>{assigned.activityType}</td>
              </tr>

              <tr>
                <th>Status</th>
                <td className="pending">
                  Pending
                </td>
              </tr>
            </tbody>
          </table>

          <button
            type="button"
            className="purple-button"
            onClick={onBack}
          >
            Back to Results
          </button>
        </div>
      )}

      <style jsx>{`
        .followup-page {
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

        h1,
        h2,
        h3,
        p {
          margin: 0;
        }

        h1 {
          text-align: center;
          font-size: 24px;
          font-weight: 700;
          color: #30145e;
        }

        h2 {
          font-size: 19px;
          font-weight: 600;
        }

        h3 {
          font-size: 16px;
          font-weight: 600;
        }

        .original-panel {
          border: 2px solid #173b79;
          border-radius: 10px;
          overflow: hidden;
        }

        .pupil-heading {
          padding: 20px;
          background: #173b79;
          color: #ffffff;
          text-align: center;
        }

        .pupil-heading p {
          margin-top: 8px;
          font-size: 13px;
        }

        .original-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px;
          text-align: start;
          vertical-align: middle;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        th {
          width: 42%;
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
        }

        td {
          background: #ffffff;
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

        .assignment-panel {
          padding: 20px;
          border: 2px solid #4c1d95;
          border-radius: 12px;
        }

        fieldset {
          border: 0;
          margin: 0;
          padding: 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .activity-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .activity-card {
          position: relative;
          min-height: 115px;
          padding: 15px 8px;
          border-radius: 9px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .selected-icon {
          position: absolute;
          top: 6px;
          right: 10px;
          font-size: 15px;
        }

        hr {
          width: 100%;
          border: 0;
          border-top: 1px solid #cbd5e1;
        }

        .code-heading {
          text-align: center;
          color: #30145e;
        }

        .search-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        input,
        textarea {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          font: inherit;
          font-size: 14px;
        }

        textarea {
          resize: vertical;
        }

        .search-row input {
          flex: 1;
          text-align: center;
          font-weight: 600;
        }

        .outline-button,
        .purple-button,
        .green-button {
          padding: 10px 16px;
          border: 1px solid #a78bfa;
          border-radius: 7px;
          background: #4c1d95;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .outline-button {
          background: #ffffff;
          color: #4c1d95;
          border-color: #7c3aed;
        }

        .green-button {
          width: 100%;
          padding: 14px;
          background: #065f46;
          border-color: #34d399;
        }

        .preview-panel {
          border: 1px solid #94a3b8;
          border-radius: 9px;
          overflow: hidden;
        }

        .preview-heading {
          padding: 12px;
          background: #f1f5f9;
          border-bottom: 1px solid #94a3b8;
          text-align: center;
          font-weight: 600;
        }

        .preview-content {
          padding: 18px;
          background: #f8fafc;
          overflow: auto;
        }

        .marks-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .field label {
          font-size: 14px;
          font-weight: 600;
        }

        .readonly-input {
          background: #f1f5f9;
          font-weight: 600;
        }

        .assigned-pupil {
          border: 1px solid #94a3b8;
          border-radius: 8px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .assigned-pupil span {
          color: #64748b;
          font-size: 12px;
        }

        .assigned-pupil strong {
          font-size: 15px;
        }

        .success-panel {
          padding: 20px;
          border: 2px solid #15803d;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .success-panel h2 {
          text-align: center;
          color: #15803d;
        }

        .error {
          color: #b91c1c;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
        }

        button:disabled,
        fieldset:disabled {
          opacity: 0.6;
        }

        button:disabled {
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .followup-page,
          .assignment-panel {
            padding: 14px;
          }

          .activity-card {
            font-size: 12px;
            min-height: 100px;
          }

          .activity-grid {
            gap: 7px;
          }

          .preview-content {
            padding: 8px;
          }
        }
      `}</style>
    </section>
  );
}
