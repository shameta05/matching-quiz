
"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import type { ClassPupil } from "../03-pupils/PupilList";

export type AdditionalInfoItem = {
  id: string;
  heading: string;
  content: string;
  showToPupils: boolean;
};

export type WorksheetResource = {
  id: string;
  code: string;
  title: string;
};

export type WorksheetAssignment = {
  id: string;
  worksheetId: string;
  code: string;
  title: string;
  year: number;
  className: string;
  subjectName: string;
  additionalInformation: AdditionalInfoItem[];
  learningStandard: string;
  totalMarks: number;
  passingMarks: number;
  pupilIds: string[];
  assignedAt: string;
  completedCount: number;
  mode: "print-and-do";
};

type Props = {
  year: number;
  className: string;
  subjectName: string;
  pupils: ClassPupil[];
  assignments: WorksheetAssignment[];
  defaultPassingPercentage?: number;

  onSearchWorksheet: (
    code: string
  ) => Promise<WorksheetResource | null>;

  renderWorksheetPreview: (
    worksheet: WorksheetResource
  ) => ReactNode;

  onPrintWorksheet: (
    worksheet: WorksheetResource
  ) => void;

  onAssign: (
    assignment: WorksheetAssignment
  ) => Promise<void> | void;

  onViewAssignment: (
    assignment: WorksheetAssignment
  ) => void;

  onBack: () => void;
};

export default function WorksheetPage({
  year,
  className,
  subjectName,
  pupils,
  assignments,
  defaultPassingPercentage = 50,
  onSearchWorksheet,
  renderWorksheetPreview,
  onPrintWorksheet,
  onAssign,
  onViewAssignment,
  onBack,
}: Props) {
  const [information, setInformation] = useState<
    AdditionalInfoItem[]
  >([]);

  const [code, setCode] = useState("");

  const [worksheet, setWorksheet] =
    useState<WorksheetResource | null>(null);

  const [totalMarks, setTotalMarks] = useState("");
  const [passingMarks, setPassingMarks] = useState("");

  const [showPupils, setShowPupils] = useState(false);

  const [selectedPupils, setSelectedPupils] =
    useState<string[]>([]);

  const [searching, setSearching] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const searchVersion = useRef(0);
  const assignmentLock = useRef(false);

  const joinedPupils = pupils.filter(
    (pupil) => pupil.joiningStatus === "Joined"
  );

  const eligibleSelectedIds = selectedPupils.filter(
    (id) => joinedPupils.some((pupil) => pupil.id === id)
  );

  const allSelected =
    joinedPupils.length > 0 &&
    joinedPupils.every((pupil) =>
      eligibleSelectedIds.includes(pupil.id)
    );

  const marksValid =
    totalMarks.trim() !== "" &&
    passingMarks.trim() !== "" &&
    Number.isFinite(Number(totalMarks)) &&
    Number.isFinite(Number(passingMarks)) &&
    Number(totalMarks) > 0 &&
    Number(passingMarks) >= 0 &&
    Number(passingMarks) <= Number(totalMarks);

  const classAssignments = assignments.filter(
    (item) =>
      item.year === year &&
      item.className === className &&
      item.subjectName === subjectName
  );

  function addInformation() {
    setInformation((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        heading: "",
        content: "",
        showToPupils: false,
      },
    ]);
  }

  function updateInformation(
    id: string,
    update: Partial<AdditionalInfoItem>
  ) {
    setInformation((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, ...update }
          : item
      )
    );
  }

  function removeInformation(id: string) {
    setInformation((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function updateCode(value: string) {
    searchVersion.current += 1;

    setCode(value);
    setWorksheet(null);
    setShowPupils(false);
    setSelectedPupils([]);
    setSearching(false);
    setError("");
    setSuccess("");
  }

  async function searchWorksheet() {
    const searchCode = code.trim().toUpperCase();

    if (!searchCode) {
      setError("Enter worksheet code.");
      return;
    }

    const version = ++searchVersion.current;

    setSearching(true);
    setWorksheet(null);
    setShowPupils(false);
    setSelectedPupils([]);
    setError("");
    setSuccess("");

    try {
      const result =
        await onSearchWorksheet(searchCode);

      if (version !== searchVersion.current) return;

      if (!result) {
        setError(
          "Worksheet not found or unavailable."
        );
        return;
      }

      setWorksheet(result);
      setCode(result.code);
      setTotalMarks("");
      setPassingMarks("");
    } catch {
      if (version === searchVersion.current) {
        setError(
          "Unable to search. Please try again."
        );
      }
    } finally {
      if (version === searchVersion.current) {
        setSearching(false);
      }
    }
  }

  function updateTotalMarks(value: string) {
    setTotalMarks(value);

    const total = Number(value);

    if (
      value.trim() &&
      Number.isFinite(total) &&
      total > 0
    ) {
      const percentage = Math.min(
        100,
        Math.max(0, defaultPassingPercentage)
      );

      setPassingMarks(
        String(
          Math.round(
            total * percentage
          ) / 100
        )
      );
    } else {
      setPassingMarks("");
    }

    setError("");
  }

  function toggleAll(checked: boolean) {
    setSelectedPupils(
      checked
        ? joinedPupils.map((pupil) => pupil.id)
        : []
    );
  }

  function togglePupil(
    pupilId: string,
    checked: boolean
  ) {
    setSelectedPupils((previous) =>
      checked
        ? [...new Set([...previous, pupilId])]
        : previous.filter((id) => id !== pupilId)
    );
  }

  async function confirmAssignment() {
    if (
      !worksheet ||
      assignmentLock.current
    ) {
      return;
    }

    if (!marksValid) {
      setError("Enter valid total and passing marks.");
      return;
    }

    if (eligibleSelectedIds.length === 0) {
      setError("Select at least one pupil.");
      return;
    }

    const hasIncompleteInformation =
      information.some(
        (item) =>
          Boolean(item.heading.trim()) !==
          Boolean(item.content.trim())
      );

    if (hasIncompleteInformation) {
      setError(
        "Complete or remove unfinished additional information."
      );
      return;
    }

    const savedInformation = information
      .filter(
        (item) =>
          item.heading.trim() &&
          item.content.trim()
      )
      .map((item) => ({ ...item }));

    const learningStandard = savedInformation
      .filter(
        (item) =>
          item.heading.trim().toLowerCase() ===
          "learning standard"
      )
      .map((item) => item.content)
      .join("\n");

    const assignment: WorksheetAssignment = {
      id: crypto.randomUUID(),
      worksheetId: worksheet.id,
      code: worksheet.code,
      title: worksheet.title,
      year,
      className,
      subjectName,
      additionalInformation: savedInformation,
      learningStandard,
      totalMarks: Number(totalMarks),
      passingMarks: Number(passingMarks),
      pupilIds: [...eligibleSelectedIds],
      assignedAt: new Date().toISOString(),
      completedCount: 0,
      mode: "print-and-do",
    };

    assignmentLock.current = true;
    setAssigning(true);
    setError("");
    setSuccess("");

    try {
      await onAssign(assignment);

      setSuccess(
        `Worksheet assigned to ${assignment.pupilIds.length} pupils.`
      );

      setWorksheet(null);
      setCode("");
      setInformation([]);
      setTotalMarks("");
      setPassingMarks("");
      setShowPupils(false);
      setSelectedPupils([]);
    } catch {
      setError(
        "Unable to assign worksheet. Please try again."
      );
    } finally {
      assignmentLock.current = false;
      setAssigning(false);
    }
  }

  function formatDate(value: string) {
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
    });
  }

  return (
    <section className="worksheet-page">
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

      <h1>WORKSHEET</h1>

      <div className="assignment-panel">
        <fieldset disabled={assigning}>
          <div className="information-heading">
            <h2>Additional Information</h2>

            <button
              type="button"
              className="purple-button"
              onClick={addInformation}
            >
              + Add
            </button>
          </div>

          {information.map((item) => (
            <div
              className="information-box"
              key={item.id}
            >
              <div className="information-row">
                <input
                  value={item.heading}
                  placeholder="Heading"
                  aria-label="Information heading"
                  dir="auto"
                  onChange={(event) =>
                    updateInformation(item.id, {
                      heading: event.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  className="delete-button"
                  title="Remove information"
                  aria-label="Remove information"
                  onClick={() =>
                    removeInformation(item.id)
                  }
                >
                  ×
                </button>
              </div>

              <textarea
                value={item.content}
                placeholder="Content"
                aria-label="Information content"
                rows={3}
                dir="auto"
                onChange={(event) =>
                  updateInformation(item.id, {
                    content: event.target.value,
                  })
                }
              />

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={item.showToPupils}
                  onChange={(event) =>
                    updateInformation(item.id, {
                      showToPupils:
                        event.target.checked,
                    })
                  }
                />

                Show to pupils
              </label>
            </div>
          ))}

          <hr />

          <h2 className="code-heading">
            WORKSHEET CODE
          </h2>

          <form
            className="search-row"
            onSubmit={(event) => {
              event.preventDefault();
              searchWorksheet();
            }}
          >
            <input
              value={code}
              placeholder="Enter worksheet code"
              aria-label="Worksheet code"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) =>
                updateCode(event.target.value)
              }
            />

            <button
              type="submit"
              className="purple-button"
              disabled={searching || !code.trim()}
            >
              {searching
                ? "Searching..."
                : "Search"}
            </button>
          </form>

          {worksheet && (
            <>
              <div className="preview-panel">
                <div className="preview-heading">
                  Worksheet Preview
                </div>

                <div className="preview-content">
                  {renderWorksheetPreview(worksheet)}
                </div>

                <div className="print-row">
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() =>
                      onPrintWorksheet(worksheet)
                    }
                  >
                    Print Worksheet
                  </button>
                </div>
              </div>

              <div className="marks-grid">
                <div className="field">
                  <label htmlFor="worksheet-total">
                    Total Marks
                  </label>

                  <input
                    id="worksheet-total"
                    type="number"
                    min="0.01"
                    step="any"
                    value={totalMarks}
                    placeholder="Total marks"
                    onChange={(event) =>
                      updateTotalMarks(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="worksheet-passing">
                    Passing Marks
                  </label>

                  <input
                    id="worksheet-passing"
                    type="number"
                    min={0}
                    max={
                      totalMarks
                        ? Number(totalMarks)
                        : undefined
                    }
                    step="any"
                    value={passingMarks}
                    placeholder="Passing marks"
                    onChange={(event) => {
                      setPassingMarks(
                        event.target.value
                      );
                      setError("");
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                className="green-button"
                disabled={!marksValid}
                onClick={() =>
                  setShowPupils(!showPupils)
                }
              >
                Assign Pupils
              </button>

              {showPupils && (
                <div className="table-panel">
                  <div className="table-heading">
                    Select Pupils
                  </div>

                  <div className="table-scroll">
                    <table className="pupil-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>Pupil Name</th>

                          <th>
                            <label className="checkbox-label center">
                              <input
                                type="checkbox"
                                checked={allSelected}
                                disabled={
                                  joinedPupils.length === 0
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
                        </tr>
                      </thead>

                      <tbody>
                        {pupils.map(
                          (pupil, index) => (
                            <tr key={pupil.id}>
                              <td>{index + 1}</td>

                              <td
                                className="name-cell"
                                dir="auto"
                              >
                                {pupil.name}
                              </td>

                              <td>
                                <input
                                  type="checkbox"
                                  aria-label={`Select ${pupil.name}`}
                                  checked={
                                    eligibleSelectedIds.includes(
                                      pupil.id
                                    )
                                  }
                                  disabled={
                                    pupil.joiningStatus !==
                                    "Joined"
                                  }
                                  onChange={(event) =>
                                    togglePupil(
                                      pupil.id,
                                      event.target.checked
                                    )
                                  }
                                />
                              </td>

                              <td>
                                <span
                                  className={
                                    pupil.joiningStatus ===
                                    "Joined"
                                      ? "done"
                                      : "incomplete"
                                  }
                                >
                                  {pupil.joiningStatus}
                                </span>
                              </td>
                            </tr>
                          )
                        )}

                        {pupils.length === 0 && (
                          <tr>
                            <td
                              colSpan={4}
                              className="empty"
                            >
                              No pupils added
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="confirm-panel">
                    <span>
                      {eligibleSelectedIds.length} pupils selected
                    </span>

                    <button
                      type="button"
                      className="purple-button"
                      disabled={
                        eligibleSelectedIds.length === 0 ||
                        !marksValid ||
                        assigning
                      }
                      onClick={confirmAssignment}
                    >
                      {assigning
                        ? "Assigning..."
                        : "Confirm & Assign"}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="success" role="status">
              ✓ {success}
            </p>
          )}
        </fieldset>
      </div>

      <div className="table-panel">
        <div className="table-heading">
          Assigned Activities
        </div>

        <div className="table-scroll">
          <table className="activity-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Code</th>
                <th>Learning Standard</th>
                <th>Assigned Date &amp; Time</th>
                <th>Assigned</th>
                <th>Done</th>
                <th>Incomplete</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {classAssignments.map(
                (item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td className="activity-code">
                      {item.code}
                    </td>

                    <td
                      className="learning-standard"
                      dir="auto"
                    >
                      {item.learningStandard || "—"}
                    </td>

                    <td>
                      {formatDate(item.assignedAt)}
                    </td>

                    <td>{item.pupilIds.length}</td>

                    <td className="done">
                      {item.completedCount}
                    </td>

                    <td className="incomplete">
                      {Math.max(
                        0,
                        item.pupilIds.length -
                          item.completedCount
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="outline-button"
                        onClick={() =>
                          onViewAssignment(item)
                        }
                      >
                        View
                      </button>
                    </td>
                  </tr>
                )
              )}

              {classAssignments.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="empty"
                  >
                    No assigned activities
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .worksheet-page {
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
        }

        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .assignment-panel {
          border: 2px solid #4c1d95;
          border-radius: 12px;
          padding: 20px;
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

        .information-heading,
        .information-row,
        .search-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .information-heading {
          justify-content: space-between;
        }

        .information-box {
          border: 1px solid #a78bfa;
          border-radius: 8px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        input:not([type="checkbox"]),
        textarea {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 11px 12px;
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

        .information-row input,
        .search-row input {
          flex: 1;
        }

        .search-row input {
          text-align: center;
          font-weight: 600;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .center {
          justify-content: center;
        }

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #4c1d95;
          cursor: pointer;
        }

        hr {
          width: 100%;
          border: 0;
          border-top: 1px solid #cbd5e1;
        }

        .code-heading {
          text-align: center;
          font-size: 19px;
          color: #30145e;
        }

        .purple-button,
        .green-button,
        .outline-button {
          padding: 10px 18px;
          border: 1px solid #a78bfa;
          border-radius: 7px;
          background: #4c1d95;
          color: #ffffff;
          font-weight: 600;
          font-size: 14px;
          white-space: nowrap;
          cursor: pointer;
        }

        .green-button {
          width: 100%;
          padding: 13px;
          background: #065f46;
          border-color: #34d399;
        }

        .outline-button {
          background: #ffffff;
          color: #4c1d95;
          border-color: #7c3aed;
          padding: 8px 14px;
        }

        .delete-button {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          border: 1px solid #fca5a5;
          border-radius: 6px;
          background: #ffffff;
          color: #b91c1c;
          font-size: 22px;
          cursor: pointer;
        }

        .preview-panel {
          border: 1px solid #94a3b8;
          border-radius: 9px;
          overflow: hidden;
        }

        .preview-heading {
          padding: 12px;
          text-align: center;
          background: #f1f5f9;
          font-weight: 600;
          border-bottom: 1px solid #94a3b8;
        }

        .preview-content {
          padding: 18px;
          background: #f8fafc;
          overflow: auto;
        }

        .print-row {
          display: flex;
          justify-content: center;
          padding: 12px;
          border-top: 1px solid #cbd5e1;
        }

        .marks-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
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
          border-collapse: collapse;
          font-size: 14px;
        }

        .pupil-table {
          min-width: 460px;
        }

        .activity-table {
          min-width: 850px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 11px 9px;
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

        .name-cell,
        .learning-standard {
          text-align: start;
        }

        .learning-standard {
          min-width: 150px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .activity-code {
          font-weight: 600;
          color: #4c1d95;
          white-space: nowrap;
        }

        .done {
          color: #15803d;
          font-weight: 600;
        }

        .incomplete {
          color: #b45309;
          font-weight: 600;
        }

        .confirm-panel {
          padding: 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 14px;
        }

        .empty {
          padding: 24px;
          color: #6b7280;
        }

        .error,
        .success {
          margin: 0;
          font-size: 14px;
          text-align: center;
          font-weight: 500;
        }

        .error {
          color: #b91c1c;
        }

        .success {
          color: #15803d;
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
          outline: 2px solid #a78bfa;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .worksheet-page,
          .assignment-panel {
            padding: 14px;
          }

          .preview-content {
            padding: 8px;
          }
        }
      `}</style>
    </section>
  );
}
