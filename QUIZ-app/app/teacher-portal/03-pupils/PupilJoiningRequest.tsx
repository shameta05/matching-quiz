"use client";

import { useRef, useState } from "react";
import type { ClassPupil } from "./PupilList";
import type { JoiningRequest } from "../../shared/JoiningRequestStorage";

type Props = {
  year: number;
  className: string;
  pupil?: ClassPupil;
  pupils?: ClassPupil[];

  teacherName?: string;
  schoolName?: string;
  subjects?: string[];
  requests?: JoiningRequest[];

  onSendRequest: (
    pupilId: string,
    subjectId: string,
    subjectName: string
  ) => Promise<void> | void;

  onClose: () => void;
};

export default function PupilJoiningRequest({
  year,
  className,
  pupil,
  pupils,
  teacherName = "",
  schoolName = "",
  subjects = [],
  requests = [],
  onSendRequest,
  onClose,
}: Props) {

  const [sending, setSending] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [error, setError] = useState("");
  const requestLock = useRef(false);
  const normalize = (value: string) => value.trim().toLowerCase();
  const available = Array.from(new Map(subjects.filter(s => s.trim()).map(s => [normalize(s), s])).values());
  const targets = Array.from(new Map((pupils ?? (pupil ? [pupil] : [])).map(p => [p.id, p])).values());
  const pairKey = (p: ClassPupil, subject: string) => JSON.stringify([p.id, normalize(subject)]);
  const status = (p: ClassPupil, subject: string) => completed.includes(pairKey(p, subject)) ? "Pending" : requests.find(r =>
    r.pupilId === p.id && r.className === className && r.academicYear === year &&
    (r.subjectId === normalize(subject) || normalize(r.subjectName) === normalize(subject)))?.status ?? "Not Invited";
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const subject = available.length === 1 ? available[0] : "";
  const chosen = subject ? [subject] : available.filter(s => selectedSubjects.includes(s));
  const jobs = chosen.flatMap(subject => targets.filter(p => !completed.includes(pairKey(p, subject)) && status(p, subject) !== "Joined").map(p => ({p, subject})));
  const pendingCount = jobs.filter(({p, subject}) => status(p, subject) === "Pending").length;
  const action = pendingCount === jobs.length && jobs.length > 0 ? "Resend Request" : pendingCount > 0 ? "Send / Resend Request" : "Send Request";
  const eligible = (s: string) => targets.some(p => status(p, s) !== "Joined" && !completed.includes(pairKey(p, s)));
  const selectable = available.filter(eligible);
  const subjectSummary = (s: string) => targets.length === 1 ? status(targets[0], s) : ["Joined", "Pending", "Not Invited", "Declined", "Removed"].map(state => ({state, count: targets.filter(p => status(p, s) === state).length})).filter(x => x.count).map(x => `${x.count} ${x.state}`).join(" · ");
  const summary = !available.length ? "No subjects" : targets.length > 0 && available.every(s => targets.every(p => status(p, s) === "Joined")) ? "Joined" : subject ? subjectSummary(subject) : "See subject status below";

  async function sendRequest() {
    if (requestLock.current || !jobs.length) return;
    if (!teacherName.trim() || !schoolName.trim()) {
      setError("Please complete the Teacher Profile and School Profile.");
      return;
    }
    requestLock.current = true;
    setSending(true);
    setError("");
    const failed: string[] = [];
    try {
      for (const {p,subject} of jobs) {
        try {
          await onSendRequest(p.id, normalize(subject), subject);
          setCompleted(old => [...old, pairKey(p,subject)]);
        } catch {
          failed.push(`${p.name} — ${subject}`);
        }
      }
      if (failed.length) setError(`Unable to send: ${failed.join(", ")}. Please retry.`);
    } finally {
      requestLock.current = false;
      setSending(false);
    }
  }

  function closeModal() {
    if (!sending) {
      onClose();
    }
  }

  const information = [
    ["Teacher Name", teacherName || "Not specified"],
    ["School", schoolName || "Not specified"],
    ...(targets.length === 1 ? [["Pupil Name", targets[0].name], ["Pupil Code", targets[0].pupilCode]] : [["Selected Pupils", String(targets.length)], ["Pupils", targets.map(p => p.name).join(", ")]]),
    ["Academic Year", String(year)],
    ["Class", className],
    ["Subject", chosen.join(", ") || "Select subjects"],
  ];

  return (
    <div
      className="request-overlay"
      onClick={closeModal}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          closeModal();
        }
      }}
    >
      <section
        className="request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-title"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div className="modal-heading">

          <h2 id="request-title">
            SEND JOINING REQUEST
          </h2>

          <button
            type="button"
            className="close-button"
            aria-label="Close"
            disabled={sending}
            onClick={closeModal}
            autoFocus
          >
            ×
          </button>

        </div>

        <div className="modal-content">

          <div className="table-scroll">

            <table>
              <tbody>

                {information.map(
                  ([label, value]) => (
                    <tr key={label}>
                      <th scope="row">
                        {label}
                      </th>

                      <td dir="auto">
                        {value}
                      </td>
                    </tr>
                  )
                )}

                <tr><th scope="row">Status</th><td><span className={`status ${summary === "Pending" ? "pending" : summary === "Joined" ? "joined" : summary === "Declined" ? "declined" : "not-invited"}`}>{summary}</span></td></tr>
              </tbody>
            </table>

          </div>

          {available.length > 1 && <div className="subject-panel"><strong>Select Subjects</strong><label className="subject-row"><input type="checkbox" disabled={sending || !selectable.length} checked={selectable.length > 0 && selectable.every(s => chosen.includes(s))} onChange={e=>setSelectedSubjects(e.target.checked?selectable:[])}/>Select All Subjects</label>{available.map(s=><label key={s} className="subject-row"><input type="checkbox" disabled={sending || !eligible(s)} checked={eligible(s) && chosen.includes(s)} onChange={e=>setSelectedSubjects(old=>e.target.checked?[...old,s]:old.filter(x=>x!==s))}/><span className="subject-name">{s}</span><span className={`status ${subjectSummary(s)==="Joined"?"joined":subjectSummary(s)==="Pending"?"pending":"not-invited"}`}>{subjectSummary(s)}</span></label>)}</div>}{available.length===0 && <p className="error">Add a subject first.</p>}
          {summary === "Joined" && <p className="success" role="status">All selected pupils have already joined all available subjects. No new invitation is needed.</p>}
          {error && <p className="error" role="alert">{error}</p>}
          {completed.length > 0 && <p className="success" role="status">✓ {completed.length} invitation(s) sent</p>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" disabled={sending} onClick={closeModal}>{completed.length ? "Done" : "Cancel"}</button>
            <button type="button" className="send-button" disabled={sending || !jobs.length} onClick={sendRequest}>
              {sending ? "Sending..." : jobs.length === 0 && summary === "Joined" ? "Joined" : `${action}${targets.length > 1 || available.length > 1 ? ` (${jobs.length})` : ""}`}
            </button>
          </div>

        </div>

      </section>

      <style jsx>{`

        .subject-panel { border: 1px solid #a78bfa; border-radius: 7px; padding: 12px; display: grid; gap: 8px; }
        .subject-row { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid #ede9fe; font-size: 14px; }
        .subject-row input { accent-color: #4c1d95; width: 17px; height: 17px; flex-shrink: 0; }
        .subject-name { flex: 1; overflow-wrap: anywhere; }
        .subject-panel small { color: #4c1d95; }
        .request-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .request-modal {
          width: 100%;
          max-width: 540px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          color: #111827;
          border: 2px solid #4c1d95;
          border-radius: 12px;
        }

        .modal-heading {
          position: sticky;
          top: 0;
          z-index: 1;
          background: #4c1d95;
          color: #ffffff;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .close-button {
          width: 30px;
          height: 30px;
          border: 1px solid #a78bfa;
          border-radius: 5px;
          background: transparent;
          color: #ffffff;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
        }

        .modal-content {
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 20px;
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

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 12px;
          vertical-align: middle;
        }

        th {
          width: 42%;
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
          text-align: start;
        }

        td {
          background: #ffffff;
          text-align: center;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        select {
          width: 100%;
          padding: 10px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #f5f3ff;
          color: #4c1d95;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          box-sizing: border-box;
        }

        select:focus {
          outline: 2px solid #a78bfa;
          outline-offset: 2px;
        }

        .required {
          color: #dc2626;
        }

        .status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 5px;
          font-size: 12px;
          font-weight: 600;
        }

        .pending {
          background: #fef3c7;
          color: #92400e;
        }

        .joined {
          background: #d1fae5;
          color: #065f46;
        }

        .declined {
          background: #fee2e2;
          color: #991b1b;
        }

        .not-invited {
          background: #f3f4f6;
          color: #374151;
        }

        .modal-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .cancel-button {
          padding: 11px 18px;
          border: 1px solid #7c3aed;
          border-radius: 7px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .send-button {
          padding: 11px 20px;
          border: 1px solid #34d399;
          border-radius: 7px;
          background: #065f46;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .full-width {
          width: 100%;
        }

        .success {
          margin: 0;
          text-align: center;
          color: #15803d;
          font-size: 14px;
          font-weight: 600;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          text-align: center;
          font-size: 14px;
        }

        button:disabled,
        select:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible {
          outline: 2px solid #a78bfa;
          outline-offset: 3px;
        }

        @media (max-width: 600px) {

          .modal-content {
            padding: 14px;
          }

          th,
          td {
            padding: 10px 8px;
          }

        }

      `}</style>

    </div>
  );
}