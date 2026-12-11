
"use client";

import { useState } from "react";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

export type ResultActivityType =
  | "Worksheet"
  | "Quiz Test"
  | "Mini Quiz";

export type ResultActivity = {
  id: string;
  code: string;
  title: string;
  activityType: ResultActivityType;
  year: number;
  className: string;
  subjectName: string;
  learningStandard: string;
  totalMarks: number;
  passingMarks: number;
  pupilIds: string[];
  assignedAt: string;
};

export type PupilResultRecord = {
  assignmentId: string;
  pupilId: string;
  completed: boolean;
  marks: number | null;
  submittedAt: string | null;
};

export type ResultOutcome =
  | "Pass"
  | "Fail"
  | "Incomplete"
  | "Awaiting Marks";

export type ResultSelection = {
  activity: ResultActivity;
  pupil: ClassPupil;
  record: PupilResultRecord;
};

type Props = {
  year: number;
  className: string;
  subjectName: string;
  pupils: ClassPupil[];
  activities: ResultActivity[];
  records: PupilResultRecord[];

  onViewAnsweredActivity: (
    selection: ResultSelection
  ) => void;

  onRemedialImprovement: (
    selection: ResultSelection,
    mode: "Remedial" | "Improvement"
  ) => void;

  onBack: () => void;
};

type View =
  | "home"
  | "overall"
  | "pupil";

type ActivityFilter =
  | "All"
  | ResultActivityType;

const activityFilters: ActivityFilter[] = [
  "All",
  "Worksheet",
  "Quiz Test",
  "Mini Quiz",
];

export function getResultOutcome(
  activity: ResultActivity,
  record: PupilResultRecord
): ResultOutcome {
  if (!record.completed) {
    return "Incomplete";
  }

  if (
    record.marks === null ||
    !Number.isFinite(record.marks) ||
    record.marks < 0 ||
    record.marks > activity.totalMarks ||
    !Number.isFinite(activity.totalMarks) ||
    activity.totalMarks <= 0 ||
    !Number.isFinite(activity.passingMarks) ||
    activity.passingMarks < 0 ||
    activity.passingMarks > activity.totalMarks
  ) {
    return "Awaiting Marks";
  }

  return record.marks >= activity.passingMarks
    ? "Pass"
    : "Fail";
}

export default function ResultsPage({
  year,
  className,
  subjectName,
  pupils,
  activities,
  records,
  onViewAnsweredActivity,
  onRemedialImprovement,
  onBack,
}: Props) {
  const [view, setView] =
    useState<View>("home");

  const [filter, setFilter] =
    useState<ActivityFilter>("All");

  const [pupilId, setPupilId] =
    useState("");

  const [activityId, setActivityId] =
    useState<string | null>(null);

  const [selection, setSelection] =
    useState<ResultSelection | null>(null);

  const classActivities =
    activities.filter(
      (activity) =>
        activity.year === year &&
        activity.className === className &&
        activity.subjectName === subjectName
    );

  const filteredActivities =
    classActivities.filter(
      (activity) =>
        filter === "All" ||
        activity.activityType === filter
    );

  const selectedActivity =
    classActivities.find(
      (activity) =>
        activity.id === activityId
    );

  const selectedPupil =
    pupils.find(
      (pupil) => pupil.id === pupilId
    );

  function getRecord(
    assignmentId: string,
    targetPupilId: string
  ): PupilResultRecord {
    return (
      records.find(
        (record) =>
          record.assignmentId === assignmentId &&
          record.pupilId === targetPupilId
      ) ?? {
        assignmentId,
        pupilId: targetPupilId,
        completed: false,
        marks: null,
        submittedAt: null,
      }
    );
  }

  function getActivitySummary(
    activity: ResultActivity
  ) {
    const assignedIds = [
      ...new Set(activity.pupilIds),
    ];

    const activityRecords =
      assignedIds.map((id) =>
        getRecord(activity.id, id)
      );

    const outcomes =
      activityRecords.map((record) =>
        getResultOutcome(activity, record)
      );

    return {
      assigned: assignedIds.length,

      done: activityRecords.filter(
        (record) => record.completed
      ).length,

      incomplete: outcomes.filter(
        (outcome) =>
          outcome === "Incomplete"
      ).length,

      pass: outcomes.filter(
        (outcome) => outcome === "Pass"
      ).length,

      fail: outcomes.filter(
        (outcome) => outcome === "Fail"
      ).length,

      awaiting: outcomes.filter(
        (outcome) =>
          outcome === "Awaiting Marks"
      ).length,
    };
  }

  function getPercentage(
    activity: ResultActivity,
    record: PupilResultRecord
  ) {
    const outcome =
      getResultOutcome(activity, record);

    if (
      outcome !== "Pass" &&
      outcome !== "Fail"
    ) {
      return "—";
    }

    return (
      (
        (record.marks! /
          activity.totalMarks) *
        100
      ).toFixed(2) + "%"
    );
  }

  function getMarks(
    activity: ResultActivity,
    record: PupilResultRecord
  ) {
    const outcome =
      getResultOutcome(activity, record);

    if (
      outcome !== "Pass" &&
      outcome !== "Fail"
    ) {
      return "—";
    }

    return (
      `${record.marks} / ${activity.totalMarks}`
    );
  }

  function outcomeClass(
    outcome: ResultOutcome
  ) {
    switch (outcome) {
      case "Pass":
        return "pass";

      case "Fail":
        return "fail";

      default:
        return "incomplete";
    }
  }

  function openResult(
    activity: ResultActivity,
    pupil: ClassPupil
  ) {
    if (
      !activity.pupilIds.includes(pupil.id)
    ) {
      return;
    }

    const record =
      getRecord(activity.id, pupil.id);

    if (!record.completed) {
      return;
    }

    setSelection({
      activity,
      pupil,
      record,
    });
  }

  function openView(next: View) {
    setView(next);
    setFilter("All");
    setActivityId(null);
    setSelection(null);
  }

  function goBack() {
    if (selection) {
      setSelection(null);
      return;
    }

    if (activityId) {
      setActivityId(null);
      return;
    }

    if (view !== "home") {
      openView("home");
      return;
    }

    onBack();
  }

  const currentSelection =
    selection
      ? {
          ...selection,
          record: getRecord(
            selection.activity.id,
            selection.pupil.id
          ),
        }
      : null;

  return (
    <section className="results-page">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          onClick={goBack}
        >
          ← Back
        </button>
      </div>

      <h1>
        {view === "home"
          ? "RESULTS"
          : view === "overall"
            ? "OVERALL RESULTS"
            : "SPECIFIC PUPIL"}
      </h1>

      {view === "home" && (
        <div className="folder-grid">
          <button
            type="button"
            className="folder-card purple"
            onClick={() =>
              openView("overall")
            }
          >
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <rect
                x="6"
                y="12"
                width="3"
                height="6"
                rx="1"
              />
              <rect
                x="11"
                y="8"
                width="3"
                height="10"
                rx="1"
              />
              <rect
                x="16"
                y="4"
                width="3"
                height="14"
                rx="1"
              />
            </svg>

            Overall Results
          </button>

          <button
            type="button"
            className="folder-card blue"
            onClick={() =>
              openView("pupil")
            }
          >
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="8"
                r="4"
              />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>

            Specific Pupil
          </button>
        </div>
      )}

      {view !== "home" &&
        !selectedActivity &&
        !currentSelection && (
          <>
            {view === "pupil" && (
              <div className="pupil-select">
                <label htmlFor="result-pupil">
                  Select Pupil
                </label>

                <select
                  id="result-pupil"
                  value={pupilId}
                  onChange={(event) =>
                    setPupilId(
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select Pupil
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
            )}

            <div className="filter-row">
              {activityFilters.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    filter === item
                      ? "purple-button"
                      : "outline-button"
                  }
                  onClick={() =>
                    setFilter(item)
                  }
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        )}

      {view === "overall" &&
        !selectedActivity &&
        !currentSelection && (
          <div className="table-panel">
            <div className="table-heading">
              Activity Results
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Code</th>
                    <th>Activity Type</th>
                    <th>Learning Standard</th>
                    <th>Assigned</th>
                    <th>Done</th>
                    <th>Pass</th>
                    <th>Fail</th>
                    <th>Incomplete</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredActivities.map(
                    (activity, index) => {
                      const summary =
                        getActivitySummary(
                          activity
                        );

                      return (
                        <tr key={activity.id}>
                          <td>{index + 1}</td>

                          <td>
                            <button
                              type="button"
                              className="code-button"
                              onClick={() =>
                                setActivityId(
                                  activity.id
                                )
                              }
                            >
                              {activity.code}
                            </button>
                          </td>

                          <td>
                            {activity.activityType}
                          </td>

                          <td
                            className="learning-standard"
                            dir="auto"
                          >
                            {activity.learningStandard ||
                              "—"}
                          </td>

                          <td>
                            {summary.assigned}
                          </td>

                          <td>
                            {summary.done}
                          </td>

                          <td className="pass">
                            {summary.pass}
                          </td>

                          <td className="fail">
                            {summary.fail}
                          </td>

                          <td className="incomplete">
                            {summary.incomplete}
                          </td>

                          <td>
                            <button
                              type="button"
                              className="outline-button"
                              onClick={() =>
                                setActivityId(
                                  activity.id
                                )
                              }
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    }
                  )}

                  {!filteredActivities.length && (
                    <tr>
                      <td
                        colSpan={10}
                        className="empty"
                      >
                        No results
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {view === "overall" &&
        selectedActivity &&
        !currentSelection && (
          <>
            <div className="activity-title">
              <h2>
                {selectedActivity.code}
              </h2>

              <p dir="auto">
                {selectedActivity.title}
              </p>

              <span>
                {selectedActivity.activityType}
              </span>
            </div>

            <div className="activity-info">
              <div>
                <span>Learning Standard</span>

                <strong dir="auto">
                  {selectedActivity.learningStandard ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Total Marks</span>

                <strong>
                  {selectedActivity.totalMarks}
                </strong>
              </div>

              <div>
                <span>Passing Marks</span>

                <strong>
                  {selectedActivity.passingMarks}
                </strong>
              </div>
            </div>

            <div className="summary-grid">
              {[
                {
                  label: "Pass",
                  value:
                    getActivitySummary(
                      selectedActivity
                    ).pass,
                  color: "pass",
                },
                {
                  label: "Fail",
                  value:
                    getActivitySummary(
                      selectedActivity
                    ).fail,
                  color: "fail",
                },
                {
                  label: "Incomplete",
                  value:
                    getActivitySummary(
                      selectedActivity
                    ).incomplete,
                  color: "incomplete",
                },
              ].map((item) => (
                <div
                  className="summary-card"
                  key={item.label}
                >
                  <span>{item.label}</span>

                  <strong
                    className={item.color}
                  >
                    {item.value}
                  </strong>
                </div>
              ))}
            </div>

            {getActivitySummary(
              selectedActivity
            ).awaiting > 0 && (
              <p className="awaiting-note">
                Awaiting Marks:{" "}
                {
                  getActivitySummary(
                    selectedActivity
                  ).awaiting
                }
              </p>
            )}

            <div className="table-panel">
              <div className="table-heading">
                Pupil Results
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Pupil Name</th>
                      <th>Marks</th>
                      <th>Percentage</th>
                      <th>Result</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {[
                      ...new Set(
                        selectedActivity.pupilIds
                      ),
                    ].map((id, index) => {
                      const pupil =
                        pupils.find(
                          (item) =>
                            item.id === id
                        );

                      const record =
                        getRecord(
                          selectedActivity.id,
                          id
                        );

                      const outcome =
                        getResultOutcome(
                          selectedActivity,
                          record
                        );

                      return (
                        <tr key={id}>
                          <td>{index + 1}</td>

                          <td
                            className="name-cell"
                            dir="auto"
                          >
                            {pupil?.name ?? id}
                          </td>

                          <td
                            className={
                              outcomeClass(outcome)
                            }
                          >
                            {getMarks(
                              selectedActivity,
                              record
                            )}
                          </td>

                          <td>
                            {getPercentage(
                              selectedActivity,
                              record
                            )}
                          </td>

                          <td
                            className={
                              outcomeClass(outcome)
                            }
                          >
                            {outcome}
                          </td>

                          <td>
                            <button
                              type="button"
                              className="outline-button"
                              disabled={
                                !record.completed ||
                                !pupil
                              }
                              onClick={() => {
                                if (pupil) {
                                  openResult(
                                    selectedActivity,
                                    pupil
                                  );
                                }
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

      {view === "pupil" &&
        selectedPupil &&
        !currentSelection && (
          <div className="table-panel">
            <div
              className="table-heading"
              dir="auto"
            >
              {selectedPupil.name} — Results
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Code</th>
                    <th>Activity Type</th>
                    <th>Learning Standard</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Result</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredActivities
                    .filter((activity) =>
                      activity.pupilIds.includes(
                        selectedPupil.id
                      )
                    )
                    .map((activity, index) => {
                      const record =
                        getRecord(
                          activity.id,
                          selectedPupil.id
                        );

                      const outcome =
                        getResultOutcome(
                          activity,
                          record
                        );

                      return (
                        <tr key={activity.id}>
                          <td>{index + 1}</td>

                          <td>
                            {activity.code}
                          </td>

                          <td>
                            {activity.activityType}
                          </td>

                          <td
                            className="learning-standard"
                            dir="auto"
                          >
                            {activity.learningStandard ||
                              "—"}
                          </td>

                          <td
                            className={
                              outcomeClass(outcome)
                            }
                          >
                            {getMarks(
                              activity,
                              record
                            )}
                          </td>

                          <td>
                            {getPercentage(
                              activity,
                              record
                            )}
                          </td>

                          <td
                            className={
                              outcomeClass(outcome)
                            }
                          >
                            {outcome}
                          </td>

                          <td>
                            <button
                              type="button"
                              className="outline-button"
                              disabled={
                                !record.completed
                              }
                              onClick={() =>
                                openResult(
                                  activity,
                                  selectedPupil
                                )
                              }
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                  {!filteredActivities.some(
                    (activity) =>
                      activity.pupilIds.includes(
                        selectedPupil.id
                      )
                  ) && (
                    <tr>
                      <td
                        colSpan={8}
                        className="empty"
                      >
                        No results
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {currentSelection && (() => {
        const {
          activity,
          pupil,
          record,
        } = currentSelection;

        const outcome =
          getResultOutcome(
            activity,
            record
          );

        const marked =
          outcome === "Pass" ||
          outcome === "Fail";

        return (
          <div className="individual-result">
            <div className="individual-heading">
              <h2 dir="auto">
                {pupil.name}
              </h2>

              <p>{pupil.pupilCode}</p>
            </div>

            <div className="result-content">
              <h3>{activity.code}</h3>

              <p dir="auto">
                {activity.title}
              </p>

              <span>
                {activity.activityType}
              </span>

              <div
                className={
                  `result-marks ${outcomeClass(outcome)}`
                }
              >
                {getMarks(
                  activity,
                  record
                )}
              </div>

              <strong
                className={
                  outcomeClass(outcome)
                }
              >
                {outcome}
              </strong>

              <div className="result-percentage">
                {getPercentage(
                  activity,
                  record
                )}
              </div>

              <button
                type="button"
                className="outline-button"
                disabled={!record.completed}
                onClick={() =>
                  onViewAnsweredActivity(
                    currentSelection
                  )
                }
              >
                {activity.activityType ===
                "Worksheet"
                  ? "View Evidence"
                  : "View Answered Activity"}
              </button>

              <div className="followup-grid">
                <button
                  type="button"
                  className="followup-button brown"
                  disabled={!marked}
                  onClick={() =>
                    onRemedialImprovement(
                      currentSelection,
                      "Remedial"
                    )
                  }
                >
                  Remedial
                </button>

                <button
                  type="button"
                  className="followup-button green"
                  disabled={!marked}
                  onClick={() =>
                    onRemedialImprovement(
                      currentSelection,
                      "Improvement"
                    )
                  }
                >
                  Improvement
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <style jsx>{`
        .results-page {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
          color: #30145e;
        }

        h2,
        h3,
        p {
          margin: 0;
        }

        .folder-grid,
        .followup-grid {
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
          cursor: pointer;
        }

        .purple {
          background: #4c1d95;
          border: 2px solid #a78bfa;
        }

        .blue {
          background: #173b79;
          border: 2px solid #60a5fa;
        }

        .brown {
          background: #92400e;
          border: 2px solid #fbbf24;
        }

        .green {
          background: #065f46;
          border: 2px solid #34d399;
        }

        .outline-button,
        .purple-button {
          padding: 9px 14px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .purple-button {
          background: #4c1d95;
          color: #ffffff;
        }

        .filter-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .pupil-select {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pupil-select label {
          font-size: 14px;
          font-weight: 600;
        }

        select {
          width: 100%;
          padding: 12px;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          font-size: 14px;
        }

        .table-panel {
          border: 2px solid #173b79;
          border-radius: 10px;
          overflow: hidden;
        }

        .table-heading {
          background: #173b79;
          color: #ffffff;
          padding: 14px 18px;
          font-size: 16px;
          font-weight: 600;
        }

        .table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 700px;
          border-collapse: collapse;
          font-size: 14px;
        }

        th,
        td {
          padding: 12px 10px;
          border: 1px solid #94a3b8;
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

        .code-button {
          padding: 0;
          border: 0;
          background: transparent;
          color: #4c1d95;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          text-decoration: underline;
        }

        .learning-standard,
        .name-cell {
          text-align: start;
          min-width: 130px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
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
          font-weight: 600;
        }

        .activity-title {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
        }

        .activity-title h2 {
          color: #30145e;
          font-size: 22px;
        }

        .activity-title span {
          font-size: 13px;
          color: #64748b;
        }

        .activity-info {
          display: grid;
          grid-template-columns:
            2fr 1fr 1fr;
          border: 2px solid #173b79;
          border-radius: 9px;
          overflow: hidden;
        }

        .activity-info > div {
          padding: 14px;
          border: 1px solid #cbd5e1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .activity-info span {
          font-size: 12px;
          color: #64748b;
        }

        .activity-info strong {
          font-size: 15px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .summary-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .summary-card {
          border: 1px solid #94a3b8;
          border-radius: 8px;
          padding: 16px;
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
          font-size: 26px;
        }

        .awaiting-note {
          color: #92400e;
          text-align: center;
          font-size: 13px;
        }

        .individual-result {
          max-width: 700px;
          width: 100%;
          margin: 0 auto;
          border: 2px solid #4c1d95;
          border-radius: 12px;
          overflow: hidden;
        }

        .individual-heading {
          background: #4c1d95;
          color: #ffffff;
          padding: 20px;
          text-align: center;
        }

        .individual-heading h2 {
          font-size: 19px;
        }

        .individual-heading p {
          margin-top: 7px;
          font-size: 13px;
        }

        .result-content {
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .result-content h3 {
          color: #30145e;
          font-size: 21px;
        }

        .result-content > span {
          color: #64748b;
          font-size: 13px;
        }

        .result-marks {
          font-size: 36px;
          font-weight: 700;
          margin-top: 12px;
        }

        .result-percentage {
          color: #475569;
          font-size: 17px;
          margin-bottom: 12px;
        }

        .followup-grid {
          width: 100%;
          margin-top: 10px;
        }

        .followup-button {
          min-height: 65px;
          padding: 12px;
          border-radius: 8px;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .empty {
          padding: 24px;
          color: #64748b;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible,
        select:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .results-page {
            padding: 14px;
          }

          .folder-card {
            min-height: 125px;
            font-size: 15px;
          }

          .activity-info {
            grid-template-columns: 1fr;
          }

          .result-content {
            padding: 16px;
          }
        }
      `}</style>
    </section>
  );
}
