"use client";

import { useState, type CSSProperties } from "react";

const worksheets = [
  {
    id: "WS-001",
    title: "English – My Family",
    teacher: "Teacher Saraswathy",
    subject: "ENGLISH",
    date: "7 Dec 2026",
    deadline: "10 Dec 2026",
    image: "👨‍👩‍👧‍👦",
    color: "#5b21b6",
    light: "#ede9fe",
    fileUrl: "",
  },
  {
    id: "WS-002",
    title: "Mathematics – Addition",
    teacher: "Teacher Kumar",
    subject: "MATHEMATICS",
    date: "7 Dec 2026",
    deadline: "11 Dec 2026",
    image: "2 + 3 = 5",
    color: "#075985",
    light: "#e0f2fe",
    fileUrl: "",
  },
  {
    id: "WS-003",
    title: "Bahasa Melayu – Kata Nama",
    teacher: "Teacher Devi",
    subject: "BAHASA MELAYU",
    date: "7 Dec 2026",
    deadline: "12 Dec 2026",
    image: "A B C",
    color: "#166534",
    light: "#dcfce7",
    fileUrl: "",
  },
  {
    id: "WS-004",
    title: "Science – Animals",
    teacher: "Teacher Priya",
    subject: "SCIENCE",
    date: "7 Dec 2026",
    deadline: "14 Dec 2026",
    image: "🦁 🐘 🦒",
    color: "#92400e",
    light: "#fef3c7",
    fileUrl: "",
  },
];

type Worksheet = (typeof worksheets)[number];

export default function MyWorksheet({ subject }: { subject?: { subjectId?: string } } = {}) {
  const [selected, setSelected] =
    useState<Worksheet | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState("");
  function addFiles(incoming: File[]) {
    const valid = incoming.filter(f => /\.(pdf|jpg|jpeg|png)$/i.test(f.name) && f.size <= 10 * 1024 * 1024);
    setFiles(old => [...old, ...valid]);
    setNotice(valid.length !== incoming.length ? "Use PDF, JPG or PNG files up to 10 MB each." : "");
  }


  return (
    <div className="worksheet-page">
      <div className="page-heading">
        <h1>📚 My Worksheet</h1>

        <p>
          Student Portal / My Subjects / My Worksheet
        </p>
      </div>

      {selected ? (
        <div
          className="preview-box"
          style={
            {
              "--subject-color": selected.color,
              "--subject-light": selected.light,
            } as CSSProperties
          }
        >
          <button
            className="back-button"
            onClick={() => { setSelected(null); setFiles([]); setNotice(""); }}
          >
            ← Back to My Worksheet
          </button>

          <div className="preview-heading">
            <div>
              <h2>{selected.title}</h2>

              <p>{selected.teacher}</p>

              <p className="preview-code">Worksheet Code: {selected.id}</p>
            </div>


          </div>

          {selected.fileUrl ? (
            <iframe
              src={selected.fileUrl}
              title={selected.title}
              className="pdf-viewer"
            />
          ) : (
            <div className="paper">
              <h3>{selected.subject}</h3>

              <h2>{selected.title}</h2>

              <div className="paper-image">
                {selected.image}
              </div>

              <p>
                Name: ________________________
              </p>

              <p>
                Class: ________________________
              </p>

              <p>
                Date: _________________________
              </p>

              <div className="empty-preview">
                Original worksheet preview will
                appear here.
              </div>
            </div>
          )}
          <div className="submission-panel">
            {selected.fileUrl ? (
              <a className="download-button" href={selected.fileUrl} download>↓ Download Worksheet</a>
            ) : (
              <button type="button" className="download-button" disabled>↓ Download Worksheet</button>
            )}
            {!selected.fileUrl && <small>Original worksheet file not yet connected.</small>}
            <div className="upload-panel">
              <h3>Upload Completed Worksheet</h3>
              <label className="upload-zone">
                <span>☁ Choose File / Upload Photo</span>
                <small>PDF, JPG, PNG · Maximum 10 MB per file</small>
                <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={e => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
              </label>
              {files.map((file, i) => (
                <div className="attachment" key={`${file.name}-${i}`}>
                  <span>📎 {file.name}</span>
                  <button type="button" className="remove-file" onClick={() => { setFiles(old => old.filter((_, index) => index !== i)); setNotice(""); }}>Remove</button>
                </div>
              ))}
              <button type="button" className="submit-work" disabled={!files.length} onClick={() => setNotice("Files selected. Submission requires the developer to connect the teacher portal and file storage. No files have been sent.")}>✓ Submit Worksheet</button>
              {notice && <p role="status" className="submission-notice">{notice}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="worksheet-grid">
          {subject && <p>No connected worksheets yet.</p>}
          {(subject ? [] : worksheets).map((worksheet) => (
            <div
              className="worksheet-card"
              key={worksheet.id}
              style={
                {
                  "--subject-color":
                    worksheet.color,

                  "--subject-light":
                    worksheet.light,
                } as CSSProperties
              }
            >
              {/* COVER */}
              <div className="cover">
                <div className="cover-paper">
                  <div className="subject">
                    {worksheet.subject}
                  </div>

                  <div className="cover-image">
                    {worksheet.image}
                  </div>

                  <div className="cover-line" />
                </div>
              </div>

              {/* CARD CONTENT */}
              <div className="card-content">
                <h3>{worksheet.title}</h3>

                <p className="teacher">
                  {worksheet.teacher}
                </p>

                <div className="divider" />

                <div className="info-label">
                  Worksheet Code
                </div>

                <div className="code-row">
                  <strong>
                    {worksheet.id}
                  </strong>
                </div>

                <div className="date-row">
                  <span>Assigned Date</span>

                  <strong>
                    {worksheet.date}
                  </strong>
                </div>

                <div className="date-row">
                  <span>Submit By</span>

                  <strong className="deadline">
                    {worksheet.deadline}
                  </strong>
                </div>

                <button
                  className="open-button"
                  onClick={() =>
                    setSelected(worksheet)
                  }
                >
                  Open Worksheet
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .worksheet-page {
          width: 100%;
          color: #29243b;
          font-family: Arial, sans-serif;
          container-type: inline-size;
        }

        /* PAGE HEADING */

        .page-heading {
          background: linear-gradient(
            120deg,
            #321568,
            #5b21b6,
            #7045e8
          );
          border: 2px solid #45208b;
          border-radius: 14px;
          padding: 24px;
          margin-bottom: 26px;
          color: white;
          box-shadow: 0 4px 12px
            rgba(69, 32, 139, 0.15);
        }

        .page-heading h1 {
          font-size: 26px;
          font-weight: 700;
          margin: 0 0 10px;
        }

        .page-heading p {
          font-size: 13px;
          color: #e9ddff;
          margin: 0;
        }

        /* RESPONSIVE GRID */

        .worksheet-grid {
          display: grid;
          grid-template-columns: repeat(
            4,
            minmax(0, 1fr)
          );
          gap: 22px;
          align-items: stretch;
        }

        /* CARD BORDER */

        .worksheet-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          background: white;
          border: 3px solid
            var(--subject-color);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 5px 15px
            rgba(0, 0, 0, 0.1);
          transition:
            transform 0.2s,
            box-shadow 0.2s;
        }

        .worksheet-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 22px
            rgba(0, 0, 0, 0.16);
        }

        /* DARK COLOUR COVER */

        .cover {
          height: 180px;
          background: var(--subject-color);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          box-sizing: border-box;
          border-bottom: 3px solid
            var(--subject-color);
        }

        .cover-paper {
          width: 100%;
          max-width: 230px;
          height: 135px;
          background: rgba(
            255,
            255,
            255,
            0.12
          );
          border: 2px solid
            rgba(255, 255, 255, 0.4);
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 10px;
          box-sizing: border-box;
        }

        .subject {
          color: white;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-align: center;
        }

        .cover-image {
          color: white;
          font-size: 35px;
          font-weight: bold;
          text-align: center;
        }

        .cover-line {
          width: 65px;
          height: 3px;
          border-radius: 5px;
          background: white;
          opacity: 0.6;
        }

        /* CARD CONTENT */

        .card-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 18px;
          min-width: 0;
        }

        .card-content h3 {
          margin: 0 0 8px;
          font-size: 17px;
          font-weight: 700;
          line-height: 1.4;
          color: var(--subject-color);
        }

        .teacher {
          font-size: 13px;
          color: #777184;
          margin: 0;
        }

        .divider {
          border-top: 1px solid
            var(--subject-light);
          margin: 16px 0;
        }

        .info-label {
          font-size: 12px;
          color: #777184;
          font-weight: 500;
        }

        /* WORKSHEET CODE */

        .code-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin: 8px 0 18px;
          padding: 10px;
          border-radius: 7px;
          background: var(--subject-light);
          color: var(--subject-color);
          font-size: 14px;
        }

        /* DATE */

        .date-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 12px;
          margin: 10px 0;
        }

        .date-row span {
          color: #777184;
        }

        .date-row strong {
          text-align: right;
        }

        .deadline {
          color: #dc2626;
        }

        /* BUTTONS */

        .open-button,
        .download-button {
          background: var(--subject-color);
          color: white;
          border: none;
          border-radius: 9px;
          padding: 14px 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: filter 0.2s;
        }

        .open-button {
          width: 100%;
          margin-top: auto;
          box-sizing: border-box;
        }

        .date-row:last-of-type {
          margin-bottom: 22px;
        }

        .open-button:hover,
        .download-button:hover {
          filter: brightness(1.2);
        }

        /* WORKSHEET PREVIEW */

        .preview-box {
          background: white;
          border: 3px solid
            var(--subject-color);
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 5px 15px
            rgba(0, 0, 0, 0.08);
        }

        .back-button {
          background: var(--subject-light);
          color: var(--subject-color);
          border: 1px solid
            var(--subject-color);
          border-radius: 7px;
          padding: 11px 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .back-button:hover {
          background: var(--subject-color);
          color: white;
        }

        .preview-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin: 22px 0;
          padding: 20px;
          border-radius: 10px;
          background: var(--subject-light);
          border-left: 5px solid
            var(--subject-color);
        }

        .preview-heading h2 {
          font-size: 20px;
          color: var(--subject-color);
          margin: 0 0 8px;
        }

        .preview-heading p {
          font-size: 13px;
          color: #625b70;
          margin: 5px 0;
        }

        .paper {
          max-width: 650px;
          min-height: 600px;
          border: 1px solid #ddd;
          margin: 25px auto;
          padding: 30px;
          box-sizing: border-box;
          background: white;
          box-shadow: 0 4px 12px
            rgba(0, 0, 0, 0.06);
        }

        .paper h2,
        .paper h3 {
          text-align: center;
          color: var(--subject-color);
        }

        .paper-image {
          font-size: 55px;
          text-align: center;
          padding: 30px 0;
        }

        .paper p {
          font-size: 14px;
          margin: 20px 0;
        }

        .empty-preview {
          border: 1px dashed
            var(--subject-color);
          background: var(--subject-light);
          border-radius: 8px;
          padding: 30px;
          margin-top: 30px;
          text-align: center;
          color: var(--subject-color);
          font-size: 13px;
        }

        .pdf-viewer {
          width: 100%;
          height: 800px;
          border: 1px solid #ddd;
          border-radius: 8px;
          box-sizing: border-box;
        }

        /* 4 CARDS → 3 CARDS */

        @container (max-width: 1150px) {
          .worksheet-grid {
            grid-template-columns: repeat(
              3,
              minmax(0, 1fr)
            );
          }
        }

        /* 3 CARDS → 2 CARDS */

        @container (max-width: 850px) {
          .worksheet-grid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }
        }

        /* SMALL MOBILE SCREEN */

        @container (max-width: 520px) {
          .worksheet-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .page-heading {
            padding: 18px;
          }

          .page-heading h1 {
            font-size: 22px;
          }

          .preview-box {
            padding: 12px;
          }

          .paper {
            padding: 15px;
          }

          .paper-image {
            font-size: 35px;
          }

          .card-content {
            padding: 15px;
          }
        }
      .code-row { justify-content: center; text-align: center; }
      
.card-content h3 { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; }
.teacher {text-align:center;}
.info-label {text-align:center;}
.back-button {font-weight:700; border:1px solid #6d28d9; color:#5b21b6; background:#ede9fe;}
.preview-heading { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; justify-content:center; flex-direction:column; } .preview-heading h2 {color:#382600;font-weight:800;} .preview-heading p {color:#493500;} .preview-heading .preview-code {background:#ede9fe;color:#5b21b6;padding:9px;border-radius:7px;font-weight:700;} .paper {border:2px solid #c4b5fd;border-radius:8px;}

        .submission-panel {max-width:650px;margin:24px auto 0;display:flex;flex-direction:column;gap:10px;text-align:center;}
        .submission-panel .download-button {background:#1d4ed8;display:block;text-align:center;}
        .submission-panel small {color:#625b70;font-size:12px;}
        .upload-panel {border:2px solid #8b5cf6;border-radius:12px;padding:16px;background:#faf7ff;text-align:left;}
        .upload-panel h3 {margin:0 0 14px;color:#5b21b6;font-size:17px;}
        .upload-zone {display:flex;flex-direction:column;align-items:center;gap:10px;padding:22px 12px;border:2px dashed #a78bfa;border-radius:10px;background:#ede9fe;color:#5b21b6;font-weight:700;cursor:pointer;text-align:center;}
        .upload-zone input {max-width:100%;font-size:13px;}
        .attachment {display:flex;align-items:center;justify-content:space-between;gap:10px;background:white;border:1px solid #ddd6fe;border-radius:8px;padding:10px;margin-top:10px;}
        .attachment span {overflow-wrap:anywhere;min-width:0;font-size:13px;}
        .remove-file,.submit-work {border:0;border-radius:8px;color:white;font-weight:700;cursor:pointer;padding:10px 14px;}
        .remove-file {background:#dc2626;}
        .submit-work {background:#15803d;width:100%;margin-top:16px;padding:14px;}
        .submission-panel button:disabled {opacity:.5;cursor:not-allowed;}
        .submission-notice {font-size:13px;color:#92400e;line-height:1.5;}
      `}</style>
    </div>
  );
}
