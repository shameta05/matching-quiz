
"use client";

import { useState, useRef } from "react";

import type {
  PupilWorkProps,
  PupilWorkItem,
} from "./AllWork";

import {
  getPupilWorkItems,
} from "./AllWork";

import type {
  ResultActivityType,
} from "../08-results/ResultsPage";

import type {
  MarksSettingsData,
} from "../02-settings/MarksSettings";

import ReportActivitySelector, {
  REPORT_ACTIVITY_TYPES,
} from "../09-reports/ReportActivitySelector";

type ReportScope =
  | "overall"
  | "subject";

type Props = Omit<
  PupilWorkProps,
  "onView"
> & {
  marksSettings: MarksSettingsData;

  remarks?: Record<string, string>;

  showTeacherRemarks?: boolean;

  onSaveRemarks: (
    pupilId: string,
    subjectName: string | null,
    remarks: string
  ) => Promise<void> | void;

  onGenerateReport: (
    pupilId: string,
    subjectName: string | null,
    activityTypes: ResultActivityType[]
  ) => void;
};

function calculateSummary(
  items: PupilWorkItem[]
) {
  const assigned = items.length;

  const done = items.filter(
    (item) => item.completed
  ).length;

  const marked = items.filter(
    (item) =>
      item.completed &&
      item.marks !== null &&
      Number.isFinite(item.marks) &&
      Number.isFinite(
        item.activity.totalMarks
      ) &&
      item.activity.totalMarks > 0
  );

  const marks = marked.reduce(
    (total, item) =>
      total + (item.marks ?? 0),
    0
  );

  const totalMarks = marked.reduce(
    (total, item) =>
      total + item.activity.totalMarks,
    0
  );

  const percentage =
    totalMarks > 0
      ? (marks / totalMarks) * 100
      : null;

  return {
    assigned,
    done,
    incomplete: assigned - done,
    marked: marked.length,
    awaitingMarks: done - marked.length,
    marks,
    totalMarks,
    percentage,
  };
}

function resolveGrade(
  percentage: number | null,
  settings: MarksSettingsData
) {
  if (
    percentage === null ||
    !Number.isFinite(percentage)
  ) {
    return null;
  }

  const rows = settings.rows
    .filter(
      (row) =>
        String(row.min).trim() !== "" &&
        Number.isFinite(Number(row.min)) &&
        Number(row.min) >= 0 &&
        Number(row.min) <= 100
    )
    .sort(
      (a, b) =>
        Number(b.min) - Number(a.min)
    );

  return rows.find(
    (row) =>
      percentage >= Number(row.min)
  ) ?? null;
}

function formatNumber(value: number) {
  return Number(value.toFixed(2))
    .toString();
}

export default function PerformanceReport({
  year,
  className,
  pupil,
  activities,
  records,
  marksSettings,
  remarks = {},
  showTeacherRemarks = true,
  onSaveRemarks,
  onGenerateReport,
  onBack,
}: Props) {
  const [scope, setScope] =
    useState<ReportScope | null>(null);

  const [subject, setSubject] =
    useState("");

  const [selectedTypes, setSelectedTypes] =
    useState<ResultActivityType[]>(
      [...REPORT_ACTIVITY_TYPES]
    );

  const [draftRemarks, setDraftRemarks] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [error, setError] =
    useState("");

  const saveLock = useRef(false);

  const workItems = getPupilWorkItems(
    year,
    className,
    pupil,
    activities,
    records
  );

  const subjects = [
    ...new Set(
      workItems.map(
        (item) =>
          item.activity.subjectName
      )
    ),
  ].sort((a, b) =>
    a.localeCompare(b)
  );

  const filteredItems =
    workItems.filter(
      (item) =>
        selectedTypes.includes(
          item.activity.activityType
        ) &&
        (
          scope !== "subject" ||
          item.activity.subjectName ===
            subject
        )
    );

  const groupNames =
    scope === "subject"
      ? REPORT_ACTIVITY_TYPES.filter(
          (type) =>
            selectedTypes.includes(type)
        )
      : subjects;

  const groups = groupNames
    .map((name) => {
      const items = filteredItems.filter(
        (item) =>
          scope === "subject"
            ? item.activity.activityType === name
            : item.activity.subjectName === name
      );

      return {
        name,
        items,
        summary: calculateSummary(items),
      };
    })
    .filter(
      (group) => group.items.length > 0
    );

  const overall =
    calculateSummary(filteredItems);

  const display =
    marksSettings.display;

  const columnCount =
    7 +
    Number(display.grade) +
    Number(display.level) +
    Number(display.achievement);

  const remarksKey =
    scope === "subject"
      ? JSON.stringify([subject])
      : JSON.stringify([null]);

  const originalRemarks =
    remarks[remarksKey] ?? "";

  const hasUnsavedRemarks =
    showTeacherRemarks &&
    draftRemarks !== originalRemarks &&
    !saved;

  function confirmLeave() {
    if (saving) return false;

    return (
      !hasUnsavedRemarks ||
      window.confirm(
        "Discard unsaved remarks?"
      )
    );
  }

  function openScope(
    nextScope: ReportScope
  ) {
    const nextSubject =
      subjects[0] ?? "";

    setScope(nextScope);
    setSubject(nextSubject);

    setSelectedTypes([
      ...REPORT_ACTIVITY_TYPES,
    ]);

    const key = JSON.stringify([
      nextScope === "subject"
        ? nextSubject
        : null,
    ]);

    setDraftRemarks(
      remarks[key] ?? ""
    );

    setSaved(false);
    setError("");
  }

  function changeSubject(
    nextSubject: string
  ) {
    if (!confirmLeave()) return;

    setSubject(nextSubject);

    setDraftRemarks(
      remarks[
        JSON.stringify([nextSubject])
      ] ?? ""
    );

    setSaved(false);
    setError("");
  }

  function goBack() {
    if (scope) {
      if (!confirmLeave()) return;

      setScope(null);
      setSaved(false);
      setError("");
      return;
    }

    onBack();
  }

  async function saveRemarks() {
    if (saveLock.current) return;

    if (
      scope === "subject" &&
      !subject
    ) {
      setError("Select a subject.");
      return;
    }

    saveLock.current = true;
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      await onSaveRemarks(
        pupil.id,
        scope === "subject"
          ? subject
          : null,
        draftRemarks
      );

      setSaved(true);
    } catch {
      setError(
        "Unable to save remarks."
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  function generateReport() {
    if (!selectedTypes.length) {
      setError(
        "Select at least one activity type."
      );
      return;
    }

    if (
      scope === "subject" &&
      !subject
    ) {
      setError("Select a subject.");
      return;
    }

    if (hasUnsavedRemarks) {
      setError(
        "Save teacher's remarks first."
      );
      return;
    }

    onGenerateReport(
      pupil.id,
      scope === "subject"
        ? subject
        : null,
      selectedTypes
    );
  }

  function renderSummaryCells(
    summary: ReturnType<
      typeof calculateSummary
    >
  ) {
    const grade = resolveGrade(
      summary.percentage,
      marksSettings
    );

    return (
      <>
        <td>{summary.assigned}</td>

        <td className="done">
          {summary.done}
        </td>

        <td className="incomplete">
          {summary.incomplete}
        </td>

        <td className="marks-cell">
          {summary.totalMarks > 0
            ? `${formatNumber(
                summary.marks
              )} / ${formatNumber(
                summary.totalMarks
              )}`
            : "—"}
        </td>

        <td className="percentage-cell">
          {summary.percentage !== null
            ? `${formatNumber(
                summary.percentage
              )}%`
            : "—"}
        </td>

        {display.grade && (
          <td dir="auto">
            {grade?.grade || "—"}
          </td>
        )}

        {display.level && (
          <td dir="auto">
            {grade?.level || "—"}
          </td>
        )}

        {display.achievement && (
          <td dir="auto">
            {grade?.achievement || "—"}
          </td>
        )}
      </>
    );
  }

  return (
    <section className="performance-page">
      <div>
        <button
          type="button"
          className="outline-button"
          onClick={goBack}
          disabled={saving}
        >
          ← Back
        </button>
      </div>

      <div className="pupil-heading">
        <svg
          width="52"
          height="52"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10"/>
          <circle cx="12" cy="9" r="3"/>
          <path d="M5 20v-2a7 7 0 0 1 14 0v2"/>
        </svg>

        <h2 dir="auto">
          {pupil.name}
        </h2>

        <p dir="auto">
          {pupil.pupilCode}
          {" | "}
          {className}
        </p>
      </div>

      <h1>PERFORMANCE REPORT</h1>

      {!scope ? (
        <div className="folder-grid">
          <button
            type="button"
            className="folder-card purple"
            onClick={() =>
              openScope("overall")
            }
          >
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 3v18h18"/>
              <path d="M8 16v-5"/>
              <path d="M13 16V6"/>
              <path d="M18 16V9"/>
            </svg>

            Overall Performance
          </button>

          <button
            type="button"
            className="folder-card green"
            onClick={() =>
              openScope("subject")
            }
          >
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M12 7v14"/>
              <path d="M12 7C8 4 4 4 2 5v14c4-1 7 0 10 2"/>
              <path d="M12 7c4-3 8-3 10-2v14c-4-1-7 0-10 2"/>
            </svg>

            Per Subject Performance
          </button>
        </div>
      ) : (
        <>
          <h3>
            {scope === "overall"
              ? "OVERALL PERFORMANCE"
              : "PER SUBJECT PERFORMANCE"}
          </h3>

          <div className="filter-panel">
            {scope === "subject" && (
              <div className="field">
                <label htmlFor="performance-subject">
                  Subject
                </label>

                <select
                  id="performance-subject"
                  value={subject}
                  disabled={saving}
                  onChange={(event) =>
                    changeSubject(
                      event.target.value
                    )
                  }
                >
                  {!subjects.length && (
                    <option value="">
                      No subjects available
                    </option>
                  )}

                  {subjects.map((name) => (
                    <option
                      key={name}
                      value={name}
                    >
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <ReportActivitySelector
              value={selectedTypes}
              onChange={setSelectedTypes}
              disabled={saving}
            />
          </div>

          <div className="summary-grid">
            <div className="summary-card blue">
              <span>Assigned</span>
              <strong>
                {overall.assigned}
              </strong>
            </div>

            <div className="summary-card green">
              <span>Completed</span>
              <strong>
                {overall.done}
              </strong>
            </div>

            <div className="summary-card orange">
              <span>Incomplete</span>
              <strong>
                {overall.incomplete}
              </strong>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>No.</th>

                  <th>
                    {scope === "overall"
                      ? "Subject"
                      : "Activity Type"}
                  </th>

                  <th>Assigned</th>
                  <th>Done</th>
                  <th>Incomplete</th>
                  <th>Marks</th>
                  <th>Percentage</th>

                  {display.grade && (
                    <th>Grade</th>
                  )}

                  {display.level && (
                    <th>Level</th>
                  )}

                  {display.achievement && (
                    <th>Achievement</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {groups.map(
                  (group, index) => (
                    <tr key={group.name}>
                      <td>{index + 1}</td>

                      <td
                        className="name-cell"
                        dir="auto"
                      >
                        {group.name}
                      </td>

                      {renderSummaryCells(
                        group.summary
                      )}
                    </tr>
                  )
                )}

                {!groups.length && (
                  <tr>
                    <td
                      colSpan={columnCount}
                      className="empty"
                    >
                      No activities available.
                    </td>
                  </tr>
                )}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan={2}>
                    TOTAL
                  </td>

                  {renderSummaryCells(
                    overall
                  )}
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="report-note">
            Marks and percentages are
            calculated from marked activities
            only.

            {overall.awaitingMarks > 0 && (
              <span>
                {" "}
                Awaiting Marks:
                {" "}
                {overall.awaitingMarks}
              </span>
            )}
          </div>

          {showTeacherRemarks && (
            <div className="remarks-panel">
              <div className="field">
                <label htmlFor="performance-remarks">
                  Teacher&apos;s Remarks
                </label>

                <textarea
                  id="performance-remarks"
                  rows={4}
                  dir="auto"
                  value={draftRemarks}
                  disabled={saving}
                  onChange={(event) => {
                    setDraftRemarks(
                      event.target.value
                    );

                    setSaved(false);
                  }}
                />
              </div>

              <div className="action-row">
                {saved && (
                  <span
                    className="saved"
                    role="status"
                  >
                    Remarks saved.
                  </span>
                )}

                <button
                  type="button"
                  className="purple-button"
                  disabled={saving}
                  onClick={saveRemarks}
                >
                  {saving
                    ? "Saving..."
                    : "Save Remarks"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p
              className="error"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="report-action">
            <button
              type="button"
              className="green-button"
              disabled={
                saving ||
                !selectedTypes.length ||
                !filteredItems.length
              }
              onClick={generateReport}
            >
              Generate Parent Report
            </button>
          </div>
        </>
      )}

      <style jsx>{`
        .performance-page {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        h1, h2, h3, p {
          margin: 0;
        }

        h1 {
          color: #30145e;
          font-size: 24px;
          font-weight: 700;
          text-align: center;
        }

        h3 {
          color: #30145e;
          font-size: 18px;
          text-align: center;
        }

        .pupil-heading {
          background: #173b79;
          border: 2px solid #60a5fa;
          border-radius: 12px;
          padding: 24px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          text-align: center;
        }

        .pupil-heading h2 {
          font-size: 21px;
          font-weight: 700;
        }

        .pupil-heading p {
          font-size: 13px;
        }

        .folder-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .folder-card {
          min-height: 150px;
          padding: 20px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-size: 18px;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
        }

        .purple {
          background: #4c1d95;
          border: 2px solid #a78bfa;
        }

        .green {
          background: #065f46;
          border: 2px solid #34d399;
        }

        .blue {
          background: #173b79;
          border: 2px solid #60a5fa;
        }

        .orange {
          background: #92400e;
          border: 2px solid #fbbf24;
        }

        .filter-panel,
        .remarks-panel {
          padding: 16px;
          border: 1px solid #94a3b8;
          border-radius: 9px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        select,
        textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 11px;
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

        .summary-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .summary-card {
          min-width: 0;
          padding: 18px 8px;
          border-radius: 9px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          text-align: center;
        }

        .summary-card span {
          font-size: 14px;
        }

        .summary-card strong {
          font-size: 28px;
          font-weight: 700;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 750px;
          border-collapse: collapse;
          font-size: 13px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px 9px;
          text-align: center;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        th {
          background: #173b79;
          color: #ffffff;
          font-weight: 600;
        }

        td {
          background: #ffffff;
        }

        tbody tr:nth-child(even) td {
          background: #f8fafc;
        }

        tfoot td {
          background: #ede9fe;
          font-weight: 700;
        }

        .name-cell {
          text-align: start;
          font-weight: 600;
          min-width: 130px;
        }

        .done {
          color: #15803d;
          font-weight: 600;
        }

        .incomplete {
          color: #b45309;
          font-weight: 600;
        }

        .marks-cell,
        .percentage-cell {
          white-space: nowrap;
          font-weight: 600;
        }

        .report-note {
          font-size: 12px;
          color: #64748b;
          line-height: 1.6;
        }

        .action-row {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .report-action {
          display: flex;
          justify-content: center;
        }

        .outline-button,
        .purple-button,
        .green-button {
          padding: 10px 15px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .outline-button {
          background: #ffffff;
          border: 1px solid #7c3aed;
          color: #4c1d95;
        }

        .purple-button {
          background: #4c1d95;
          border: 1px solid #a78bfa;
          color: #ffffff;
        }

        .green-button {
          background: #065f46;
          border: 1px solid #34d399;
          color: #ffffff;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible,
        select:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        .saved {
          color: #15803d;
          font-size: 13px;
          font-weight: 600;
        }

        .error {
          color: #b91c1c;
          font-size: 13px;
          text-align: center;
        }

        .empty {
          padding: 25px;
          color: #64748b;
          text-align: center;
        }

        @media (max-width: 600px) {
          .performance-page {
            padding: 12px;
          }

          .folder-grid {
            gap: 10px;
          }

          .folder-card {
            padding: 12px;
            font-size: 14px;
          }

          .summary-grid {
            gap: 7px;
          }

          .summary-card span {
            font-size: 11px;
          }

          .summary-card strong {
            font-size: 22px;
          }
        }
      `}</style>
    </section>
  );
}
