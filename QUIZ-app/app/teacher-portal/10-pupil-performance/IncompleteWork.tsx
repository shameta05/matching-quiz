
"use client";

import { useState, useRef } from "react";

import {
  getPupilWorkItems,
  type PupilWorkProps,
  type PupilWorkItem,
  type PupilWorkStatus,
} from "./AllWork";

type Props = PupilWorkProps & {
  parentContact?: string;

  onNotify: (
    pupilId: string,
    assignmentIds: string[]
  ) => Promise<void> | void;
};

type Filter =
  | "All"
  | "Pending"
  | "Received"
  | "Doing";

const statusOptions: {
  name: Filter;
  color: string;
  border: string;
}[] = [
  {
    name: "Pending",
    color: "#92400e",
    border: "#fbbf24",
  },
  {
    name: "Received",
    color: "#173b79",
    border: "#60a5fa",
  },
  {
    name: "Doing",
    color: "#4c1d95",
    border: "#a78bfa",
  },
];

const statusColors: Record<
  PupilWorkStatus,
  string
> = {
  Pending: "#92400e",
  Received: "#173b79",
  Doing: "#4c1d95",
  Finished: "#065f46",
};

export default function IncompleteWork({
  year,
  className,
  pupil,
  activities,
  records,
  parentContact = "",
  onNotify,
  onView,
  onBack,
}: Props) {
  const [filter, setFilter] =
    useState<Filter>("All");

  const [selected, setSelected] =
    useState<string[]>([]);

  const [subject, setSubject] =
    useState("");

  const [activityType, setActivityType] =
    useState("");

  const [notifying, setNotifying] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [whatsappOpen, setWhatsappOpen] =
    useState(false);

  const [whatsappMessage, setWhatsappMessage] =
    useState("");

  const notificationLock =
    useRef(false);

  const incompleteItems =
    getPupilWorkItems(
      year,
      className,
      pupil,
      activities,
      records
    ).filter(
      (item) => !item.completed
    );

  const subjects = [
    ...new Set(
      incompleteItems.map(
        (item) =>
          item.activity.subjectName
      )
    ),
  ].sort((a, b) =>
    a.localeCompare(b)
  );

  const filteredItems =
    incompleteItems.filter(
      (item) =>
        (
          !subject ||
          item.activity.subjectName === subject
        ) &&
        (
          !activityType ||
          item.activity.activityType ===
            activityType
        )
    );

  const rows =
    filteredItems.filter(
      (item) =>
        filter === "All" ||
        item.status === filter
    );

  const visibleIds = rows.map(
    (item) => item.activity.id
  );

  const selectedIds =
    selected.filter(
      (id) => visibleIds.includes(id)
    );

  const allSelected =
    rows.length > 0 &&
    selectedIds.length === rows.length;

  function changeFilter(value: Filter) {
    setFilter(value);
    setSelected([]);
  }

  function toggleAll() {
    setSelected(
      allSelected
        ? []
        : visibleIds
    );
  }

  function toggleItem(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter(
            (item) => item !== id
          )
        : [...current, id]
    );
  }

  async function notify(
    assignmentIds: string[]
  ) {
    if (notificationLock.current) {
      return;
    }

    const validIds = [
      ...new Set(assignmentIds),
    ].filter((id) =>
      incompleteItems.some(
        (item) =>
          item.activity.id === id
      )
    );

    if (!validIds.length) {
      return;
    }

    notificationLock.current = true;
    setNotifying(true);
    setError("");
    setMessage("");

    try {
      await onNotify(
        pupil.id,
        validIds
      );

      setSelected([]);

      setMessage(
        `Reminder request completed for ${validIds.length} activities.`
      );
    } catch {
      setError(
        "Unable to send reminders. Please try again."
      );
    } finally {
      notificationLock.current = false;
      setNotifying(false);
    }
  }

  function prepareWhatsApp() {
    if (!incompleteItems.length) {
      return;
    }

    const items =
      selectedIds.length > 0
        ? rows.filter((item) =>
            selectedIds.includes(
              item.activity.id
            )
          )
        : incompleteItems;

    const lines = [
      "Dear Parent,",
      "",
      `${pupil.name} has ${items.length} incomplete activities.`,
      "",
      `Class: ${className}`,
      `Academic Year: ${year}`,
      "",

      ...items.map(
        (item, index) =>
          `${index + 1}. ${item.activity.code} — ${item.activity.subjectName} — ${item.activity.activityType}`
      ),

      "",
      "Kindly encourage your child to complete the activities.",
      "",
      "Thank you.",
    ];

    setWhatsappMessage(
      lines.join("\n")
    );

    setError("");
    setWhatsappOpen(true);
  }

  function openWhatsApp() {
    const phone =
      parentContact.replace(
        /\D/g,
        ""
      );

    if (
      !/^[1-9]\d{7,14}$/.test(phone)
    ) {
      setError(
        "A valid authorized parent contact with country code is required."
      );

      return;
    }

    if (!whatsappMessage.trim()) {
      setError(
        "Enter a message."
      );

      return;
    }

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(
        whatsappMessage
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function renderRow(
    item: PupilWorkItem,
    index: number
  ) {
    return (
      <tr key={item.activity.id}>
        <td>{index + 1}</td>

        <td>
          <button
            type="button"
            className="code-button"
            onClick={() => onView(item)}
          >
            {item.activity.code}
          </button>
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
          <input
            type="checkbox"
            aria-label={`Select ${item.activity.code}`}
            checked={selectedIds.includes(
              item.activity.id
            )}
            onChange={() =>
              toggleItem(
                item.activity.id
              )
            }
            disabled={notifying}
          />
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
          <button
            type="button"
            className="notify-button"
            disabled={notifying}
            onClick={() =>
              notify([
                item.activity.id,
              ])
            }
          >
            Notify ({item.reminderCount})
          </button>
        </td>
      </tr>
    );
  }

  return (
    <section className="incomplete-page">
      <div>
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

      <h1>INCOMPLETE WORK</h1>

      <div className="status-grid">
        {statusOptions.map((item) => (
          <button
            key={item.name}
            type="button"
            className="status-card"
            aria-pressed={
              filter === item.name
            }
            style={{
              background: item.color,

              borderColor:
                filter === item.name
                  ? "#fbbf24"
                  : item.border,
            }}
            onClick={() =>
              changeFilter(item.name)
            }
          >
            <span>{item.name}</span>

            <strong>
              {
                filteredItems.filter(
                  (work) =>
                    work.status ===
                    item.name
                ).length
              }
            </strong>
          </button>
        ))}
      </div>

      <div className="filter-grid">
        <div className="field">
          <label htmlFor="incomplete-subject">
            Subject
          </label>

          <select
            id="incomplete-subject"
            value={subject}
            onChange={(event) => {
              setSubject(
                event.target.value
              );
              setSelected([]);
            }}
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
          <label htmlFor="incomplete-type">
            Activity Type
          </label>

          <select
            id="incomplete-type"
            value={activityType}
            onChange={(event) => {
              setActivityType(
                event.target.value
              );
              setSelected([]);
            }}
          >
            <option value="">All</option>
            <option>Worksheet</option>
            <option>Quiz Test</option>
            <option>Mini Quiz</option>
          </select>
        </div>
      </div>

      <div className="action-row">
        <button
          type="button"
          className={
            filter === "All"
              ? "purple-button"
              : "outline-button"
          }
          onClick={() =>
            changeFilter("All")
          }
        >
          All Incomplete
          {" "}
          ({filteredItems.length})
        </button>

        <button
          type="button"
          className="purple-button"
          disabled={
            notifying ||
            !selectedIds.length
          }
          onClick={() =>
            notify(selectedIds)
          }
        >
          {notifying
            ? "Sending..."
            : `Notify Selected (${selectedIds.length})`}
        </button>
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

              <th>
                <label className="select-all">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    disabled={
                      !rows.length ||
                      notifying
                    }
                    onChange={toggleAll}
                  />
                  All
                </label>
              </th>

              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map(renderRow)}

            {!rows.length && (
              <tr>
                <td
                  colSpan={8}
                  className="empty"
                >
                  No incomplete activities.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Total Incomplete: {rows.length}
      </div>

      <div className="parent-action">
        <button
          type="button"
          className="green-button"
          disabled={!incompleteItems.length}
          onClick={prepareWhatsApp}
        >
          WhatsApp Parent
        </button>
      </div>

      {message && (
        <p
          className="success-message"
          role="status"
        >
          {message}
        </p>
      )}

      {error && !whatsappOpen && (
        <p
          className="error-message"
          role="alert"
        >
          {error}
        </p>
      )}

      {whatsappOpen && (
        <div className="modal-overlay">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="WhatsApp Parent"
          >
            <div className="modal-heading">
              WHATSAPP PARENT
            </div>

            <div className="modal-content">
              <div className="field">
                <label>Parent Contact</label>

                <div className="contact-box">
                  {parentContact ||
                    "No parent contact available"}
                </div>
              </div>

              <div className="field">
                <label htmlFor="parent-message">
                  Message
                </label>

                <textarea
                  id="parent-message"
                  rows={12}
                  dir="auto"
                  value={whatsappMessage}
                  onChange={(event) =>
                    setWhatsappMessage(
                      event.target.value
                    )
                  }
                />
              </div>

              {error && (
                <p
                  className="error-message"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    setWhatsappOpen(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="green-button"
                  onClick={openWhatsApp}
                >
                  Open WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .incomplete-page {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        h1,
        h2,
        p {
          margin: 0;
        }

        h1 {
          text-align: center;
          font-size: 24px;
          color: #30145e;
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

        .status-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .status-card {
          min-width: 0;
          padding: 18px 8px;
          border: 2px solid;
          border-radius: 9px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }

        .status-card span {
          font-size: 14px;
        }

        .status-card strong {
          font-size: 28px;
          font-weight: 700;
        }

        .status-card[aria-pressed="true"] {
          outline: 2px solid #fbbf24;
          outline-offset: 2px;
        }

        .filter-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 14px;
          padding: 15px;
          border: 1px solid #94a3b8;
          border-radius: 8px;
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

        textarea {
          resize: vertical;
        }

        .action-row {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 900px;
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

        .standard-cell {
          min-width: 140px;
          text-align: start;
          white-space: pre-wrap;
          line-height: 1.5;
        }

        .code-button {
          padding: 0;
          border: none;
          background: transparent;
          color: #4c1d95;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .code-button:hover {
          text-decoration: underline;
        }

        .select-all {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #ffffff;
          font-size: 12px;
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
          white-space: nowrap;
        }

        .outline-button,
        .notify-button,
        .purple-button,
        .green-button {
          padding: 10px 15px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .outline-button,
        .notify-button {
          border: 1px solid #7c3aed;
          background: #ffffff;
          color: #4c1d95;
        }

        .notify-button {
          white-space: nowrap;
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
        input:focus-visible,
        select:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        .table-footer {
          text-align: end;
          color: #475569;
          font-size: 13px;
          font-weight: 600;
        }

        .parent-action {
          display: flex;
          justify-content: center;
        }

        .empty {
          padding: 25px;
          color: #64748b;
        }

        .success-message {
          text-align: center;
          color: #15803d;
          font-size: 13px;
        }

        .error-message {
          text-align: center;
          color: #b91c1c;
          font-size: 13px;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          padding: 16px;
          background: rgba(15, 23, 42, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal {
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border-radius: 12px;
          border: 2px solid #a78bfa;
        }

        .modal-heading {
          padding: 18px;
          background: #4c1d95;
          color: #ffffff;
          font-size: 17px;
          font-weight: 700;
          text-align: center;
        }

        .modal-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .contact-box {
          padding: 12px;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          background: #f8fafc;
          font-size: 14px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
        }

        @media (max-width: 600px) {
          .incomplete-page {
            padding: 12px;
          }

          .status-grid {
            gap: 7px;
          }

          .status-card span {
            font-size: 11px;
          }

          .status-card strong {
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
