
"use client";

import { useRef, useState } from "react";
import type { ClassPupil } from "../03-pupils/PupilList";
import type { WorksheetAssignment } from "./WorksheetPage";

export type WorksheetStatus =
  | "Pending"
  | "Received"
  | "Doing"
  | "Finished";

export type PaperStatus =
  | "Submitted"
  | "Not Submitted"
  | "Paper Lost";

export type WorksheetEvidenceItem = {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
};

export type WorksheetPupilRecord = {
  assignmentId: string;
  pupilId: string;
  status: WorksheetStatus;
  paperStatus: PaperStatus;
  marks: number | null;
  evidence: WorksheetEvidenceItem[];
  completed: boolean;
  submittedAt: string | null;
  reminderCount: number;
};

type Props = {
  assignment: WorksheetAssignment;
  pupils: ClassPupil[];
  records: WorksheetPupilRecord[];

  onUpdateRecord: (
    record: WorksheetPupilRecord
  ) => Promise<void> | void;

  onNotify: (
    assignmentId: string,
    pupilIds: string[]
  ) => Promise<void> | void;

  onEvidence: (
    record: WorksheetPupilRecord
  ) => void;

  onView: (
    record: WorksheetPupilRecord
  ) => void;

  onBack: () => void;
};

const statusOptions = [
  {
    name: "Pending",
    background: "#92400E",
    border: "#FBBF24",
  },
  {
    name: "Received",
    background: "#173B79",
    border: "#60A5FA",
  },
  {
    name: "Doing",
    background: "#4C1D95",
    border: "#A78BFA",
  },
  {
    name: "Finished",
    background: "#065F46",
    border: "#34D399",
  },
] as const;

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

export default function WorksheetMonitoring({
  assignment,
  pupils,
  records,
  onUpdateRecord,
  onNotify,
  onEvidence,
  onView,
  onBack,
}: Props) {
  const [filter, setFilter] = useState<
    "All Pupils" | WorksheetStatus
  >("All Pupils");

  const [selected, setSelected] =
    useState<string[]>([]);

  const [draftMarks, setDraftMarks] =
    useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const actionLock = useRef(false);

  const assignedRecords =
    assignment.pupilIds.map((pupilId) => {
      const pupil = pupils.find(
        (item) => item.id === pupilId
      );

      const existingRecord = records.find(
        (item) =>
          item.assignmentId === assignment.id &&
          item.pupilId === pupilId
      );

      const record: WorksheetPupilRecord =
        existingRecord ?? {
          assignmentId: assignment.id,
          pupilId,
          status: "Pending",
          paperStatus: "Not Submitted",
          marks: null,
          evidence: [],
          completed: false,
          submittedAt: null,
          reminderCount: 0,
        };

      return {
        pupilId,
        name: pupil?.name ?? pupilId,
        record,
      };
    });

  const visibleRecords = assignedRecords.filter(
    ({ record }) =>
      filter === "All Pupils" ||
      record.status === filter
  );

  const completedCount = assignedRecords.filter(
    ({ record }) => record.completed
  ).length;

  const incompleteCount =
    assignedRecords.length - completedCount;

  const allSelected =
    visibleRecords.length > 0 &&
    visibleRecords.every(({ pupilId }) =>
      selected.includes(pupilId)
    );

  const selectedIncomplete =
    assignedRecords
      .filter(
        ({ pupilId, record }) =>
          selected.includes(pupilId) &&
          !record.completed
      )
      .map(({ pupilId }) => pupilId);

  function changeFilter(
    value: "All Pupils" | WorksheetStatus
  ) {
    setFilter(value);
    setSelected([]);
  }

  function toggleAll(checked: boolean) {
    setSelected(
      checked
        ? visibleRecords.map(
            ({ pupilId }) => pupilId
          )
        : []
    );
  }

  function togglePupil(
    pupilId: string,
    checked: boolean
  ) {
    setSelected((previous) =>
      checked
        ? [...new Set([...previous, pupilId])]
        : previous.filter(
            (id) => id !== pupilId
          )
    );
  }

  async function saveRecord(
    record: WorksheetPupilRecord
  ): Promise<boolean> {
    if (actionLock.current) return false;

    actionLock.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await onUpdateRecord(record);
      return true;
    } catch {
      setError(
        "Unable to save changes. Please try again."
      );

      return false;
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  async function changePaperStatus(
    record: WorksheetPupilRecord,
    paperStatus: PaperStatus
  ) {
    const submitted =
      paperStatus === "Submitted";

    await saveRecord({
      ...record,
      paperStatus,

      submittedAt: submitted
        ? record.submittedAt ??
          new Date().toISOString()
        : null,

      completed: submitted
        ? record.completed
        : false,

      status:
        !submitted && record.completed
          ? "Doing"
          : record.status,
    });
  }

  async function saveMarks(
    record: WorksheetPupilRecord
  ) {
    const value =
      draftMarks[record.pupilId];

    if (value === undefined) return;

    const marks =
      value.trim() === ""
        ? null
        : Number(value);

    if (
      marks !== null &&
      (
        !Number.isFinite(marks) ||
        marks < 0 ||
        marks > assignment.totalMarks
      )
    ) {
      setError(
        `Marks must be between 0 and ${assignment.totalMarks}.`
      );

      return;
    }

    const saved = await saveRecord({
      ...record,
      marks,

      completed:
        marks === null
          ? false
          : record.completed,

      status:
        marks === null && record.completed
          ? "Doing"
          : record.status,
    });

    if (saved) {
      setDraftMarks((previous) => {
        const next = { ...previous };

        delete next[record.pupilId];

        return next;
      });
    }
  }

  async function changeCompleted(
    record: WorksheetPupilRecord,
    checked: boolean
  ) {
    if (
      checked &&
      (
        record.paperStatus !== "Submitted" ||
        record.marks === null
      )
    ) {
      setError(
        "Record paper submission and marks first."
      );

      return;
    }

    await saveRecord({
      ...record,
      completed: checked,
      status: checked ? "Finished" : "Doing",
    });
  }

  async function notifyPupils(
    pupilIds: string[]
  ) {
    const eligibleIds =
      assignedRecords
        .filter(
          ({ pupilId, record }) =>
            pupilIds.includes(pupilId) &&
            !record.completed
        )
        .map(({ pupilId }) => pupilId);

    if (
      !eligibleIds.length ||
      actionLock.current
    ) {
      return;
    }

    actionLock.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await onNotify(
        assignment.id,
        eligibleIds
      );

      setMessage(
        `Notification sent to ${eligibleIds.length} pupil(s).`
      );

      setSelected([]);
    } catch {
      setError(
        "Unable to send notification. Please try again."
      );
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="worksheet-monitoring">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          disabled={busy}
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <div className="page-title">
        <h1>{assignment.code}</h1>

        <p dir="auto">
          {assignment.title}
        </p>
      </div>

      <div className="information-grid">
        <div className="information-cell">
          <span>Learning Standard</span>

          <strong dir="auto">
            {assignment.learningStandard || "—"}
          </strong>
        </div>

        <div className="information-cell">
          <span>Assigned Date &amp; Time</span>

          <strong>
            {formatDate(assignment.assignedAt)}
          </strong>
        </div>

        <div className="information-cell">
          <span>Total Marks</span>

          <strong>
            {assignment.totalMarks}
          </strong>
        </div>

        <div className="information-cell">
          <span>Passing Marks</span>

          <strong>
            {assignment.passingMarks}
          </strong>
        </div>
      </div>

      <div className="status-grid">
        {statusOptions.map((item) => (
          <button
            key={item.name}
            type="button"
            className="status-card"
            aria-pressed={filter === item.name}
            onClick={() =>
              changeFilter(item.name)
            }
            style={{
              background: item.background,
              border: `2px solid ${item.border}`,
              outline:
                filter === item.name
                  ? `2px solid ${item.background}`
                  : "none",
              outlineOffset: "2px",
            }}
          >
            <strong>
              {
                assignedRecords.filter(
                  ({ record }) =>
                    record.status === item.name
                ).length
              }
            </strong>

            <span>{item.name}</span>
          </button>
        ))}
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={
            filter === "All Pupils"
              ? "purple-button"
              : "outline-button"
          }
          onClick={() =>
            changeFilter("All Pupils")
          }
        >
          All Pupils ({assignedRecords.length})
        </button>

        <button
          type="button"
          className="outline-button"
          disabled={
            busy ||
            selectedIncomplete.length === 0
          }
          onClick={() =>
            notifyPupils(selectedIncomplete)
          }
        >
          Notify Selected
        </button>
      </div>

      <div className="table-panel">
        <div className="table-heading">
          Pupil Monitoring
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Pupil Name</th>

                <th>
                  <label className="select-all">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      disabled={
                        visibleRecords.length === 0
                      }
                      onChange={(event) =>
                        toggleAll(
                          event.target.checked
                        )
                      }
                    />

                    All
                  </label>
                </th>

                <th>Status</th>
                <th>Paper Status</th>

                <th>
                  Marks / {assignment.totalMarks}
                </th>

                <th>Evidence</th>
                <th>Completed</th>
                <th>Submitted Date &amp; Time</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visibleRecords.map(
                ({ pupilId, name, record }, index) => {
                  const marksValue =
                    draftMarks[pupilId] ??
                    (
                      record.marks === null
                        ? ""
                        : String(record.marks)
                    );

                  const hasDraft =
                    draftMarks[pupilId] !==
                    undefined;

                  const passed =
                    record.marks !== null &&
                    record.marks >=
                      assignment.passingMarks;

                  const statusColor =
                    statusOptions.find(
                      (item) =>
                        item.name === record.status
                    )?.background;

                  return (
                    <tr key={pupilId}>
                      <td>{index + 1}</td>

                      <td
                        className="pupil-name"
                        dir="auto"
                      >
                        {name}
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select ${name}`}
                          checked={
                            selected.includes(pupilId)
                          }
                          onChange={(event) =>
                            togglePupil(
                              pupilId,
                              event.target.checked
                            )
                          }
                        />
                      </td>

                      <td>
                        <span
                          className="status-label"
                          style={{
                            background: statusColor,
                          }}
                        >
                          {record.status}
                        </span>
                      </td>

                      <td>
                        <select
                          aria-label={`Paper status for ${name}`}
                          value={record.paperStatus}
                          disabled={busy}
                          onChange={(event) =>
                            changePaperStatus(
                              record,
                              event.target
                                .value as PaperStatus
                            )
                          }
                        >
                          <option value="Submitted">
                            Submitted
                          </option>

                          <option value="Not Submitted">
                            Not Submitted
                          </option>

                          <option value="Paper Lost">
                            Paper Lost
                          </option>
                        </select>
                      </td>

                      <td>
                        <div className="marks-cell">
                          <input
                            type="number"
                            min={0}
                            max={assignment.totalMarks}
                            step="any"
                            value={marksValue}
                            placeholder="—"
                            disabled={busy}
                            aria-label={`Marks for ${name}`}
                            className={
                              record.marks === null ||
                              hasDraft
                                ? "marks-input"
                                : passed
                                ? "marks-input pass"
                                : "marks-input fail"
                            }
                            onChange={(event) => {
                              const value =
                                event.target.value;

                              setDraftMarks(
                                (previous) => ({
                                  ...previous,
                                  [pupilId]: value,
                                })
                              );
                            }}
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter"
                              ) {
                                event.preventDefault();
                                saveMarks(record);
                              }
                            }}
                          />

                          {hasDraft ? (
                            <button
                              type="button"
                              className="small-save"
                              disabled={busy}
                              onClick={() =>
                                saveMarks(record)
                              }
                            >
                              Save
                            </button>
                          ) : (
                            record.marks !== null && (
                              <span
                                className={
                                  passed
                                    ? "pass"
                                    : "fail"
                                }
                              >
                                {passed
                                  ? "Pass"
                                  : "Fail"}
                              </span>
                            )
                          )}
                        </div>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={
                            record.evidence.length
                              ? "evidence-button uploaded"
                              : "evidence-button"
                          }
                          title={
                            record.evidence.length
                              ? "View evidence"
                              : "Upload evidence"
                          }
                          aria-label={`Evidence for ${name}`}
                          disabled={busy}
                          onClick={() =>
                            onEvidence(record)
                          }
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect
                              x="3"
                              y="3"
                              width="18"
                              height="18"
                              rx="2"
                            />

                            <circle
                              cx="8.5"
                              cy="8.5"
                              r="1.5"
                            />

                            <path d="m3 17 5-5 4 4 4-5 5 6" />
                          </svg>

                          {record.evidence.length > 0 && (
                            <span className="evidence-count">
                              ✓ {record.evidence.length}
                            </span>
                          )}
                        </button>
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Completed for ${name}`}
                          checked={record.completed}
                          disabled={
                            busy ||
                            hasDraft ||
                            (
                              !record.completed &&
                              (
                                record.paperStatus !==
                                  "Submitted" ||
                                record.marks === null
                              )
                            )
                          }
                          onChange={(event) =>
                            changeCompleted(
                              record,
                              event.target.checked
                            )
                          }
                        />
                      </td>

                      <td className="date-cell">
                        {formatDate(record.submittedAt)}
                      </td>

                      <td>
                        {record.completed ? (
                          <button
                            type="button"
                            className="outline-button"
                            disabled={busy}
                            onClick={() =>
                              onView(record)
                            }
                          >
                            View
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="notify-button"
                            disabled={busy}
                            onClick={() =>
                              notifyPupils([pupilId])
                            }
                          >
                            Notify ({record.reminderCount})
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                }
              )}

              {visibleRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="empty"
                  >
                    No pupils
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="success" role="status">
          ✓ {message}
        </p>
      )}

      <div className="summary-grid">
        <div className="summary-card">
          <span>Assigned</span>
          <strong>{assignedRecords.length}</strong>
        </div>

        <div className="summary-card">
          <span>Done</span>
          <strong className="pass">
            {completedCount}
          </strong>
        </div>

        <div className="summary-card">
          <span>Incomplete</span>
          <strong className="incomplete">
            {incompleteCount}
          </strong>
        </div>
      </div>

      <style jsx>{`
        .worksheet-monitoring {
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

        .page-title {
          text-align: center;
        }

        h1 {
          margin: 0;
          font-size: 25px;
          font-weight: 700;
          color: #30145e;
        }

        .page-title p {
          margin: 8px 0 0;
          font-size: 15px;
          color: #64748b;
        }

        .information-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          border: 2px solid #173b79;
          border-radius: 9px;
          overflow: hidden;
        }

        .information-cell {
          padding: 15px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          border: 1px solid #cbd5e1;
        }

        .information-cell span {
          font-size: 13px;
          color: #64748b;
        }

        .information-cell strong {
          font-size: 15px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .status-grid {
          display: grid;
          grid-template-columns: repeat(
            4,
            minmax(0, 1fr)
          );
          gap: 12px;
        }

        .status-card {
          min-height: 95px;
          padding: 12px;
          border-radius: 9px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
        }

        .status-card strong {
          font-size: 28px;
        }

        .status-card span {
          font-size: 14px;
          font-weight: 600;
        }

        .filter-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .outline-button,
        .purple-button,
        .notify-button {
          padding: 8px 13px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
        }

        .purple-button {
          background: #4c1d95;
          color: #ffffff;
        }

        .notify-button {
          background: #fff7ed;
          border-color: #f59e0b;
          color: #92400e;
        }

        .table-panel {
          border: 2px solid #173b79;
          border-radius: 9px;
          overflow: hidden;
        }

        .table-heading {
          padding: 14px 18px;
          background: #173b79;
          color: #ffffff;
          font-weight: 600;
        }

        .table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 1120px;
          border-collapse: collapse;
          font-size: 13px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 11px 8px;
          text-align: center;
          vertical-align: middle;
        }

        th {
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
        }

        td {
          background: #ffffff;
        }

        .pupil-name {
          min-width: 150px;
          text-align: start;
          font-weight: 600;
        }

        .select-all {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: #4c1d95;
          cursor: pointer;
        }

        .status-label {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 5px;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
        }

        select {
          max-width: 145px;
          padding: 8px 5px;
          border: 1px solid #94a3b8;
          border-radius: 5px;
          background: #ffffff;
          color: #111827;
          font-size: 12px;
        }

        .marks-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          font-size: 12px;
        }

        .marks-input {
          width: 65px;
          box-sizing: border-box;
          padding: 8px 5px;
          border: 1px solid #94a3b8;
          border-radius: 5px;
          background: #ffffff;
          color: #111827;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
        }

        .small-save {
          padding: 4px 12px;
          border: 1px solid #34d399;
          border-radius: 4px;
          background: #065f46;
          color: #ffffff;
          font-size: 11px;
          cursor: pointer;
        }

        .pass {
          color: #15803d;
          font-weight: 600;
        }

        .fail {
          color: #b91c1c;
          font-weight: 600;
        }

        .incomplete {
          color: #b45309;
        }

        .evidence-button {
          min-width: 38px;
          min-height: 34px;
          padding: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border: 1px solid #94a3b8;
          border-radius: 5px;
          background: #ffffff;
          color: #4c1d95;
          cursor: pointer;
        }

        .uploaded {
          color: #15803d;
          border-color: #34d399;
          background: #ecfdf5;
        }

        .evidence-count {
          font-size: 11px;
          font-weight: 600;
        }

        .date-cell {
          min-width: 120px;
          font-size: 12px;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(
            3,
            minmax(0, 1fr)
          );
          gap: 12px;
        }

        .summary-card {
          padding: 16px;
          border: 1px solid #94a3b8;
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .summary-card span {
          color: #64748b;
          font-size: 13px;
        }

        .summary-card strong {
          font-size: 25px;
          font-weight: 700;
        }

        .empty {
          padding: 24px;
          color: #64748b;
        }

        .error,
        .success {
          margin: 0;
          font-size: 14px;
          text-align: center;
          font-weight: 600;
        }

        .error {
          color: #b91c1c;
        }

        .success {
          color: #15803d;
        }

        button:disabled,
        input:disabled,
        select:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible,
        select:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .worksheet-monitoring {
            padding: 14px;
          }

          .status-grid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }
        }
      `}</style>
    </section>
  );
}
