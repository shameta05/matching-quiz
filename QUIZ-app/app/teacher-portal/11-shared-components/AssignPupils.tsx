
"use client";

import {
  useState,
  useRef,
  useEffect,
} from "react";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

type Props = {
  pupils: ClassPupil[];

  className: string;

  onAssign: (
    pupilIds: string[]
  ) => Promise<void> | void;

  disabled?: boolean;
};

export default function AssignPupils({
  pupils,
  className,
  onAssign,
  disabled = false,
}: Props) {

  const [expanded, setExpanded] =
    useState(false);

  const [selectedIds, setSelectedIds] =
    useState<string[]>([]);

  const [assigning, setAssigning] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const selectAllRef =
    useRef<HTMLInputElement>(null);

  const assignLock = useRef(false);

  const uniquePupils = Array.from(
    new Map(
      pupils.map((pupil) => [
        pupil.id,
        pupil,
      ])
    ).values()
  );

  const eligibleIds =
    uniquePupils
      .filter(
        (pupil) =>
          pupil.joiningStatus === "Joined"
      )
      .map((pupil) => pupil.id);

  const validSelectedIds =
    eligibleIds.filter(
      (id) => selectedIds.includes(id)
    );

  const allSelected =
    eligibleIds.length > 0 &&
    validSelectedIds.length ===
      eligibleIds.length;

  const partiallySelected =
    validSelectedIds.length > 0 &&
    !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        partiallySelected;
    }
  }, [
    partiallySelected,
    expanded,
  ]);

  function toggleAll() {
    if (disabled || assigning) return;

    setSelectedIds(
      allSelected
        ? []
        : [...eligibleIds]
    );

    setError("");
  }

  function togglePupil(
    pupilId: string
  ) {
    if (disabled || assigning) return;

    if (!eligibleIds.includes(pupilId)) {
      return;
    }

    setSelectedIds((previous) =>
      previous.includes(pupilId)
        ? previous.filter(
            (id) => id !== pupilId
          )
        : [...previous, pupilId]
    );

    setError("");
  }

  function togglePanel() {
    if (disabled || assigning) return;

    if (expanded) {
      setExpanded(false);
      setSelectedIds([]);
    } else {
      setExpanded(true);
    }

    setError("");
    setSuccess("");
  }

  function cancelSelection() {
    if (assigning) return;

    setExpanded(false);
    setSelectedIds([]);
    setError("");
  }

  async function confirmAssignment() {
    if (
      assignLock.current ||
      disabled ||
      assigning
    ) {
      return;
    }

    setError("");
    setSuccess("");

    if (!validSelectedIds.length) {
      setError(
        "Select at least one pupil."
      );
      return;
    }

    const pupilIds = [
      ...validSelectedIds,
    ];

    assignLock.current = true;
    setAssigning(true);

    try {
      await onAssign(pupilIds);

      setSelectedIds([]);
      setExpanded(false);

      setSuccess(
        `Successfully assigned to ${pupilIds.length} ${
          pupilIds.length === 1
            ? "pupil"
            : "pupils"
        }.`
      );

    } catch {
      setError(
        "Unable to assign the activity. Please try again."
      );

    } finally {
      assignLock.current = false;
      setAssigning(false);
    }
  }

  return (
    <section className="assign-pupils">

      <button
        type="button"
        className="assign-button"
        disabled={disabled || assigning}
        aria-expanded={expanded}
        onClick={togglePanel}
      >

        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle
            cx="9"
            cy="7"
            r="3"
          />

          <path d="M2 20v-3a7 7 0 0 1 14 0v3"/>
          <path d="M16 4a3 3 0 0 1 0 6"/>
          <path d="M18 13a5 5 0 0 1 4 5v2"/>
        </svg>

        Assign Pupils

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {expanded ? (
            <path d="M6 15l6-6 6 6"/>
          ) : (
            <path d="M6 9l6 6 6-6"/>
          )}
        </svg>

      </button>

      {expanded && (
        <div className="selection-panel">

          <div className="selection-heading">

            <strong dir="auto">
              {className}
            </strong>

            <span>
              Selected:
              {" "}
              {validSelectedIds.length}
              {" / "}
              {eligibleIds.length}
            </span>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>

                  <th>No.</th>

                  <th>Pupil Name</th>

                  <th>Pupil Code</th>

                  <th className="checkbox-cell">

                    <label className="select-all">

                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        checked={allSelected}
                        disabled={
                          disabled ||
                          assigning ||
                          !eligibleIds.length
                        }
                        onChange={toggleAll}
                        aria-label="Select all joined pupils"
                      />

                      All

                    </label>

                  </th>

                  <th>Status</th>

                </tr>
              </thead>

              <tbody>

                {uniquePupils.map(
                  (pupil, index) => {

                    const joined =
                      pupil.joiningStatus ===
                      "Joined";

                    const checked =
                      validSelectedIds.includes(
                        pupil.id
                      );

                    return (
                      <tr
                        key={pupil.id}
                        className={
                          checked
                            ? "selected-row"
                            : ""
                        }
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td
                          className="pupil-name"
                          dir="auto"
                        >
                          {pupil.name}
                        </td>

                        <td className="pupil-code">
                          {pupil.pupilCode}
                        </td>

                        <td className="checkbox-cell">

                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={
                              disabled ||
                              assigning ||
                              !joined
                            }
                            aria-label={
                              `Select ${pupil.name}`
                            }
                            onChange={() =>
                              togglePupil(
                                pupil.id
                              )
                            }
                          />

                        </td>

                        <td>

                          <span
                            className={
                              pupil.joiningStatus ===
                              "Joined"
                                ? "status joined"
                                : pupil.joiningStatus ===
                                  "Pending"
                                ? "status pending"
                                : "status not-invited"
                            }
                          >
                            {pupil.joiningStatus}
                          </span>

                        </td>

                      </tr>
                    );
                  }
                )}

                {!uniquePupils.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="empty"
                    >
                      No pupils in this class.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          {uniquePupils.length > 0 &&
            !eligibleIds.length && (
              <p className="empty">
                No pupils have joined
                this class yet.
              </p>
            )}

          <div className="selection-footer">

            <span>
              Total Pupils:
              {" "}
              {uniquePupils.length}
            </span>

            <span>
              Selected:
              {" "}
              {validSelectedIds.length}
            </span>

          </div>

          <div className="action-row">

            <button
              type="button"
              className="cancel-button"
              disabled={assigning}
              onClick={cancelSelection}
            >
              Cancel
            </button>

            <button
              type="button"
              className="confirm-button"
              disabled={
                disabled ||
                assigning ||
                !validSelectedIds.length
              }
              onClick={confirmAssignment}
            >
              {assigning
                ? "Assigning..."
                : `Confirm & Assign (${validSelectedIds.length})`}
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

      {success && (
        <p
          className="success"
          role="status"
        >
          {success}
        </p>
      )}

      <style jsx>{`
        .assign-pupils {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          gap: 16px;

          color: #111827;
        }

        .assign-button {
          width: 100%;
          box-sizing: border-box;

          padding: 14px 18px;

          background: #065f46;
          border: 2px solid #34d399;
          border-radius: 8px;

          color: #ffffff;
          font-size: 15px;
          font-weight: 600;

          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;

          cursor: pointer;
        }

        .selection-panel {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;

          padding: 16px;

          border: 1px solid #94a3b8;
          border-radius: 9px;
          background: #ffffff;

          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .selection-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .selection-heading strong {
          color: #30145e;
          font-size: 16px;
        }

        .selection-heading span {
          color: #475569;
          font-size: 13px;
          font-weight: 600;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 580px;

          border-collapse: collapse;

          font-size: 13px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px 10px;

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

        tbody tr.selected-row td {
          background: #ecfdf5;
        }

        .pupil-name {
          min-width: 150px;
          text-align: start;
          font-weight: 600;
        }

        .pupil-code {
          white-space: nowrap;
          color: #475569;
        }

        .checkbox-cell {
          width: 65px;
          text-align: center;
        }

        .select-all {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
        }

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          margin: 0;

          vertical-align: middle;
          accent-color: #4c1d95;

          cursor: pointer;
        }

        .status {
          display: inline-block;

          padding: 6px 9px;
          border: 1px solid;
          border-radius: 5px;

          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .joined {
          color: #15803d;
          background: #dcfce7;
          border-color: #86efac;
        }

        .pending {
          color: #92400e;
          background: #fef3c7;
          border-color: #fcd34d;
        }

        .not-invited {
          color: #475569;
          background: #f1f5f9;
          border-color: #cbd5e1;
        }

        .selection-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;

          color: #475569;
          font-size: 13px;
          font-weight: 600;
        }

        .action-row {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
        }

        .cancel-button,
        .confirm-button {
          padding: 11px 17px;

          border-radius: 6px;

          font-size: 13px;
          font-weight: 600;

          cursor: pointer;
        }

        .cancel-button {
          background: #ffffff;
          border: 1px solid #7c3aed;
          color: #4c1d95;
        }

        .confirm-button {
          background: #4c1d95;
          border: 1px solid #a78bfa;
          color: #ffffff;
        }

        button:disabled,
        input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 3px;
        }

        .empty {
          margin: 0;
          padding: 20px;

          color: #64748b;
          font-size: 13px;
          text-align: center;
        }

        .error,
        .success {
          margin: 0;

          font-size: 13px;
          font-weight: 600;
          text-align: center;
        }

        .error {
          color: #b91c1c;
        }

        .success {
          color: #15803d;
        }

        @media (max-width: 600px) {
          .selection-panel {
            padding: 10px;
          }

          .selection-heading strong {
            font-size: 14px;
          }
        }
      `}</style>

    </section>
  );
}
