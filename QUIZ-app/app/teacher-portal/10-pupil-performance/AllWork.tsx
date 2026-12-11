
"use client";

import { useState } from "react";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

import {
  getResultOutcome,
  type ResultActivity,
  type ResultActivityType,
  type PupilResultRecord,
} from "../08-results/ResultsPage";

export type PupilWorkStatus =
  | "Pending"
  | "Received"
  | "Doing"
  | "Finished";

export type PupilWorkRecord =
  PupilResultRecord & {
    status?: PupilWorkStatus;
    submittedAt?: string | null;
    reminderCount?: number;
  };

export type PupilWorkItem = {
  activity: ResultActivity;
  pupil: ClassPupil;
  record: PupilWorkRecord | null;
  status: PupilWorkStatus;
  completed: boolean;
  marks: number | null;
  submittedAt: string | null;
  reminderCount: number;
  outcome: string;
};

export type PupilWorkScope =
  | "all"
  | "incomplete"
  | "completed";

export type PupilWorkProps = {
  year: number;
  className: string;
  pupil: ClassPupil;

  activities: ResultActivity[];
  records: PupilWorkRecord[];

  onView: (
    item: PupilWorkItem
  ) => void;

  onBack: () => void;
};

type Props = PupilWorkProps & {
  scope?: PupilWorkScope;
};

const activityTypes:
  ResultActivityType[] = [
    "Worksheet",
    "Quiz Test",
    "Mini Quiz",
  ];

const statusColors: Record<
  PupilWorkStatus,
  string
> = {
  Pending: "#92400E",
  Received: "#173B79",
  Doing: "#4C1D95",
  Finished: "#065F46",
};

const pageTitles: Record<
  PupilWorkScope,
  string
> = {
  all: "ALL WORK",
  incomplete: "INCOMPLETE WORK",
  completed: "COMPLETED WORK",
};

export function formatWorkDate(
  value: string | null
) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-MY",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kuala_Lumpur",
    }
  ).format(date);
}

export function getPupilWorkItems(
  year: number,
  className: string,
  pupil: ClassPupil,
  activities: ResultActivity[],
  records: PupilWorkRecord[]
): PupilWorkItem[] {
  return activities
    .filter(
      (activity) =>
        activity.year === year &&
        activity.className === className &&
        activity.pupilIds.includes(pupil.id)
    )
    .map((activity) => {
      const record =
        records.find(
          (item) =>
            item.assignmentId === activity.id &&
            item.pupilId === pupil.id
        ) ?? null;

      const completed =
        record?.completed === true;

      const status: PupilWorkStatus =
        completed
          ? "Finished"
          : record?.status === "Received"
            ? "Received"
            : record?.status === "Doing"
              ? "Doing"
              : "Pending";

      const outcome = record
        ? getResultOutcome(
            activity,
            record
          )
        : "Incomplete";

      const validMarks =
        completed &&
        record !== null &&
        record.marks !== null &&
        Number.isFinite(record.marks) &&
        Number.isFinite(activity.totalMarks) &&
        activity.totalMarks > 0 &&
        record.marks >= 0 &&
        record.marks <= activity.totalMarks &&
        (
          outcome === "Pass" ||
          outcome === "Fail"
        );

      return {
        activity,
        pupil,
        record,
        status,
        completed,

        marks: validMarks
          ? record!.marks
          : null,

        submittedAt:
          record?.submittedAt ?? null,

        reminderCount:
          record?.reminderCount ?? 0,

        outcome,
      };
    });
}

export default function AllWork({
  year,
  className,
  pupil,
  activities,
  records,
  onView,
  onBack,
  scope = "all",
}: Props) {
  const [subject, setSubject] =
    useState("");

  const [activityType, setActivityType] =
    useState("");

  const [search, setSearch] =
    useState("");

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

  const searchValue =
    search.trim().toLowerCase();

  const filteredItems =
    workItems.filter((item) => {
      const activity = item.activity;

      return (
        (
          !subject ||
          activity.subjectName === subject
        ) &&
        (
          !activityType ||
          activity.activityType === activityType
        ) &&
        (
          !searchValue ||
          activity.code
            .toLowerCase()
            .includes(searchValue) ||
          activity.title
            .toLowerCase()
            .includes(searchValue)
        )
      );
    });

  const assigned =
    filteredItems.length;

  const completed =
    filteredItems.filter(
      (item) => item.completed
    ).length;

  const incomplete =
    assigned - completed;

  const rows = filteredItems.filter(
    (item) =>
      scope === "all" ||
      (
        scope === "completed" &&
        item.completed
      ) ||
      (
        scope === "incomplete" &&
        !item.completed
      )
  );

  return (
    <section className="pupil-work-page">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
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
          <circle
            cx="12"
            cy="12"
            r="10"
          />

          <circle
            cx="12"
            cy="9"
            r="3"
          />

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

      <h1>{pageTitles[scope]}</h1>

      <div className="summary-grid">
        <div className="summary-card blue">
          <span>Assigned</span>
          <strong>{assigned}</strong>
        </div>

        <div className="summary-card green">
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>

        <div className="summary-card orange">
          <span>Incomplete</span>
          <strong>{incomplete}</strong>
        </div>
      </div>

      <div className="filter-panel">
        <div className="filter-grid">
          <div className="field">
            <label htmlFor="work-subject">
              Subject
            </label>

            <select
              id="work-subject"
              value={subject}
              onChange={(event) =>
                setSubject(
                  event.target.value
                )
              }
            >
              <option value="">
                All Subjects
              </option>

              {subjects.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="work-type">
              Activity Type
            </label>

            <select
              id="work-type"
              value={activityType}
              onChange={(event) =>
                setActivityType(
                  event.target.value
                )
              }
            >
              <option value="">
                All
              </option>

              {activityTypes.map((type) => (
                <option
                  key={type}
                  value={type}
                >
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <input
          type="search"
          aria-label="Search activity"
          placeholder="Search activity code or title"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Code</th>
              <th>Subject</th>
              <th>Activity Type</th>
              <th>Learning Standard</th>
              <th>Status</th>
              <th>Marks</th>
              <th>Submitted Date &amp; Time</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((item, index) => (
              <tr key={item.activity.id}>
                <td>{index + 1}</td>

                <td className="code-cell">
                  {item.activity.code}
                </td>

                <td dir="auto">
                  {item.activity.subjectName}
                </td>

                <td>
                  {item.activity.activityType}
                </td>

                <td
                  className="standard-cell"
                  dir="auto"
                >
                  {item.activity.learningStandard}
                </td>

                <td>
                  <span
                    className="status-label"
                    style={{
                      background:
                        statusColors[item.status],
                    }}
                  >
                    {item.status}
                  </span>
                </td>

                <td>
                  {item.marks !== null ? (
                    <span
                      className={
                        item.outcome === "Pass"
                          ? "pass"
                          : "fail"
                      }
                    >
                      {item.marks}
                      {" / "}
                      {item.activity.totalMarks}
                    </span>
                  ) : item.completed ? (
                    <span className="awaiting">
                      Awaiting Marks
                    </span>
                  ) : (
                    "—"
                  )}
                </td>

                <td className="date-cell">
                  {formatWorkDate(
                    item.submittedAt
                  )}
                </td>

                <td>
                  <button
                    type="button"
                    className="view-button"
                    onClick={() =>
                      onView(item)
                    }
                  >
                    View
                  </button>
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
        </table>
      </div>

      <div className="table-footer">
        Total Activities: {rows.length}
      </div>

      <style jsx>{`
        .pupil-work-page {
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
        p {
          margin: 0;
        }

        h1 {
          text-align: center;
          color: #30145e;
          font-size: 24px;
          font-weight: 700;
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

        .filter-panel {
          padding: 16px;
          border: 1px solid #94a3b8;
          border-radius: 9px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .filter-grid {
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

        label {
          font-size: 14px;
          font-weight: 600;
        }

        select,
        input {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 11px;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          font: inherit;
          font-size: 14px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 1000px;
          border-collapse: collapse;
          font-size: 13px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px 9px;
          text-align: center;
          vertical-align: middle;
        }

        th {
          background: #173b79;
          color: #ffffff;
          font-weight: 600;
        }

        td {
          background: #ffffff;
          overflow-wrap: anywhere;
        }

        tbody tr:nth-child(even) td {
          background: #f8fafc;
        }

        .code-cell {
          color: #30145e;
          font-weight: 700;
          white-space: nowrap;
        }

        .standard-cell {
          min-width: 140px;
          text-align: start;
          white-space: pre-wrap;
          line-height: 1.5;
        }

        .status-label {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 5px;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .pass {
          color: #15803d;
          font-weight: 700;
          white-space: nowrap;
        }

        .fail {
          color: #b91c1c;
          font-weight: 700;
          white-space: nowrap;
        }

        .awaiting {
          color: #b45309;
          font-size: 12px;
          font-weight: 600;
        }

        .date-cell {
          min-width: 120px;
          font-size: 12px;
        }

        .outline-button,
        .view-button {
          padding: 8px 14px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .view-button:hover {
          background: #ede9fe;
        }

        .table-footer {
          color: #475569;
          font-size: 13px;
          font-weight: 600;
          text-align: end;
        }

        .empty {
          padding: 25px;
          color: #64748b;
          text-align: center;
        }

        button:focus-visible,
        input:focus-visible,
        select:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .pupil-work-page {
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

          .filter-grid {
            gap: 9px;
          }
        }
      `}</style>
    </section>
  );
}
