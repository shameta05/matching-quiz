"use client";

import { useState } from "react";

export type PupilJoiningStatus =
  | "Not Invited"
  | "Pending"
  | "Joined";

export type ClassPupil = {
  id: string;
  name: string;
  pupilCode: string;
  joiningStatus: PupilJoiningStatus;
  requestCount: number;
};

type Props = {
  year: number;
  className: string;
  subjectName?: string;
  pupils: ClassPupil[];
  onAddPupil?: () => void;
  onSelectPupil: (pupil: ClassPupil) => void;
  onSendRequest: (pupilId: string) => void;
  onSendBulkRequest?: (pupilIds: string[]) => void;
  onRemovePupil: (pupilId: string) => void | Promise<void>;
  onBack: () => void;
};

type Filter = "All" | PupilJoiningStatus;

export default function PupilList({
  year,
  className,
  subjectName,
  pupils,
  onAddPupil,
  onSelectPupil,
  onSendRequest,
  onSendBulkRequest,
  onRemovePupil,
  onBack,
}: Props) {
  const [selection, setSelection] = useState<{ scope: string; ids: string[] }>({ scope: "", ids: [] });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const [removePupil, setRemovePupil] =
    useState<ClassPupil | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [removing, setRemoving] = useState(false);

  const filters: {
    label: Filter;
    background: string;
    border: string;
  }[] = [
    {
      label: "All",
      background: "#4C1D95",
      border: "#A78BFA",
    },
    {
      label: "Joined",
      background: "#065F46",
      border: "#34D399",
    },
    {
      label: "Pending",
      background: "#92400E",
      border: "#FBBF24",
    },
    {
      label: "Not Invited",
      background: "#374151",
      border: "#9CA3AF",
    },
  ];

  const filteredPupils = pupils.filter((pupil) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      pupil.name.toLowerCase().includes(keyword) ||
      pupil.pupilCode.toLowerCase().includes(keyword);

    const matchesFilter =
      filter === "All" ||
      pupil.joiningStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const scope = JSON.stringify([year, className, subjectName, search, filter]);
  const selectedIds = selection.scope === scope
    ? filteredPupils.filter(p => selection.ids.includes(p.id)).map(p => p.id)
    : [];
  const allSelected = filteredPupils.length > 0 && selectedIds.length === filteredPupils.length;

  function togglePupil(id: string) {
    setSelection({ scope, ids: selectedIds.includes(id)
      ? selectedIds.filter(value => value !== id)
      : [...selectedIds, id] });
  }

  function sendSelected() {
    if (selectedIds.length === 1) onSendRequest(selectedIds[0]);
    else if (selectedIds.length > 1) onSendBulkRequest?.(selectedIds);
  }

  function getCount(value: Filter) {
    if (value === "All") return pupils.length;

    return pupils.filter(
      (pupil) => pupil.joiningStatus === value
    ).length;
  }

  function getStatusClass(status: PupilJoiningStatus) {
    if (status === "Joined") return "joined";
    if (status === "Pending") return "pending";
    return "not-invited";
  }

  async function confirmRemove() {
    if (!removePupil || removing) return;
    setRemoving(true);
    setRemoveError("");
    try {
      await onRemovePupil(removePupil.id);
      setSelection({ scope, ids: selectedIds.filter(id => id !== removePupil.id) });
      setRemovePupil(null);
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : "Unable to remove pupil.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section
      className="pupil-list"
      aria-label={`${year} ${className} Pupils`}
    >
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>PUPILS</h1>

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Search name or pupil code"
          aria-label="Search pupils"
          value={search}
          onChange={(event) =>
            { setSearch(event.target.value); setSelection({ scope: "", ids: [] }); }
          }
        />

        {onAddPupil && <button
          type="button"
          className="add-button"
          onClick={onAddPupil}
        >
          + Add Pupil
        </button>}
      </div>

      <div className="filter-grid">
        {filters.map((item) => (
          <button
            key={item.label}
            type="button"
            className="filter-card"
            aria-pressed={filter === item.label}
            onClick={() => { setFilter(item.label); setSelection({ scope: "", ids: [] }); }}
            style={{
              background: item.background,
              border: `${
                filter === item.label ? 3 : 1
              }px solid ${item.border}`,
            }}
          >
            <strong>{getCount(item.label)}</strong>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="bulk-toolbar">
        <label className="select-all">
          <input type="checkbox" checked={allSelected}
            disabled={filteredPupils.length === 0}
            onChange={() => setSelection({ scope, ids: allSelected ? [] : filteredPupils.map(p => p.id) })} />
          Select All {search.trim() || filter !== "All" ? "(Filtered)" : ""}
        </label>
        <span className="selection-count">{selectedIds.length} selected</span>
        <button type="button" className="bulk-button" onClick={sendSelected}
          disabled={!selectedIds.length || (selectedIds.length > 1 && !onSendBulkRequest)}>
          Send Joining Request ({selectedIds.length})
        </button>
      </div>
      <div className="table-panel">
        <div className="panel-heading">
          Pupil List
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Select</th>
                <th>No.</th>
                <th>Pupil Name</th>
                <th>Pupil Code</th>
                <th>Joining Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPupils.map((pupil, index) => (
                <tr key={pupil.id}>
                  <td><input type="checkbox" aria-label={`Select ${pupil.name}`}
                    checked={selectedIds.includes(pupil.id)} onChange={() => togglePupil(pupil.id)} /></td>
                  <td>{index + 1}</td>

                  <td className="name-cell">
                    <button
                      type="button"
                      className="name-link"
                      dir="auto"
                      onClick={() =>
                        onSelectPupil(pupil)
                      }
                    >
                      {pupil.name}
                    </button>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="code-link"
                      onClick={() =>
                        onSelectPupil(pupil)
                      }
                    >
                      {pupil.pupilCode}
                    </button>
                  </td>

                  <td>
                    <span
                      className={`status ${getStatusClass(
                        pupil.joiningStatus
                      )}`}
                    >
                      {pupil.joiningStatus}
                    </span>
                  </td>

                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="request-button"
                        onClick={() => onSendRequest(pupil.id)}
                      >
                        {pupil.joiningStatus === "Not Invited"
                          ? "Send Request"
                          : "Manage Requests"}
                      </button>

                      <button
                        type="button"
                        className="remove-button"
                        title="Remove from subject"
                        aria-label={`Remove ${pupil.name} from subject`}
                        onClick={() => { setRemoveError(""); setRemovePupil(pupil); }}
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V3h8v3" />
                          <path d="m19 6-1 15H6L5 6" />
                          <path d="M10 10v7M14 10v7" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPupils.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    No pupils found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Total Pupils: {pupils.length}
        </div>
      </div>

      {removePupil && (
        <div
          className="modal-overlay"
          onClick={() => { if (!removing) setRemovePupil(null); }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h2 id="remove-title">Remove Pupil</h2>

            <p>
              Remove <strong>{removePupil.name}</strong>{" "}
              from {subjectName ? "this subject" : "this class and all your subjects"}?
            </p>

            <div className="remove-details">
              <div><strong>Academic Year:</strong> {year}</div>
              <div><strong>Class:</strong> {className}</div>
              <div><strong>Subject:</strong> {subjectName || "All your subjects"}</div>
            </div>
            <p className="modal-note">
              Previous results and the EDUVELS account will not be deleted. Other teachers are unaffected.
            </p>
            
            {removeError && <p className="remove-error" role="alert">{removeError}</p>}

            <div className="modal-actions">
              <button
                type="button"
                className="outline-button"
                disabled={removing}
                onClick={() => setRemovePupil(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-remove"
                disabled={removing}
                onClick={confirmRemove}
              >
                {removing ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .pupil-list {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .toolbar {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .search-input {
          flex: 1;
          min-width: 0;
          padding: 11px 14px;
          border: 1px solid #94a3b8;
          border-radius: 7px;
          background: #ffffff;
          color: #111827;
          font-size: 14px;
        }

        .add-button {
          padding: 11px 18px;
          border: 1px solid #a78bfa;
          border-radius: 7px;
          background: #4c1d95;
          color: #ffffff;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
        }

        .outline-button {
          padding: 8px 16px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-weight: 600;
          cursor: pointer;
        }

        .filter-grid {
          display: grid;
          grid-template-columns: repeat(
            4,
            minmax(0, 1fr)
          );
          gap: 12px;
        }

        .filter-card {
          min-height: 95px;
          border-radius: 10px;
          padding: 12px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
        }

        .filter-card strong {
          font-size: 26px;
          line-height: 1.2;
        }

        .filter-card span {
          font-size: 13px;
          font-weight: 600;
        }

        .bulk-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }
        .select-all { display: flex; align-items: center; gap: 8px; font-weight: 600; color: #30145e; }
        input[type="checkbox"] { width: 17px; height: 17px; accent-color: #4c1d95; cursor: pointer; }
        .selection-count { color: #4c1d95; font-size: 13px; }
        .bulk-button { margin-left: auto; padding: 10px 16px; background: #065f46; color: white; border: 1px solid #34d399; border-radius: 7px; font-weight: 600; cursor: pointer; }
        .bulk-button:disabled { opacity: .5; cursor: not-allowed; }

        .table-panel {
          border: 2px solid #173b79;
          border-radius: 10px;
          overflow: hidden;
        }

        .panel-heading {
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
          min-width: 650px;
          border-collapse: collapse;
          font-size: 14px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px 10px;
          text-align: center;
          vertical-align: middle;
        }

        th {
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
          white-space: nowrap;
        }

        th:first-child {
          width: 45px;
        }

        td {
          background: #ffffff;
        }

        .name-cell {
          text-align: start;
          min-width: 180px;
        }

        .name-link,
        .code-link {
          border: none;
          background: transparent;
          color: #1d4ed8;
          text-decoration: underline;
          cursor: pointer;
          font-family: inherit;
          font-size: 14px;
        }

        .name-link {
          font-weight: 600;
          text-align: start;
        }

        .code-link {
          white-space: nowrap;
        }

        .status {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 5px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .joined {
          background: #d1fae5;
          color: #065f46;
        }

        .pending {
          background: #fef3c7;
          color: #92400e;
        }

        .not-invited {
          background: #f3f4f6;
          color: #374151;
        }

        .row-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .request-button {
          border: 1px solid #7c3aed;
          border-radius: 5px;
          background: #ffffff;
          color: #4c1d95;
          padding: 7px 10px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
        }

        .remove-button {
          width: 30px;
          height: 30px;
          border: 1px solid #fca5a5;
          border-radius: 5px;
          background: #ffffff;
          color: #b91c1c;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .table-footer {
          padding: 12px 16px;
          background: #f8fafc;
          font-size: 14px;
          font-weight: 600;
        }

        .empty {
          padding: 28px;
          color: #6b7280;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal {
          width: 100%;
          max-width: 420px;
          background: #ffffff;
          border: 2px solid #dc2626;
          border-radius: 12px;
          padding: 24px;
          color: #111827;
        }

        .modal h2 {
          margin: 0 0 16px;
          font-size: 20px;
          color: #b91c1c;
        }

        .remove-details { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; display: grid; gap: 6px; font-size: 14px; }
        .remove-error { color: #b91c1c; font-size: 13px; }
        .modal-actions button:disabled { opacity: .5; cursor: not-allowed; }
        .modal-note {
          color: #6b7280;
          font-size: 13px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
        }

        .confirm-remove {
          padding: 9px 18px;
          border: 1px solid #dc2626;
          border-radius: 6px;
          background: #b91c1c;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .pupil-list {
            padding: 14px;
          }

          .filter-grid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }

          .toolbar {
            flex-wrap: wrap;
          }

          .search-input {
            width: 100%;
            flex-basis: 100%;
          }
        }
      `}</style>
    </section>
  );
}
