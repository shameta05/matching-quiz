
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
  getGradeResult,
  type MarksSettingsData,
} from "../02-settings/MarksSettings";

import {
  getResultOutcome,
  type ResultActivity,
  type ResultActivityType,
  type PupilResultRecord,
} from "../08-results/ResultsPage";

type Props = {
  year: number;
  className: string;
  subjectName?: string;

  pupils: ClassPupil[];
  activities: ResultActivity[];
  records: PupilResultRecord[];

  schoolProfile: SchoolProfileData;
  teacherProfile: TeacherProfileData;
  marksSettings: MarksSettingsData;

  reportSettings?:
    ClassSettingsData["reportSettings"];

  parentContacts?: Record<string, string>;

  initialPupilId?: string;

  onBack: () => void;
};

const activityTypes: ResultActivityType[] = [
  "Worksheet",
  "Quiz Test",
  "Mini Quiz",
];

type ReportRow = {
  activityType: ResultActivityType;
  assigned: number;
  done: number;
  marked: number;
  incomplete: number;
  marks: number;
  totalMarks: number;
};

function formatNumber(value: number) {
  return Number(value.toFixed(2)).toString();
}

export default function OverallParentReport({
  year,
  className,
  subjectName,
  pupils,
  activities,
  records,
  schoolProfile,
  teacherProfile,
  marksSettings,
  reportSettings,
  parentContacts = {},
  initialPupilId = "",
  onBack,
}: Props) {
  const [pupilId, setPupilId] =
    useState(initialPupilId);

  const [selectedTypes, setSelectedTypes] =
    useState<ResultActivityType[]>(
      [...activityTypes]
    );

  const [remarksByPupil, setRemarksByPupil] =
    useState<Record<string, string>>({});

  const [error, setError] = useState("");

  const pupil = pupils.find(
    (item) => item.id === pupilId
  );

  const remarks =
    remarksByPupil[pupilId] ?? "";

  const isOverall = !subjectName;

  const displayGrade =
    marksSettings.display.grade;

  const displayLevel =
    marksSettings.display.level;

  const displayAchievement =
    marksSettings.display.achievement;

  const showSchool =
    reportSettings?.schoolName ?? true;

  const showTeacher =
    reportSettings?.teacherName ?? true;

  const showRemarks =
    reportSettings?.teacherRemarks ?? true;

  const showParentSignature =
    reportSettings?.parentSignature ?? true;

  const filteredActivities =
    activities.filter(
      (activity) =>
        activity.year === year &&
        activity.className === className &&
        (
          !subjectName ||
          activity.subjectName === subjectName
        ) &&
        selectedTypes.includes(
          activity.activityType
        ) &&
        activity.pupilIds.includes(pupilId)
    );

  function calculateRow(
    activityType: ResultActivityType
  ): ReportRow {
    const items =
      filteredActivities.filter(
        (activity) =>
          activity.activityType === activityType
      );

    let done = 0;
    let marked = 0;
    let marks = 0;
    let totalMarks = 0;

    for (const activity of items) {
      const record = records.find(
        (item) =>
          item.assignmentId === activity.id &&
          item.pupilId === pupilId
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
        marked += 1;
        marks += record.marks ?? 0;
        totalMarks += activity.totalMarks;
      }
    }

    return {
      activityType,
      assigned: items.length,
      done,
      marked,
      incomplete: items.length - done,
      marks,
      totalMarks,
    };
  }

  const rows = activityTypes
    .filter((type) =>
      selectedTypes.includes(type)
    )
    .map(calculateRow);

  const total = rows.reduce(
    (sum, row) => ({
      assigned:
        sum.assigned + row.assigned,

      done:
        sum.done + row.done,

      marked:
        sum.marked + row.marked,

      incomplete:
        sum.incomplete + row.incomplete,

      marks:
        sum.marks + row.marks,

      totalMarks:
        sum.totalMarks + row.totalMarks,
    }),
    {
      assigned: 0,
      done: 0,
      marked: 0,
      incomplete: 0,
      marks: 0,
      totalMarks: 0,
    }
  );

  function percentage(
    marks: number,
    totalMarks: number
  ): number | null {
    if (totalMarks <= 0) {
      return null;
    }

    return (marks / totalMarks) * 100;
  }

  const overallPercentage = percentage(
    total.marks,
    total.totalMarks
  );

  function gradeFor(
    marks: number,
    totalMarks: number
  ) {
    const value = percentage(
      marks,
      totalMarks
    );

    return value === null
      ? null
      : getGradeResult(
          value,
          marksSettings
        );
  }

  const overallGrade = gradeFor(
    total.marks,
    total.totalMarks
  );

  function formatPercentage(
    value: number | null
  ) {
    return value === null
      ? "—"
      : `${value.toFixed(2)}%`;
  }

  function formatMarks(
    marks: number,
    totalMarks: number
  ) {
    return totalMarks > 0
      ? `${formatNumber(marks)} / ${formatNumber(totalMarks)}`
      : "—";
  }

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

  function selectPupil(value: string) {
    setPupilId(value);
    setError("");
  }

  function updateRemarks(value: string) {
    setRemarksByPupil((current) => ({
      ...current,
      [pupilId]: value,
    }));
  }

  const reportReady =
    Boolean(pupil) &&
    selectedTypes.length > 0;

  function printReport() {
    if (!reportReady) {
      return;
    }

    window.print();
  }

  function shareWhatsApp() {
    if (!pupil || !reportReady) {
      return;
    }

    setError("");

    const rawNumber =
      parentContacts[pupil.id] ?? "";

    const phone =
      rawNumber.replace(/\D/g, "");

    if (
      !/^[1-9]\d{7,14}$/.test(phone)
    ) {
      setError(
        "A valid parent contact number with country code is required."
      );

      return;
    }

    const lines = [
      ...(showSchool
        ? [schoolProfile.schoolName]
        : []),

      "PUPIL PERFORMANCE REPORT",
      "",
      `Pupil: ${pupil.name}`,
      `Class: ${className}`,
      `Academic Year: ${year}`,
      `Subject: ${subjectName || "All Subjects"}`,
      "",

      ...rows.map((row) => {
        const result = gradeFor(
          row.marks,
          row.totalMarks
        );

        return [
          row.activityType,

          formatMarks(
            row.marks,
            row.totalMarks
          ),

          formatPercentage(
            percentage(
              row.marks,
              row.totalMarks
            )
          ),

          ...(displayGrade && result
            ? [`Grade: ${result.grade}`]
            : []),

          ...(displayLevel && result
            ? [`Level: ${result.level}`]
            : []),

          ...(displayAchievement && result
            ? [result.achievement]
            : []),
        ].join(" | ");
      }),

      "",

      `Total Marks: ${formatMarks(
        total.marks,
        total.totalMarks
      )}`,

      `Percentage: ${formatPercentage(
        overallPercentage
      )}`,

      ...(displayGrade && overallGrade
        ? [`Grade: ${overallGrade.grade}`]
        : []),

      ...(displayLevel && overallGrade
        ? [`Level: ${overallGrade.level}`]
        : []),

      ...(displayAchievement && overallGrade
        ? [
            `Achievement: ${overallGrade.achievement}`,
          ]
        : []),

      `Assigned: ${total.assigned}`,
      `Completed: ${total.done}`,
      `Incomplete: ${total.incomplete}`,
      `Awaiting Marks: ${total.done - total.marked}`,

      ...(showRemarks && remarks.trim()
        ? [
            "",
            "Teacher's Remarks:",
            remarks,
          ]
        : []),

      ...(showTeacher
        ? [
            "",
            teacherProfile.teacherName,
          ]
        : []),
    ];

    const message =
      encodeURIComponent(lines.join("\n"));

    window.open(
      `https://wa.me/${phone}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="parent-report-page">
      <div className="no-print top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1 className="no-print page-title">
        {isOverall
          ? "OVERALL PARENT REPORT"
          : "PARENT REPORT"}
      </h1>

      <div className="settings-panel no-print">
        <div className="field">
          <label htmlFor="report-pupil">
            Select Pupil
          </label>

          <select
            id="report-pupil"
            value={pupilId}
            onChange={(event) =>
              selectPupil(
                event.target.value
              )
            }
          >
            <option value="">
              Select Pupil
            </option>

            {pupils.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name}
              </option>
            ))}
          </select>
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

        {pupil && showRemarks && (
          <div className="field">
            <label htmlFor="parent-remarks">
              Teacher&apos;s Remarks
            </label>

            <textarea
              id="parent-remarks"
              rows={3}
              dir="auto"
              value={remarks}
              onChange={(event) =>
                updateRemarks(
                  event.target.value
                )
              }
            />
          </div>
        )}
      </div>

      {reportReady && pupil && (
        <>
          <div
            id="eduvels-parent-report"
            className="a4-report"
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
                <>
                  <h2 dir="auto">
                    {schoolProfile.schoolName}
                  </h2>

                  {schoolProfile.schoolCode && (
                    <p>
                      {schoolProfile.schoolCode}
                    </p>
                  )}

                  {schoolProfile.schoolAddress && (
                    <p dir="auto">
                      {schoolProfile.schoolAddress}
                    </p>
                  )}
                </>
              )}

              <h3>
                PUPIL PERFORMANCE REPORT
              </h3>
            </header>

            <table className="information-table">
              <tbody>
                <tr>
                  <th>Pupil Name</th>
                  <td dir="auto">
                    {pupil.name}
                  </td>
                </tr>

                <tr>
                  <th>Pupil Code</th>
                  <td>{pupil.pupilCode}</td>
                </tr>

                <tr>
                  <th>Academic Year</th>
                  <td>{year}</td>
                </tr>

                <tr>
                  <th>Class</th>
                  <td dir="auto">
                    {className}
                  </td>
                </tr>

                <tr>
                  <th>Subject</th>
                  <td dir="auto">
                    {subjectName ||
                      "All Subjects"}
                  </td>
                </tr>

                {showTeacher && (
                  <tr>
                    <th>Teacher</th>
                    <td dir="auto">
                      {teacherProfile.teacherName}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="report-section">
              <div className="section-heading">
                PERFORMANCE SUMMARY
              </div>

              <table className="marks-table">
                <thead>
                  <tr>
                    <th>Activity Type</th>
                    <th>Marks</th>
                    <th>Percentage</th>

                    {displayGrade && (
                      <th>Grade</th>
                    )}

                    {displayLevel && (
                      <th>Level</th>
                    )}

                    {displayAchievement && (
                      <th>Achievement</th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => {
                    const result = gradeFor(
                      row.marks,
                      row.totalMarks
                    );

                    return (
                      <tr key={row.activityType}>
                        <td>
                          {row.activityType}
                        </td>

                        <td>
                          {formatMarks(
                            row.marks,
                            row.totalMarks
                          )}
                        </td>

                        <td>
                          {formatPercentage(
                            percentage(
                              row.marks,
                              row.totalMarks
                            )
                          )}
                        </td>

                        {displayGrade && (
                          <td dir="auto">
                            {result?.grade || "—"}
                          </td>
                        )}

                        {displayLevel && (
                          <td dir="auto">
                            {result?.level || "—"}
                          </td>
                        )}

                        {displayAchievement && (
                          <td dir="auto">
                            {result?.achievement ||
                              "—"}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>

                <tfoot>
                  <tr>
                    <th>TOTAL</th>

                    <th>
                      {formatMarks(
                        total.marks,
                        total.totalMarks
                      )}
                    </th>

                    <th>
                      {formatPercentage(
                        overallPercentage
                      )}
                    </th>

                    {displayGrade && (
                      <th dir="auto">
                        {overallGrade?.grade || "—"}
                      </th>
                    )}

                    {displayLevel && (
                      <th dir="auto">
                        {overallGrade?.level || "—"}
                      </th>
                    )}

                    {displayAchievement && (
                      <th dir="auto">
                        {overallGrade?.achievement ||
                          "—"}
                      </th>
                    )}
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="summary-grid">
              <div className="summary-box">
                <span>Total Marks</span>

                <strong>
                  {formatMarks(
                    total.marks,
                    total.totalMarks
                  )}
                </strong>
              </div>

              <div className="summary-box">
                <span>Percentage</span>

                <strong>
                  {formatPercentage(
                    overallPercentage
                  )}
                </strong>
              </div>

              {displayLevel && (
                <div className="summary-box">
                  <span>Level</span>

                  <strong dir="auto">
                    {overallGrade?.level || "—"}
                  </strong>
                </div>
              )}
            </div>

            <div className="report-section">
              <div className="section-heading">
                ACTIVITY COMPLETION
              </div>

              <table className="marks-table">
                <thead>
                  <tr>
                    <th>Activity Type</th>
                    <th>Assigned</th>
                    <th>Done</th>
                    <th>Incomplete</th>
                    <th>Awaiting Marks</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.activityType}>
                      <td>{row.activityType}</td>
                      <td>{row.assigned}</td>
                      <td className="green-text">
                        {row.done}
                      </td>
                      <td className="orange-text">
                        {row.incomplete}
                      </td>
                      <td>
                        {row.done - row.marked}
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <th>TOTAL</th>
                    <th>{total.assigned}</th>
                    <th>{total.done}</th>
                    <th>{total.incomplete}</th>
                    <th>
                      {total.done - total.marked}
                    </th>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="calculation-note">
              Percentage is based on finalized
              marks only.
            </p>

            {showRemarks && (
              <div className="remarks-box">
                <strong>
                  Teacher&apos;s Remarks
                </strong>

                <p dir="auto">
                  {remarks || "—"}
                </p>
              </div>
            )}

            <div className="signature-grid">
              <div className="signature">
                <div className="signature-line"/>

                <span>
                  Teacher&apos;s Signature
                </span>

                {showTeacher && (
                  <strong dir="auto">
                    {teacherProfile.teacherName}
                  </strong>
                )}
              </div>

              {showParentSignature && (
                <div className="signature">
                  <div className="signature-line"/>

                  <span>
                    Parent&apos;s Signature
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="action-row no-print">
            <button
              type="button"
              className="purple-button"
              onClick={printReport}
            >
              Print / Save PDF
            </button>

            <button
              type="button"
              className="green-button"
              onClick={shareWhatsApp}
            >
              WhatsApp Parent
            </button>
          </div>
        </>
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
        .parent-report-page {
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

        .settings-panel {
          border: 2px solid #4c1d95;
          border-radius: 10px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 18px;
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

        select,
        textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          padding: 12px;
          background: #ffffff;
          color: #111827;
          font: inherit;
          font-size: 14px;
        }

        textarea {
          resize: vertical;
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

        .a4-report {
          width: 210mm;
          max-width: 100%;
          min-height: 297mm;
          box-sizing: border-box;
          padding: 14mm;
          margin: 0 auto;
          border: 1px solid #94a3b8;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 16px;
          font-family:
            Arial,
            "Noto Sans",
            "Noto Sans Tamil",
            sans-serif;
        }

        .report-header {
          text-align: center;
          border-bottom: 2px solid #111827;
          padding-bottom: 14px;
        }

        .school-logo {
          width: 75px;
          height: 75px;
          object-fit: contain;
          margin: 0 auto 10px;
          display: block;
        }

        .report-header h2 {
          margin: 0 0 7px;
          font-size: 19px;
          font-weight: 700;
        }

        .report-header p {
          margin: 4px 0;
          font-size: 11px;
          white-space: pre-wrap;
        }

        .report-header h3 {
          margin: 14px 0 0;
          font-size: 16px;
          font-weight: 700;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: auto;
          font-size: 12px;
        }

        th,
        td {
          border: 1px solid #64748b;
          padding: 9px 7px;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        .information-table th {
          width: 32%;
          text-align: start;
          background: #f1f5f9;
          font-weight: 600;
        }

        .information-table td {
          text-align: start;
        }

        .report-section {
          border: 1px solid #173b79;
        }

        .section-heading {
          background: #173b79;
          color: #ffffff;
          padding: 10px;
          text-align: center;
          font-size: 12px;
          font-weight: 700;
        }

        .marks-table th {
          background: #e2e8f0;
          font-weight: 600;
        }

        .marks-table th,
        .marks-table td {
          text-align: center;
        }

        .marks-table td:first-child {
          text-align: start;
        }

        tfoot th {
          background: #ede9fe !important;
        }

        .summary-grid {
          display: flex;
          gap: 10px;
        }

        .summary-box {
          flex: 1;
          min-width: 0;
          border: 1px solid #94a3b8;
          padding: 12px 6px;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .summary-box span {
          font-size: 11px;
          color: #475569;
        }

        .summary-box strong {
          font-size: 20px;
          color: #30145e;
          overflow-wrap: anywhere;
        }

        .green-text {
          color: #15803d;
          font-weight: 600;
        }

        .orange-text {
          color: #b45309;
          font-weight: 600;
        }

        .calculation-note {
          margin: 0;
          font-size: 10px;
          color: #475569;
        }

        .remarks-box {
          min-height: 90px;
          border: 1px solid #64748b;
          padding: 12px;
          font-size: 12px;
        }

        .remarks-box p {
          margin: 10px 0 0;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .signature-grid {
          display: flex;
          justify-content: space-between;
          gap: 40px;
          margin-top: 30px;
          padding-top: 20px;
        }

        .signature {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
          font-size: 11px;
        }

        .signature-line {
          width: 100%;
          border-top: 1px solid #111827;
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

        .error {
          color: #b91c1c;
          font-size: 13px;
          text-align: center;
        }

        @media (max-width: 600px) {
          .parent-report-page {
            padding: 12px;
          }

          .a4-report {
            min-height: auto;
            padding: 12px;
          }

          th,
          td {
            padding: 7px 4px;
            font-size: 10px;
          }

          .summary-box strong {
            font-size: 15px;
          }
        }

        @media print {
          .no-print {
            display: none !important;
          }

          .parent-report-page {
            padding: 0;
            margin: 0;
            display: block;
          }

          .a4-report {
            width: 100%;
            max-width: none;
            min-height: auto;
            margin: 0;
            padding: 0;
            border: none;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          tr,
          .summary-grid,
          .remarks-box,
          .signature-grid {
            break-inside: avoid;
          }

          thead {
            display: table-header-group;
          }
        }
      `}</style>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }

          body:has(#eduvels-parent-report) {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          body:has(#eduvels-parent-report)
            *:not(
              #eduvels-parent-report,
              #eduvels-parent-report *,
              :has(#eduvels-parent-report)
            ) {
            display: none !important;
          }

          body:has(#eduvels-parent-report)
            *:has(#eduvels-parent-report) {
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            position: static !important;
            max-width: none !important;
          }
        }
      `}</style>
    </section>
  );
}
