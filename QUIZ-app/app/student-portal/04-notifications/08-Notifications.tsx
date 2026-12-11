
"use client";

import { useState, useEffect, type CSSProperties } from "react";

import { getPupilJoiningRequests, subscribeToJoiningRequests, markJoiningRequestAsRead, respondToJoiningRequest, type JoiningRequest } from "../../shared/JoiningRequestStorage";

type TargetPage =
  | "worksheet"
  | "test"
  | "quiz"
  | "worksheet-result"
  | "test-result"
  | "quiz-result";

export type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  teacher: string;
  date: string;
  icon: string;
  color: string;
  read: boolean;
  target?: TargetPage;
  urgent?: boolean;
  reminderCount?: number;
  resolved?: boolean;
  joining?: JoiningRequest;
};

type Props = {
  pupilCode?: string;
  feed: ReturnType<typeof useStudentNotifications>;
  openId?: string;
  onOpened?: () => void;
  onNavigate?: (page: TargetPage) => void;
};

const initialNotifications: Notification[] = [
  {
    id: "N001",
    type: "Assignment",
    title: "New Worksheet Assigned",
    message:
      "English – My Family has been assigned to you. Submit by 10 Dec 2026.",
    teacher: "Teacher Saraswathy",
    date: "7 Dec 2026, 9:00 AM",
    icon: "📄",
    color: "#eee5ff",
    read: false,
    target: "worksheet",
  },
  {
    id: "N002",
    type: "Assignment",
    title: "New Test Assigned",
    message:
      "Mathematics – Addition is now available.",
    teacher: "Teacher Kumar",
    date: "7 Dec 2026, 9:30 AM",
    icon: "📝",
    color: "#e1efff",
    read: false,
    target: "test",
  },
  {
    id: "N003",
    type: "Assignment",
    title: "New Mini Quiz Assigned",
    message:
      "Complete the Balloon Pop game – My Family.",
    teacher: "Teacher Saraswathy",
    date: "7 Dec 2026, 10:00 AM",
    icon: "🎮",
    color: "#eee5ff",
    read: false,
    target: "quiz",
  },
  {
    id: "N004",
    type: "Result",
    title: "Worksheet Result Released",
    message:
      "Your English worksheet has been marked. You scored 16/20.",
    teacher: "Teacher Saraswathy",
    date: "7 Dec 2026, 10:30 AM",
    icon: "📊",
    color: "#e0f5e9",
    read: false,
    target: "worksheet-result",
  },
  {
    id: "N005",
    type: "Result",
    title: "Test Result Released",
    message:
      "Your Mathematics test result is available.",
    teacher: "Teacher Kumar",
    date: "7 Dec 2026, 11:00 AM",
    icon: "🏆",
    color: "#e0f5e9",
    read: true,
    target: "test-result",
  },
  {
    id: "N006",
    type: "Result",
    title: "Mini Quiz Result Released",
    message:
      "You scored 18/20 in the Balloon Pop game.",
    teacher: "Teacher Saraswathy",
    date: "7 Dec 2026, 11:15 AM",
    icon: "⭐",
    color: "#fff0d9",
    read: true,
    target: "quiz-result",
  },
  {
    id: "N007",
    urgent: true,
    reminderCount: 3,
    type: "Reminder",
    title: "Submission Reminder",
    message:
      "Please complete your Science test before the deadline.",
    teacher: "Teacher Priya",
    date: "7 Dec 2026, 11:30 AM",
    icon: "⏰",
    color: "#fff0d9",
    read: false,
    target: "test",
  },
  {
    id: "N008",
    type: "Message",
    title: "Message from Teacher",
    message:
      "Please revise your English vocabulary before the next lesson.",
    teacher: "Teacher Saraswathy",
    date: "7 Dec 2026, 12:00 PM",
    icon: "💬",
    color: "#e1efff",
    read: true,
  },
  {
    id: "N009",
    type: "Update",
    title: "Deadline Extended",
    message:
      "The submission deadline for Bahasa Melayu worksheet has been extended to 15 Dec 2026.",
    teacher: "Teacher Devi",
    date: "7 Dec 2026, 12:15 PM",
    icon: "📅",
    color: "#fff0d9",
    read: false,
    target: "worksheet",
  },
  {
    id: "N010",
    type: "Update",
    title: "Test Reset Approved",
    message:
      "Your teacher has allowed you to attempt the Mathematics test again.",
    teacher: "Teacher Kumar",
    date: "7 Dec 2026, 12:30 PM",
    icon: "🔄",
    color: "#e0f5e9",
    read: false,
    target: "test",
  },
];

export function useStudentNotifications(pupilCode: string) {
  const [sampleNotifications, setNotifications] = useState(initialNotifications);
  const [requests, setRequests] = useState<JoiningRequest[]>([]);
  const [requestError, setRequestError] = useState("");
  useEffect(() => {
    const refresh = () => {
      try { setRequests(getPupilJoiningRequests(pupilCode)); setRequestError(""); }
      catch (error) { setRequestError(error instanceof Error ? error.message : "Unable to load requests."); }
    };
    const unsubscribe = subscribeToJoiningRequests(refresh);
    refresh();
    return unsubscribe;
  }, [pupilCode]);
  const joiningNotifications: Notification[] = requests.map(request => ({
    id: `joining-${request.id}`, type: "Joining Request", title: "Class Joining Request",
    message: `Invitation to join ${request.subjectName || "Not specified"} — ${request.className} (${request.academicYear}). Status: ${request.status}.`,
    teacher: request.teacherName, date: new Date(request.lastSentAt).toLocaleString("en-MY"),
    icon: "🏫", color: "#eee5ff", read: request.read, joining: request,
  }));
  const notifications = [...joiningNotifications, ...sampleNotifications].sort((a,b) => {
    const time = (n: Notification) => n.joining ? Date.parse(n.joining.lastSentAt) : Date.parse(n.date);
    return (time(b) || 0) - (time(a) || 0);
  });
  return { notifications, joiningNotifications, requests, requestError, setRequestError, setNotifications };
}

export default function Notifications({ onNavigate, pupilCode = "EDU-DEMO-001", feed, openId, onOpened }: Props) {
  const { notifications, joiningNotifications, requests, requestError, setRequestError, setNotifications } = feed;
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Notification | null>(null);
  const activeRequest = selected?.joining ? requests.find(r => r.id === selected.joining?.id) : undefined;
  function answerRequest(response: "Joined" | "Declined") {
    if (!activeRequest) return;
    try { respondToJoiningRequest(activeRequest.id, pupilCode, response); setSelected(null); setRequestError(""); }
    catch (error) { setRequestError(error instanceof Error ? error.message : "Unable to respond."); }
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  function markAsRead(id: string) {
    const request = joiningNotifications.find(n => n.id === id)?.joining;
    if (request) { try { markJoiningRequestAsRead(request.id, pupilCode); } catch (error) { setRequestError(String(error)); } return; }
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  }

  function markAllAsRead() {
    try { requests.filter(r => !r.read).forEach(r => markJoiningRequestAsRead(r.id, pupilCode)); } catch (error) { setRequestError(String(error)); }
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  }

  function openNotification(item: Notification) {
    markAsRead(item.id);
    setSelected({ ...item, read: true });
  }

  useEffect(() => {
    if (!openId) return;
    const item = notifications.find(n => n.id === openId);
    if (!item) return;
    setFilter("All");
    openNotification(item);
    onOpened?.();
  }, [openId, notifications]);

  const urgentCount = notifications.filter(n => n.urgent && !n.resolved).length;
  const reminderCount = notifications.filter(n => n.type === "Reminder" && !n.resolved).length;
  function palette(item: Notification) {
    const ink = item.urgent && !item.resolved ? "#b91c1c" : item.type === "Reminder" ? "#92400e" : item.type === "Result" ? "#166534" : item.type === "Message" ? "#155e75" : item.type === "Update" ? "#9d174d" : item.target === "test" ? "#075985" : item.target === "quiz" ? "#9d174d" : "#5b21b6";
    return { "--ink": ink, "--tint": item.urgent && !item.resolved ? "#fef2f2" : item.color } as CSSProperties;
  }
  const filtered = notifications.filter((item) => {
    if (filter === "All") return true;
    if (filter === "Unread" || filter === "New") return !item.read;
    if (filter === "Urgent") return !!item.urgent && !item.resolved;
    return item.type === filter;
  }).sort((a,b) => Number(!!b.urgent && !b.resolved) - Number(!!a.urgent && !a.resolved));

  return (
    <div className="notification-page">
      {requestError && <p role="alert" style={{color:"#b91c1c"}}>{requestError}</p>}
      <div className="page-heading">
        <div>
          <h1>
            Notifications
            {unreadCount > 0 && (
              <span className="heading-count">
                {unreadCount}
              </span>
            )}
          </h1>

          <p>Student Portal / Notifications</p>
        </div>

        <button
          className="mark-all-button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          ✓ Mark All as Read
        </button>
      </div>

      <div className="summary-grid">
        {[{label:"Unread",count:unreadCount,color:"#5b21b6",filter:"Unread"},{label:"New",count:unreadCount,color:"#166534",filter:"New"},{label:"Urgent",count:urgentCount,color:"#b91c1c",filter:"Urgent"},{label:"Reminders",count:reminderCount,color:"#92400e",filter:"Reminder"}].map(stat => (
          <button key={stat.label} className="summary-card" style={{background:stat.color}} onClick={() => setFilter(stat.filter)}><strong>{stat.count}</strong><span>{stat.label}</span></button>
        ))}
      </div>
      <div className="notification-box">
        <div className="filter-bar">
          {[
            { label: "All", color: "#4c1d95", icon: "▦" },
            { label: "Unread", color: "#1d4ed8", icon: "✉" },
            { label: "New", color: "#166534", icon: "✦" },
            { label: "Urgent", color: "#b91c1c", icon: "⚠" },
            { label: "Joining Request", color: "#7e22ce", icon: "🏫" },
            { label: "Assignment", color: "#0f766e", icon: "📋" },
            { label: "Result", color: "#15803d", icon: "📊" },
            { label: "Reminder", color: "#9a3412", icon: "⏰" },
            { label: "Message", color: "#be185d", icon: "💬" },
            { label: "Update", color: "#374151", icon: "↻" },
          ].map(({ label, color, icon }) => (
            <button
              key={label}
              type="button"
              className={`filter-button ${filter === label ? "active" : ""}`}
              style={{ "--filter-color": color } as CSSProperties}
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              <span className="filter-icon" aria-hidden="true">{icon}</span>
              <span>{label}{label === "Unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}</span>
            </button>
          ))}
        </div>

        <div className="notification-list">
          {filtered.map((item) => (
            <button
              key={item.id}
              style={palette(item)}
              className={`notification-row ${
                !item.read ? "unread" : ""
              }`}
              onClick={() =>
                openNotification(item)
              }
            >
              <div
                className="notification-icon"
                style={{
                  background: item.color,
                }}
              >
                {item.icon}
              </div>

              <div className="notification-content">
                <div className="title-row">
                  <h3>{item.title}</h3>
                  {item.urgent && !item.resolved && <span className="urgent-label">URGENT</span>}
                  {item.reminderCount != null && <span className="reminder-label">Reminder {item.reminderCount}</span>}

                  {!item.read && (
                    <span className="new-label">NEW</span>
                  )}
                </div>

                <p className="message">
                  {item.message}
                </p>

                <div className="meta-row">
                  <span>{item.teacher}</span>
                  <span>•</span>
                  <span>{item.date}</span>
                </div>
              </div>

              <div className="right-section">
                <span className="type-label">
                  {item.type}
                </span>

                <span className="arrow">›</span>
              </div>
            </button>
          ))}

          {filtered.length === 0 && (
            <div className="empty-state">
              <div>🔔</div>
              <h3>No Notifications</h3>
              <p>You are all caught up.</p>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal"
            style={palette(selected)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button"
              aria-label="Close notification"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <div
              className="modal-icon"
              style={{
                background: selected.color,
              }}
            >
              {selected.icon}
            </div>

            <h2 id="notification-title">
              {selected.title}
            </h2>

            <span className="type-label">
              {selected.type}
            </span>

            {selected.urgent && !selected.resolved && <span className="urgent-label">URGENT</span>}
            {selected.reminderCount != null && <span className="reminder-label">Reminder {selected.reminderCount}</span>}
            <div className="modal-message">
              {selected.message}
            </div>

            <div className="detail-row">
              <span>{selected.joining ? "Teacher Name" : "From"}</span>
              <strong>{selected.teacher}</strong>
            </div>

            <div className="detail-row">
              <span>Date</span>
              <strong>{selected.date}</strong>
            </div>

            {selected.joining && (
              <>
                <div className="detail-row"><span>Subject</span><strong>{selected.joining.subjectName || "Not specified"}</strong></div>
                <div className="detail-row"><span>Pupil Name</span><strong>{selected.joining.pupilName}</strong></div>
                <div className="detail-row"><span>Pupil Code</span><strong>{selected.joining.pupilCode}</strong></div>
                <div className="detail-row"><span>School</span><strong>{selected.joining.schoolName}</strong></div>
                <div className="detail-row"><span>Academic Year</span><strong>{selected.joining.academicYear}</strong></div>
                <div className="detail-row"><span>Class</span><strong>{selected.joining.className}</strong></div>
                <div className="detail-row"><span>Status</span><strong>{activeRequest?.status ?? "Unavailable"}</strong></div>
                {activeRequest?.status === "Pending" && <>
                  <button className="open-button" style={{background:"#166534",borderColor:"#166534"}} onClick={() => answerRequest("Joined")}>Accept &amp; Join</button>
                  <button className="secondary-button" style={{color:"#b91c1c",borderColor:"#b91c1c"}} onClick={() => answerRequest("Declined")}>Decline</button>
                </>}
                {requestError && <p role="alert">{requestError}</p>}
              </>
            )}
            {selected.target && onNavigate && (
              <button
                className="open-button"
                onClick={() => {
                  const target = selected.target;
                  setSelected(null);

                  if (target) {
                    onNavigate(target);
                  }
                }}
              >
                {selected.type === "Result"
                  ? "View Result"
                  : "Open Activity"}
              </button>
            )}

            <button
              className="secondary-button"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .notification-page {
          width: 100%;
          font-family: Arial, sans-serif;
          color: #29243b;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 24px;
        }

        .page-heading h1 {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 26px;
          margin: 0 0 8px;
        }

        .page-heading p {
          font-size: 13px;
          color: #8b849b;
          margin: 0;
        }

        .heading-count {
          background: #dc2626;
          color: white;
          min-width: 24px;
          height: 24px;
          padding: 0 5px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          box-sizing: border-box;
        }

        .mark-all-button {
          background: #f0eaff;
          color: #7045e8;
          border: 1px solid #ddd0fa;
          border-radius: 7px;
          padding: 11px 16px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .mark-all-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .notification-box {
          background: white;
          border: 1px solid #e7e3ee;
          border-radius: 12px;
          overflow: hidden;
        }

        .filter-bar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          padding: 18px;
          border-bottom: 1px solid #e7e3ee;
        }

        .filter-button {
          display: flex;
          align-items: center;
          gap: 6px;
          border: none;
          background: #f5f3f9;
          color: #777184;
          border-radius: 6px;
          padding: 10px 14px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .filter-button.active {
          background: #7045e8;
          color: white;
        }

        .filter-count {
          background: #dc2626;
          color: white;
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 10px;
        }

        .notification-row {
          display: flex;
          align-items: center;
          gap: 16px;
          width: 100%;
          background: white;
          border: none;
          border-bottom: 1px solid #eeeaf4;
          padding: 22px 20px;
          text-align: left;
          color: #29243b;
          cursor: pointer;
          box-sizing: border-box;
        }

        .notification-row:last-child {
          border-bottom: none;
        }

        .notification-row.unread {
          background: #f8f5ff;
          box-shadow: inset 3px 0 #7045e8;
        }

        .notification-row:hover {
          background: #f1ebff;
        }

        .notification-icon {
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 25px;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .title-row h3 {
          font-size: 15px;
          margin: 0;
          font-weight: 700;
        }

        .unread-dot {
          width: 8px;
          height: 8px;
          background: #7045e8;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .message {
          color: #625b70;
          font-size: 13px;
          line-height: 1.6;
          margin: 8px 0;
        }

        .meta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 11px;
          color: #8b849b;
        }

        .right-section {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .type-label {
          display: inline-block;
          background: #f0eaff;
          color: #7045e8;
          padding: 6px 10px;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 600;
        }

        .arrow {
          font-size: 26px;
          color: #a39ab5;
        }

        .empty-state {
          padding: 70px 20px;
          text-align: center;
          color: #8b849b;
        }

        .empty-state div {
          font-size: 45px;
        }

        .empty-state h3 {
          color: #29243b;
          font-size: 18px;
        }

        .empty-state p {
          font-size: 13px;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(25, 15, 45, 0.45);
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal {
          position: relative;
          background: white;
          width: 100%;
          max-width: 480px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 15px;
          padding: 30px;
          box-sizing: border-box;
          box-shadow: 0 15px 50px
            rgba(0, 0, 0, 0.15);
        }

        .close-button {
          position: absolute;
          top: 12px;
          right: 15px;
          background: transparent;
          border: none;
          font-size: 27px;
          color: #777184;
          cursor: pointer;
        }

        .modal-icon {
          width: 65px;
          height: 65px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          font-size: 32px;
          margin-bottom: 20px;
        }

        .modal h2 {
          font-size: 22px;
          margin: 0 0 12px;
        }

        .modal-message {
          background: #f8f6fc;
          border-radius: 8px;
          padding: 18px;
          font-size: 14px;
          line-height: 1.7;
          color: #625b70;
          margin: 20px 0;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          font-size: 13px;
          padding: 12px 0;
          border-bottom: 1px solid #eeeaf4;
        }

        .detail-row span {
          color: #777184;
        }

        .detail-row strong {
          text-align: right;
        }

        .open-button,
        .secondary-button {
          width: 100%;
          border-radius: 7px;
          padding: 13px 15px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 15px;
        }

        .open-button {
          background: #7045e8;
          color: white;
          border: 1px solid #7045e8;
        }

        .secondary-button {
          background: white;
          color: #7045e8;
          border: 1px solid #7045e8;
        }

        @media (max-width: 750px) {
          .notification-row {
            padding: 15px 12px;
            gap: 10px;
          }

          .notification-icon {
            width: 40px;
            height: 40px;
            font-size: 20px;
          }

          .right-section {
            display: none;
          }

          .filter-bar {
            padding: 12px;
          }

          .filter-button {
            padding: 8px 10px;
          }
        }
      
        .page-heading {background:linear-gradient(120deg,#321568,#5b21b6,#7045e8);border:2px solid #45208b;border-radius:14px;padding:24px;color:white;box-shadow:0 4px 12px #45208b26;}
        .page-heading p {color:#e9ddff;}
        .mark-all-button {background:white;color:#45208b;}
        .summary-grid {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:22px;}
        .summary-card {border:0;border-radius:12px;color:white;padding:18px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;}
        .summary-card strong {font-size:28px;} .summary-card span {font-size:13px;}
        .notification-box {background:transparent;border:0;overflow:visible;}
        .filter-bar {background:white;border:1px solid #ddd5eb;border-radius:12px;margin-bottom:16px;}
        .notification-list {display:grid;gap:14px;}
        .notification-row,.notification-row:last-child {border:2px solid var(--ink);border-radius:12px;background:white;box-shadow:0 3px 8px #0000000c;}
        .notification-row.unread,.notification-row:hover {background:var(--tint);box-shadow:none;}
        .notification-icon {background:var(--ink)!important;color:white;}
        .title-row {flex-wrap:wrap;gap:7px;}
        .title-row h3,.arrow {color:var(--ink);}
        .type-label {background:var(--ink);color:white;}
        .new-label,.urgent-label,.reminder-label {display:inline-block;border-radius:5px;padding:5px 8px;font-size:11px;font-weight:700;color:white;}
        .new-label {background:#166534;} .urgent-label {background:#b91c1c;animation:urgent-pulse 1.8s ease-in-out infinite;} .reminder-label {background:#92400e;}
        @keyframes urgent-pulse {0%,100% {box-shadow:0 0 0 0 #b91c1c55;} 50% {box-shadow:0 0 0 5px #b91c1c22;}}
        @media(prefers-reduced-motion:reduce) {.urgent-label {animation:none;}}
        .modal {border:3px solid var(--ink);} .modal .urgent-label,.modal .reminder-label {margin:8px 5px 0 0;}
        .open-button {background:var(--ink);border-color:var(--ink);} .secondary-button {color:var(--ink);border-color:var(--ink);}
        @media(max-width:750px) {.summary-grid {grid-template-columns:repeat(2,minmax(0,1fr));} .page-heading {padding:18px;}}
        .filter-bar {display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:10px;padding:14px;}
        .filter-button,.filter-button.active {display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;min-height:72px;padding:9px 5px;background:var(--filter-color);color:white;border:2px solid transparent;border-radius:8px;text-align:center;line-height:1.3;}
        .filter-icon {font-size:20px;line-height:1.2;}
        .filter-button.active {border-color:white;outline:2px solid var(--filter-color);outline-offset:1px;}
        .filter-button:hover {filter:brightness(1.12);}
        .filter-button:focus-visible {outline:3px solid #111827;outline-offset:3px;}
        @media(max-width:750px) {.filter-bar {grid-template-columns:repeat(3,minmax(0,1fr));}}
        @media(max-width:360px) {.filter-bar {grid-template-columns:repeat(2,minmax(0,1fr));}}
      `}</style>
    </div>
  );
}
