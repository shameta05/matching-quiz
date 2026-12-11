
"use client";

import { useState, useRef } from "react";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

import {
  formatWorkDate,
} from "./AllWork";

export type PupilNotification = {
  id: string;
  pupilId: string;
  year: number;
  className: string;

  title: string;
  message: string;

  urgent: boolean;

  createdAt: string;
  lastSentAt: string;
  readAt: string | null;

  reminderCount: number;

  assignmentId?: string;
};

type Props = {
  year: number;
  className: string;
  pupil: ClassPupil;

  notifications: PupilNotification[];

  onSend: (
    notification: PupilNotification
  ) => Promise<void> | void;

  onRemind: (
    notificationId: string
  ) => Promise<void> | void;

  onBack: () => void;
};

type Filter =
  | "All"
  | "Unread"
  | "Urgent";

export default function Notifications({
  year,
  className,
  pupil,
  notifications,
  onSend,
  onRemind,
  onBack,
}: Props) {
  const [filter, setFilter] =
    useState<Filter>("All");

  const [compose, setCompose] =
    useState(false);

  const [title, setTitle] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [urgent, setUrgent] =
    useState(false);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const actionLock = useRef(false);

  const pupilNotifications =
    notifications
      .filter(
        (item) =>
          item.pupilId === pupil.id &&
          item.year === year &&
          item.className === className
      )
      .sort(
        (a, b) =>
          new Date(b.lastSentAt).getTime() -
          new Date(a.lastSentAt).getTime()
      );

  const unreadCount =
    pupilNotifications.filter(
      (item) => !item.readAt
    ).length;

  const urgentCount =
    pupilNotifications.filter(
      (item) => item.urgent
    ).length;

  const rows =
    pupilNotifications.filter(
      (item) =>
        filter === "All" ||
        (
          filter === "Unread" &&
          !item.readAt
        ) ||
        (
          filter === "Urgent" &&
          item.urgent
        )
    );

  const cards: {
    name: Filter;
    label: string;
    count: number;
    color: string;
    border: string;
  }[] = [
    {
      name: "All",
      label: "Total",
      count: pupilNotifications.length,
      color: "#173b79",
      border: "#60a5fa",
    },
    {
      name: "Unread",
      label: "Unread",
      count: unreadCount,
      color: "#4c1d95",
      border: "#a78bfa",
    },
    {
      name: "Urgent",
      label: "Urgent",
      count: urgentCount,
      color: "#991b1b",
      border: "#f87171",
    },
  ];

  function resetForm() {
    setTitle("");
    setMessage("");
    setUrgent(false);
    setCompose(false);
    setError("");
  }

  function cancelCompose() {
    if (busy) return;

    if (
      (title.trim() || message.trim()) &&
      !window.confirm(
        "Discard this notification?"
      )
    ) {
      return;
    }

    resetForm();
  }

  async function sendNotification() {
    if (actionLock.current) return;

    setError("");
    setSuccess("");

    if (pupil.joiningStatus !== "Joined") {
      setError(
        "The pupil must join the class first."
      );

      return;
    }

    if (!title.trim() || !message.trim()) {
      setError(
        "Enter a title and message."
      );

      return;
    }

    actionLock.current = true;
    setBusy(true);

    try {
      const now =
        new Date().toISOString();

      const notification:
        PupilNotification = {
          id: crypto.randomUUID(),

          pupilId: pupil.id,
          year,
          className,

          title: title.trim(),
          message: message.trim(),

          urgent,

          createdAt: now,
          lastSentAt: now,
          readAt: null,

          reminderCount: 0,
        };

      await onSend(notification);

      resetForm();
      setFilter("All");

      setSuccess(
        "Notification saved successfully."
      );
    } catch {
      setError(
        "Unable to send notification. Please try again."
      );
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  async function remind(
    notificationId: string
  ) {
    if (actionLock.current) return;

    setError("");
    setSuccess("");

    if (pupil.joiningStatus !== "Joined") {
      setError(
        "The pupil must join the class first."
      );

      return;
    }

    const notification =
      pupilNotifications.find(
        (item) =>
          item.id === notificationId
      );

    if (!notification) return;

    actionLock.current = true;
    setBusy(true);

    try {
      await onRemind(notificationId);

      setSuccess(
        "Reminder request completed."
      );
    } catch {
      setError(
        "Unable to send reminder. Please try again."
      );
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="notifications-page">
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

      <h1>NOTIFICATIONS</h1>

      <div className="summary-grid">
        {cards.map((card) => (
          <button
            key={card.name}
            type="button"
            className="summary-card"
            aria-pressed={
              filter === card.name
            }
            style={{
              background: card.color,
              borderColor: card.border,
            }}
            onClick={() =>
              setFilter(card.name)
            }
          >
            <span>{card.label}</span>

            <strong>
              {card.count}
            </strong>
          </button>
        ))}
      </div>

      <div className="action-row">
        <button
          type="button"
          className="purple-button"
          disabled={
            compose ||
            busy ||
            pupil.joiningStatus !== "Joined"
          }
          onClick={() => {
            setCompose(true);
            setError("");
            setSuccess("");
          }}
        >
          + New Notification
        </button>
      </div>

      {pupil.joiningStatus !== "Joined" && (
        <p className="empty">
          The pupil must join the class
          before receiving notifications.
        </p>
      )}

      {compose && (
        <div className="compose-panel">
          <div className="panel-heading">
            NEW NOTIFICATION
          </div>

          <div className="compose-content">
            <div className="field">
              <label htmlFor="notification-title">
                Title
              </label>

              <input
                id="notification-title"
                type="text"
                dir="auto"
                value={title}
                maxLength={200}
                disabled={busy}
                placeholder="Notification title"
                onChange={(event) =>
                  setTitle(
                    event.target.value
                  )
                }
              />
            </div>

            <div className="field">
              <label htmlFor="notification-message">
                Message
              </label>

              <textarea
                id="notification-message"
                rows={5}
                dir="auto"
                maxLength={3000}
                value={message}
                disabled={busy}
                placeholder="Enter message"
                onChange={(event) =>
                  setMessage(
                    event.target.value
                  )
                }
              />
            </div>

            <label className="urgent-checkbox">
              <input
                type="checkbox"
                checked={urgent}
                disabled={busy}
                onChange={(event) =>
                  setUrgent(
                    event.target.checked
                  )
                }
              />

              Mark as Urgent
            </label>

            {urgent && (
              <div className="urgent-preview">
                URGENT
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="outline-button"
                disabled={busy}
                onClick={cancelCompose}
              >
                Cancel
              </button>

              <button
                type="button"
                className="green-button"
                disabled={
                  busy ||
                  !title.trim() ||
                  !message.trim()
                }
                onClick={sendNotification}
              >
                {busy
                  ? "Sending..."
                  : "Send Notification"}
              </button>
            </div>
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

      <h3>Notification History</h3>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Notification</th>
              <th>Priority</th>
              <th>Date &amp; Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>

                <td className="message-cell">
                  <strong dir="auto">
                    {item.title}
                  </strong>

                  <p
                    className="message-text"
                    dir="auto"
                  >
                    {item.message}
                  </p>
                </td>

                <td>
                  {item.urgent ? (
                    <span
                      className={
                        !item.readAt
                          ? "urgent-label blink"
                          : "urgent-label"
                      }
                    >
                      URGENT
                    </span>
                  ) : (
                    <span className="normal-label">
                      Normal
                    </span>
                  )}
                </td>

                <td className="date-cell">
                  {formatWorkDate(
                    item.lastSentAt
                  )}
                </td>

                <td>
                  {item.readAt ? (
                    <span
                      className="read-label"
                      title={formatWorkDate(
                        item.readAt
                      )}
                    >
                      Read
                    </span>
                  ) : (
                    <span className="new-label">
                      NEW
                    </span>
                  )}
                </td>

                <td>
                  <button
                    type="button"
                    className="outline-button"
                    disabled={
                      busy ||
                      pupil.joiningStatus !==
                        "Joined"
                    }
                    onClick={() =>
                      remind(item.id)
                    }
                  >
                    Remind
                    {" "}
                    ({item.reminderCount})
                  </button>
                </td>
              </tr>
            ))}

            {!rows.length && (
              <tr>
                <td
                  colSpan={6}
                  className="empty"
                >
                  No notifications.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Total Notifications: {rows.length}
      </div>

      <style jsx>{`
        .notifications-page {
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
        h3,
        p {
          margin: 0;
        }

        h1 {
          color: #30145e;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        h3 {
          color: #30145e;
          font-size: 17px;
          font-weight: 700;
        }

        .pupil-heading {
          padding: 24px;
          background: #173b79;
          border: 2px solid #60a5fa;
          border-radius: 12px;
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
          border: 2px solid;
          border-radius: 9px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }

        .summary-card span {
          font-size: 14px;
        }

        .summary-card strong {
          font-size: 28px;
        }

        .summary-card[aria-pressed="true"] {
          outline: 2px solid #fbbf24;
          outline-offset: 2px;
        }

        .action-row {
          display: flex;
          justify-content: flex-end;
        }

        .compose-panel {
          border: 2px solid #4c1d95;
          border-radius: 10px;
          overflow: hidden;
        }

        .panel-heading {
          padding: 15px;
          background: #4c1d95;
          color: #ffffff;
          font-size: 16px;
          font-weight: 700;
          text-align: center;
        }

        .compose-content {
          padding: 18px;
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

        input[type="text"],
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

        .urgent-checkbox {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #b91c1c;
          cursor: pointer;
        }

        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: #b91c1c;
        }

        .urgent-preview {
          padding: 10px;
          background: #991b1b;
          color: #ffffff;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 700;
          text-align: center;
          animation: urgent-pulse 2s
            ease-in-out infinite;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 800px;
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

        .message-cell {
          min-width: 220px;
          text-align: start;
        }

        .message-cell strong {
          display: block;
          color: #30145e;
          margin-bottom: 7px;
        }

        .message-text {
          color: #475569;
          white-space: pre-wrap;
          line-height: 1.6;
          font-size: 13px;
        }

        .urgent-label,
        .new-label {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .urgent-label {
          background: #991b1b;
          color: #ffffff;
        }

        .new-label {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #f59e0b;
        }

        .blink {
          animation: urgent-pulse 2s
            ease-in-out infinite;
        }

        @keyframes urgent-pulse {
          0%, 100% {
            box-shadow:
              0 0 0 0 rgba(220,38,38,0);
          }

          50% {
            box-shadow:
              0 0 0 4px rgba(220,38,38,0.35);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .blink,
          .urgent-preview {
            animation: none;
          }
        }

        .normal-label {
          color: #64748b;
        }

        .read-label {
          color: #15803d;
          font-weight: 600;
        }

        .date-cell {
          min-width: 120px;
          font-size: 12px;
        }

        .outline-button,
        .purple-button,
        .green-button {
          padding: 10px 15px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .outline-button {
          border: 1px solid #7c3aed;
          background: #ffffff;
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
        input:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        .empty {
          padding: 20px;
          text-align: center;
          color: #64748b;
          font-size: 13px;
        }

        .error,
        .success {
          text-align: center;
          font-size: 13px;
          font-weight: 600;
        }

        .error {
          color: #b91c1c;
        }

        .success {
          color: #15803d;
        }

        .table-footer {
          text-align: end;
          color: #475569;
          font-size: 13px;
          font-weight: 600;
        }

        @media (max-width: 600px) {
          .notifications-page {
            padding: 12px;
          }

          .summary-grid {
            gap: 7px;
          }

          .summary-card span {
            font-size: 12px;
          }

          .summary-card strong {
            font-size: 22px;
          }
        }
      `}</style>
    </section>
  );
}
