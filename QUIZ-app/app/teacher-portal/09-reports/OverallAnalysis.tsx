
"use client";

import { useState } from "react";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

import type {
  SchoolProfileData,
} from "../02-settings/SchoolProfile";

import type {
  TeacherProfileData,
} from "../02-settings/TeacherProfile";

import type {
  ClassSettingsData,
} from "../02-settings/ClassSettings";

import {
  getResultOutcome,
  type ResultActivity,
  type ResultActivityType,
  type PupilResultRecord,
} from "../08-results/ResultsPage";

export type AnalysisRow = {
  id: string;
  code: string;
  activityType: ResultActivityType;
  learningStandard: string;
  totalAssigned: number;
  done: number;
  incomplete: number;
  pass: number;
  fail: number;
  marked: number;
  percentageSum: number;
  average: number | null;
};

export type AnalysisExportData = {
  schoolName: string;
  teacherName: string;
  year: number;
  className: string;
  subjectName: string;
  pupilName: string;
  rows: AnalysisRow[];
  totals: AnalysisRow;
};

type Props = {
  year: number;
  className: string;
  subjectName?: string;

  pupils: ClassPupil[];
  activities: ResultActivity[];
  records: PupilResultRecord[];

  schoolProfile: SchoolProfileData;
  teacherProfile: TeacherProfileData;

  reportSettings?:
    ClassSettingsData["reportSettings"];

  initialPupilId?: string;

  onExportExcel: (
    data: AnalysisExportData
  ) => Promise<void> | void;

  onBack: () => void;
};

const activityTypes: ResultActivityType[] = [
  "Worksheet",
  "Quiz Test",
  "Mini Quiz",
];

export function calculateAnalysisRow(
  activity: ResultActivity,
  records: PupilResultRecord[],
  pupilId: string = ""
): AnalysisRow {
  const pupilIds = [
    ...new Set(activity.pupilIds),
  ].filter(
    (id) => !pupilId || id === pupilId
  );

  let done = 0;
  let pass = 0;
  let fail = 0;
  let marked = 0;
  let percentageSum = 0;

  for (const id of pupilIds) {
    const record = records.find(
      (item) =>
        item.assignmentId === activity.id &&
        item.pupilId === id
    );

    if (!record?.completed) {
      continue;
    }

    done += 1;

    const outcome = getResultOutcome(
      activity,
      record
    );

    if (
      outcome === "Pass" ||
      outcome === "Fail"
    ) {
      if (
        record.marks === null ||
        !Number.isFinite(record.marks) ||
        !Number.isFinite(activity.totalMarks) ||
        activity.totalMarks <= 0 ||
        record.marks < 0 ||
        record.marks > activity.totalMarks
      ) {
        continue;
      }

      if (outcome === "Pass") {
        pass += 1;
      } else {
        fail += 1;
      }

      marked += 1;

      percentageSum +=
        (record.marks /
          activity.totalMarks) *
        100;
    }
  }

  return {
    id: activity.id,
    code: activity.code,
    activityType: activity.activityType,

    learningStandard:
      activity.learningStandard || "",

    totalAssigned: pupilIds.length,
    done,
    incomplete: pupilIds.length - done,
    pass,
    fail,
    marked,
    percentageSum,

    average:
      marked > 0
        ? percentageSum / marked
        : null,
  };
}

export function calculateAnalysisTotals(
  rows: AnalysisRow[]
): AnalysisRow {
  const totals: AnalysisRow = {
    id: "total",
    code: "TOTAL",
    activityType: "Worksheet",
    learningStandard: "",
    totalAssigned: 0,
    done: 0,
    incomplete: 0,
    pass: 0,
    fail: 0,
    marked: 0,
    percentageSum: 0,
    average: null,
  };

  for (const row of rows) {
    totals.totalAssigned +=
      row.totalAssigned;

    totals.done += row.done;

    totals.incomplete +=
      row.incomplete;

    totals.pass += row.pass;
    totals.fail += row.fail;
    totals.marked += row.marked;

    totals.percentageSum +=
      row.percentageSum;
  }

  totals.average =
    totals.marked > 0
      ? totals.percentageSum /
        totals.marked
      : null;

  return totals;
}

function formatAverage(
  value: number | null
) {
  return value === null
    ? "—"
    : `${value.toFixed(2)}%`;
}

export default function OverallAnalysis({
  year,
  className,
  subjectName,
  pupils,
  activities,
  records,
  schoolProfile,
  teacherProfile,
  reportSettings,
  initialPupilId = "",
  onExportExcel,
  onBack,
}: Props) {
  const [pupilId, setPupilId] =
    useState(initialPupilId);

  const [selectedSubject, setSelectedSubject] =
    useState("");

  const [selectedTypes, setSelectedTypes] =
    useState<ResultActivityType[]>(
      [...activityTypes]
    );

  const [exporting, setExporting] =
    useState(false);

  const [error, setError] =
    useState("");

  const showSchool =
    reportSettings?.schoolName ?? true;

  const showTeacher =
    reportSettings?.teacherName ?? true;

  const classActivities =
    activities.filter(
      (activity) =>
        activity.year === year &&
        activity.className === className
    );

  const subjects = [
    ...new Set(
      classActivities.map(
        (activity) => activity.subjectName
      )
    ),
  ].sort((a, b) => a.localeCompare(b));

  const activeSubject =
    subjectName || selectedSubject;

  const selectedPupil = pupils.find(
    (pupil) => pupil.id === pupilId
  );

  const pupilName = pupilId
    ? selectedPupil?.name || "Unavailable"
    : "All Pupils";

  const filteredActivities =
    classActivities.filter(
      (activity) =>
        (
          !activeSubject ||
          activity.subjectName === activeSubject
        ) &&
        selectedTypes.includes(
          activity.activityType
        ) &&
        (
          !pupilId ||
          activity.pupilIds.includes(pupilId)
        )
    );

  const rows = filteredActivities.map(
    (activity) =>
      calculateAnalysisRow(
        activity,
        records,
        pupilId
      )
  );

  const totals =
    calculateAnalysisTotals(rows);

  const awaitingMarks =
    totals.done - totals.marked;

  const reportReady =
    selectedTypes.length > 0 &&
    (!pupilId || Boolean(selectedPupil));

  function toggleType(
    type: ResultActivityType
  ) {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter(
            (item) => item !== type
          )
        : [...current, type]
    );

    setError("");
  }

  async function exportExcel() {
    if (
      exporting ||
      !reportReady ||
      rows.length === 0
    ) {
      return;
    }

    setExporting(true);
    setError("");

    try {
      await onExportExcel({
        schoolName: showSchool
          ? schoolProfile.schoolName
          : "",

        teacherName: showTeacher
          ? teacherProfile.teacherName
          : "",

        year,
        className,

        subjectName:
          activeSubject || "All Subjects",

        pupilName,
        rows,
        totals,
      });
    } catch {
      setError(
        "Unable to export analysis. Please try again."
      );
    } finally {
      setExporting(false);
    }
  }

  function printAnalysis() {
    if (!reportReady) return;

    window.print();
  }

  return (
    <section className="analysis-page">
      <div className="no-print top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1 className="page-title no-print">
        {subjectName
          ? "ANALYSIS (EVIDENCE)"
          : "OVERALL ANALYSIS (EVIDENCE)"}
      </h1>

      <div className="filter-panel no-print">
        <div className="filter-grid">
          {!subjectName && (
            <div className="field">
              <label htmlFor="analysis-subject">
                Subject
              </label>

              <select
                id="analysis-subject"
                value={selectedSubject}
                onChange={(event) =>
                  setSelectedSubject(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All Subjects
                </option>

                {subjects.map((subject) => (
                  <option
                    key={subject}
                    value={subject}
                  >
                    {subject}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field">
            <label htmlFor="analysis-pupil">
              Select Pupil
            </label>

            <select
              id="analysis-pupil"
              value={pupilId}
              onChange={(event) =>
                setPupilId(
                  event.target.value
                )
              }
            >
              <option value="">
                All Pupils
              </option>

              {pupils.map((pupil) => (
                <option
                  key={pupil.id}
                  value={pupil.id}
                >
                  {pupil.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Activity Type</label>

          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={
                  selectedTypes.length ===
                  activityTypes.length
                }
                onChange={(event) =>
                  setSelectedTypes(
                    event.target.checked
                      ? [...activityTypes]
                      : []
                  )
                }
              />

              All
            </label>

            {activityTypes.map((type) => (
              <label
                key={type}
                className="checkbox-label"
              >
                <input
                  type="checkbox"
                  checked={
                    selectedTypes.includes(type)
                  }
                  onChange={() =>
                    toggleType(type)
                  }
                />

                {type}
              </label>
            ))}
          </div>
        </div>
      </div>

      {reportReady ? (
        <>
          <div
            id="eduvels-analysis-report"
            className="analysis-report"
          >
            <header className="report-header">
              {showSchool &&
                schoolProfile.schoolLogo && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    className="school-logo"
                    src={schoolProfile.schoolLogo}
                    alt="School logo"
                  />
                )}

              {showSchool && (
                <h2 dir="auto">
                  {schoolProfile.schoolName}
                </h2>
              )}

              <h3>
                ANALYSIS OF PUPIL ACHIEVEMENT
              </h3>
            </header>

            <div className="information-grid">
              <div className="information-cell">
                <span>Academic Year</span>
                <strong>{year}</strong>
              </div>

              <div className="information-cell">
                <span>Class</span>

                <strong dir="auto">
                  {className}
                </strong>
              </div>

              <div className="information-cell">
                <span>Subject</span>

                <strong dir="auto">
                  {activeSubject ||
                    "All Subjects"}
                </strong>
              </div>

              <div className="information-cell">
                <span>Pupil</span>

                <strong dir="auto">
                  {pupilName}
                </strong>
              </div>

              {showTeacher && (
                <div className="information-cell">
                  <span>Teacher</span>

                  <strong dir="auto">
                    {teacherProfile.teacherName}
                  </strong>
                </div>
              )}
            </div>

            <div className="table-wrapper">
              <table className="analysis-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Activity Type</th>
                    <th>Learning Standard</th>
                    <th>Total Assigned</th>
                    <th>Done</th>
                    <th>Incomplete</th>
                    <th>Pass</th>
                    <th>Fail</th>
                    <th>Average</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="code-cell">
                        {row.code}
                      </td>

                      <td>
                        {row.activityType}
                      </td>

                      <td
                        className="standard-cell"
                        dir="auto"
                      >
                        {row.learningStandard}
                      </td>

                      <td>
                        {row.totalAssigned}
                      </td>

                      <td className="green-text">
                        {row.done}
                      </td>

                      <td className="orange-text">
                        {row.incomplete}
                      </td>

                      <td className="green-text">
                        {row.pass}
                      </td>

                      <td className="red-text">
                        {row.fail}
                      </td>

                      <td className="average-cell">
                        {formatAverage(
                          row.average
                        )}
                      </td>
                    </tr>
                  ))}

                  {rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="empty"
                      >
                        No activities found.
                      </td>
                    </tr>
                  )}
                </tbody>

                <tfoot>
                  <tr>
                    <th colSpan={3}>
                      TOTAL
                    </th>

                    <th>
                      {totals.totalAssigned}
                    </th>

                    <th>
                      {totals.done}
                    </th>

                    <th>
                      {totals.incomplete}
                    </th>

                    <th>
                      {totals.pass}
                    </th>

                    <th>
                      {totals.fail}
                    </th>

                    <th>
                      {formatAverage(
                        totals.average
                      )}
                    </th>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="summary-grid">
              <div className="summary-card blue">
                <span>Total Assigned</span>

                <strong>
                  {totals.totalAssigned}
                </strong>
              </div>

              <div className="summary-card green">
                <span>Done</span>

                <strong>
                  {totals.done}
                </strong>
              </div>

              <div className="summary-card orange">
                <span>Incomplete</span>

                <strong>
                  {totals.incomplete}
                </strong>
              </div>
            </div>

            {awaitingMarks > 0 && (
              <p className="awaiting-note">
                Awaiting Marks: {awaitingMarks}
              </p>
            )}

            <p className="calculation-note">
              Average is calculated from finalized
              pupil percentages only. Incomplete
              and unmarked activities are excluded.
              Totals count activity assignments,
              not unique pupils.
            </p>
          </div>

          <div className="action-row no-print">
            <button
              type="button"
              className="purple-button"
              disabled={rows.length === 0}
              onClick={printAnalysis}
            >
              Print Analysis
            </button>

            <button
              type="button"
              className="green-button"
              disabled={
                exporting ||
                rows.length === 0
              }
              onClick={exportExcel}
            >
              {exporting
                ? "Exporting..."
                : "Export Excel"}
            </button>
          </div>
        </>
      ) : (
        <div className="empty">
          Select an activity type and a valid pupil.
        </div>
      )}

      {error && (
        <p
          className="error no-print"
          role="alert"
        >
          {error}
        </p>
      )}

      <style jsx>{`
        .analysis-page {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .page-title {
          margin: 0;
          text-align: center;
          color: #30145e;
          font-size: 24px;
          font-weight: 700;
        }

        .filter-panel {
          padding: 18px;
          border: 2px solid #4c1d95;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .filter-grid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        select {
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

        .checkbox-row {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-weight: 500;
          cursor: pointer;
        }

        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: #4c1d95;
        }

        .analysis-report {
          padding: 22px;
          border: 1px solid #94a3b8;
          border-radius: 8px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
          font-family:
            Arial,
            "Noto Sans",
            "Noto Sans Tamil",
            sans-serif;
        }

        .report-header {
          text-align: center;
          border-bottom: 2px solid #173b79;
          padding-bottom: 16px;
        }

        .school-logo {
          width: 70px;
          height: 70px;
          object-fit: contain;
          display: block;
          margin: 0 auto 10px;
        }

        .report-header h2 {
          margin: 0 0 10px;
          font-size: 21px;
          font-weight: 700;
        }

        .report-header h3 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
        }

        .information-grid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(160px, 1fr));
          gap: 14px;
        }

        .information-cell {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .information-cell span {
          font-size: 12px;
          color: #64748b;
        }

        .information-cell strong {
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .analysis-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          font-size: 13px;
        }

        th,
        td {
          border: 1px solid #64748b;
          padding: 12px 9px;
          text-align: center;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        thead th {
          background: #173b79;
          color: #ffffff;
          font-weight: 600;
        }

        tbody td {
          background: #ffffff;
        }

        tbody tr:nth-child(even) td {
          background: #f8fafc;
        }

        .code-cell {
          color: #30145e;
          font-weight: 600;
          white-space: nowrap;
        }

        .standard-cell {
          min-width: 140px;
          text-align: start;
          white-space: pre-wrap;
          line-height: 1.5;
        }

        .average-cell {
          font-weight: 600;
        }

        tfoot th {
          background: #ede9fe;
          color: #30145e;
          font-weight: 700;
        }

        .green-text {
          color: #15803d;
          font-weight: 600;
        }

        .orange-text {
          color: #b45309;
          font-weight: 600;
        }

        .red-text {
          color: #b91c1c;
          font-weight: 600;
        }

        .summary-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .summary-card {
          min-width: 0;
          padding: 16px 8px;
          border-radius: 8px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 9px;
          text-align: center;
        }

        .summary-card span {
          font-size: 13px;
        }

        .summary-card strong {
          font-size: 28px;
          font-weight: 700;
        }

        .blue {
          background: #173b79;
          border: 2px solid #60a5fa;
        }

        .green {
          background: #065f46;
          border: 2px solid #34d399;
        }

        .orange {
          background: #92400e;
          border: 2px solid #fbbf24;
        }

        .awaiting-note {
          margin: 0;
          font-size: 12px;
          color: #b45309;
          font-weight: 600;
        }

        .calculation-note {
          margin: 0;
          font-size: 11px;
          color: #64748b;
        }

        .action-row {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .outline-button,
        .purple-button,
        .green-button {
          padding: 11px 18px;
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .outline-button {
          background: #ffffff;
          color: #4c1d95;
          border: 1px solid #7c3aed;
        }

        .purple-button {
          background: #4c1d95;
          color: #ffffff;
          border: 1px solid #a78bfa;
        }

        .green-button {
          background: #065f46;
          color: #ffffff;
          border: 1px solid #34d399;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .empty,
        .error {
          padding: 20px;
          text-align: center;
          font-size: 13px;
          color: #64748b;
        }

        .error {
          color: #b91c1c;
        }

        @media (max-width: 600px) {
          .analysis-page,
          .analysis-report {
            padding: 12px;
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

        @media print {
          .no-print {
            display: none !important;
          }

          .analysis-page,
          .analysis-report {
            padding: 0;
            margin: 0;
            border: none;
            display: block;
          }

          .report-header,
          .information-grid,
          .table-wrapper,
          .summary-grid {
            margin-bottom: 15px;
          }

          .table-wrapper {
            overflow: visible;
          }

          .analysis-table {
            width: 100%;
            min-width: 0;
            font-size: 10px;
          }

          th,
          td {
            padding: 7px 5px;
          }

          .standard-cell {
            min-width: 0;
          }

          thead {
            display: table-header-group;
          }

          tr,
          .summary-grid {
            break-inside: avoid;
          }

          tfoot {
            display: table-row-group;
          }

          .analysis-report {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }

          body:has(#eduvels-analysis-report) {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          body:has(#eduvels-analysis-report)
            *:not(
              #eduvels-analysis-report,
              #eduvels-analysis-report *,
              :has(#eduvels-analysis-report)
            ) {
            display: none !important;
          }

          body:has(#eduvels-analysis-report)
            *:has(#eduvels-analysis-report) {
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            max-width: none !important;
            position: static !important;
          }
        }
      `}</style>
    </section>
  );
}
