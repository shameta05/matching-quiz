"use client";


import { useEffect, useState, type CSSProperties } from "react";
import {
  getPupilAssignments,
  subscribeToAssignments
} from "../../shared/AssignmentStorage";


type Test = {
  assignmentId?: string;
  id: string;
  title: string;
  teacher: string;
  subject: string;
  image: string;
  color: string;
  ink: string;
  deadline: string;
  marks: number;
  duration: number;
  testUrl: string;
};




export default function MyTest({ subject }: { subject?: { subjectId?: string; teacherId: string; academicYear: number } } = {}) {
  const [tests, setActivities] = useState<Test[]>([]);

  useEffect(() => {
    function refreshActivities() {
      const assignments = getPupilAssignments(
        "edu-demo-001", "Quiz Test"
      ).filter(a => a.status === "Active" && (!subject || (a.subjectId === subject.subjectId && a.assigningTeacherId === subject.teacherId && a.academicYear === subject.academicYear)));

      const colors = [
        ["#eee5ff", "#5b21b6"],
        ["#e1efff", "#075985"],
        ["#e0f5e9", "#166534"],
        ["#fff0d9", "#92400e"]
      ];

      setActivities(assignments.map((a, index) => ({
        id: a.resourceCode,
        assignmentId: a.id,
        title: a.resourceTitle,
        teacher: a.teacherName,
        subject: a.subjectName,
        image: "📝",
        color: colors[index % colors.length][0],
        ink: colors[index % colors.length][1],
        deadline: a.dueDate
          ? new Date(a.dueDate).toLocaleDateString("en-GB")
          : "No deadline",
        marks: a.totalMarks ?? 0,
        duration: a.durationMinutes ?? 0,
        testUrl: "",
      })));
    }

    refreshActivities();
    return subscribeToAssignments(refreshActivities);
  }, [subject?.subjectId, subject?.teacherId, subject?.academicYear]);

  const [selected, setSelected] =
    useState<Test | null>(null);


  function openTest(test: Test) {
    if (test.testUrl) {
      window.location.assign(test.testUrl);
    } else {
      setSelected(test);
    }
  }

  return (
    <div className="test-page">
      <div className="page-heading">
        <h1>📝 My Test</h1>
        <p>Student Portal / My Subjects / My Test</p>
      </div>

      {selected ? (
        <div className="test-preview">
          <button
            className="back-button"
            onClick={() => setSelected(null)}
          >
            ← Back to My Test
          </button>

          <div className="paper">
            <div className="paper-header">
              <h3>{selected.subject}</h3>
              <h2>{selected.title}</h2>

              <p>Test Code: {selected.id}</p>

              <div className="paper-info">
                <span>
                  Duration: {selected.duration} minutes
                </span>

                <span>
                  Total Marks: {selected.marks}
                </span>
              </div>
            </div>

            <div className="student-details">
              <p>Name: ________________________</p>
              <p>Class: ________________________</p>
            </div>

            <div className="test-placeholder">
              <div className="placeholder-icon">
                📝
              </div>

              <h3>Original Test Paper</h3>

              <p>
                The teacher-created test paper will
                appear here after integration.
              </p>
            </div>

            <button
              className="submit-button"
              disabled
            >
              Submit
            </button>
          </div>
        </div>
      ) : (
        <div className="test-grid">
          
          {tests.length === 0 && (
            <div style={{
              gridColumn: "1 / -1",
              padding: 32,
              textAlign: "center",
              color: "#6b7280"
            }}>
              No assigned activities yet.
            </div>
          )}
          {tests.map((test) => (
            <div
              className="test-card"
              key={test.assignmentId ?? test.id}
              style={{ "--subject-color": test.ink, "--subject-light": test.color } as CSSProperties}
            >
              <div
                className="cover"
                style={{
                  background: test.color,
                  color: test.ink,
                }}
              >
                <div className="cover-paper">
                  <div className="subject">
                    {test.subject}
                  </div>

                  <div className="cover-image">
                    {test.image}
                  </div>

                  <div className="cover-line" />
                </div>
              </div>

              <div className="card-content">
                <h3>{test.title}</h3>

                <p className="teacher">
                  {test.teacher}
                </p>

                <div className="divider" />

                <div className="info-label">
                  Test Code
                </div>

                <div className="code-row">
                  <strong>{test.id}</strong>
                </div>

                <div className="info-row">
                  <span>Duration</span>
                  <strong>
                    {test.duration} minutes
                  </strong>
                </div>

                <div className="info-row">
                  <span>Total Marks</span>
                  <strong>{test.marks}</strong>
                </div>

                <div className="info-row">
                  <span>Submit By</span>
                  <strong className="deadline">
                    {test.deadline}
                  </strong>
                </div>

                <button
                  className="open-button"
                  onClick={() => openTest(test)}
                >
                  Open Test
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .test-page {
          width: 100%;
          color: #29243b;
          font-family: Arial, sans-serif;
        }

        .page-heading {
          margin-bottom: 24px;
        }

        .page-heading h1 {
          font-size: 26px;
          font-weight: 700;
          margin: 0 0 8px;
        }

        .page-heading p {
          font-size: 13px;
          color: #8b849b;
          margin: 0;
        }

        .test-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 280px), 1fr)
          );
          gap: 22px;
        }

        .test-card {
          background: white;
          border: 1px solid #e7e3ee;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 3px 12px
            rgba(45, 30, 80, 0.05);
        }

        .cover {
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cover-paper {
          width: 175px;
          height: 125px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px
            rgba(0, 0, 0, 0.08);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
        }

        .subject {
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .cover-image {
          font-size: 30px;
          font-weight: bold;
        }

        .cover-line {
          width: 65px;
          height: 3px;
          border-radius: 5px;
          background: currentColor;
          opacity: 0.25;
        }

        .card-content {
          padding: 20px;
        }

        .card-content h3 {
          margin: 0 0 8px;
          font-size: 17px;
          font-weight: 700;
        }

        .teacher {
          font-size: 13px;
          color: #777184;
          margin: 0;
        }

        .divider {
          border-top: 1px solid #eeeaf4;
          margin: 16px 0;
        }

        .info-label {
          font-size: 12px;
          color: #8b849b;
        }

        .code-row {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 8px 0 18px;
          color: #7045e8;
          font-size: 14px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          margin: 12px 0;
        }

        .info-row span {
          color: #777184;
        }

        .deadline {
          color: #dc2626;
        }

        .open-button,
        .submit-button {
          width: 100%;
          background: #7045e8;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 13px 18px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 12px;
        }

        .open-button:hover {
          background: #5c34cc;
        }

        .submit-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .test-preview {
          background: white;
          border: 1px solid #e7e3ee;
          border-radius: 12px;
          padding: 24px;
        }

        .back-button {
          background: #f3edff;
          color: #7045e8;
          border: none;
          border-radius: 6px;
          padding: 10px 15px;
          cursor: pointer;
        }

        .paper {
          max-width: 794px;
          min-height: 700px;
          background: white;
          border: 1px solid #ddd;
          margin: 24px auto;
          padding: 32px;
          box-sizing: border-box;
        }

        .paper-header {
          text-align: center;
          border-bottom: 2px solid #29243b;
          padding-bottom: 20px;
        }

        .paper-header h3 {
          font-size: 15px;
          margin: 0 0 10px;
        }

        .paper-header h2 {
          font-size: 22px;
          margin: 10px 0;
        }

        .paper-header p {
          font-size: 13px;
          color: #777184;
        }

        .paper-info {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 13px;
          font-weight: 600;
          margin-top: 20px;
        }

        .student-details {
          font-size: 14px;
          margin: 25px 0;
        }

        .student-details p {
          margin: 15px 0;
        }

        .test-placeholder {
          border: 1px dashed #cbbce9;
          background: #faf8ff;
          border-radius: 10px;
          padding: 60px 20px;
          text-align: center;
          margin: 30px 0;
        }

        .placeholder-icon {
          font-size: 45px;
        }

        .test-placeholder h3 {
          font-size: 18px;
          color: #7045e8;
        }

        .test-placeholder p {
          font-size: 13px;
          color: #777184;
        }
      
        .test-page { container-type: inline-size; }
        .page-heading { background: linear-gradient(120deg,#321568,#5b21b6,#7045e8); border: 2px solid #45208b; border-radius:14px; padding:24px; color:white; margin-bottom:26px; box-shadow:0 4px 12px rgba(69,32,139,.15); }
        .page-heading p { color:#e9ddff; }
        .test-grid { grid-template-columns:repeat(4,minmax(0,1fr)); align-items:stretch; }
        .test-card { display:flex; flex-direction:column; min-width:0; border:3px solid var(--subject-color); border-radius:16px; box-shadow:0 5px 15px rgba(0,0,0,.1); transition:transform .2s,box-shadow .2s; }
        .test-card:hover { transform:translateY(-4px); box-shadow:0 10px 22px rgba(0,0,0,.16); }
        .cover { background:var(--subject-color) !important; color:white !important; padding:16px; box-sizing:border-box; }
        .cover-paper { width:100%; max-width:230px; height:135px; background:rgba(255,255,255,.12); border:2px solid rgba(255,255,255,.4); border-radius:12px; box-shadow:none; padding:10px; box-sizing:border-box; }
        .subject,.game-name { color:white; font-size:12px; text-align:center; }
        .cover-image { color:white; font-size:35px; text-align:center; }
        .cover-line { background:white; opacity:.6; }
        .card-content { display:flex; flex-direction:column; flex:1; padding:18px; min-width:0; }
        .card-content h3 { color:var(--subject-color); line-height:1.4; }
        .divider { border-color:var(--subject-light); }
        .code-row { background:var(--subject-light); color:var(--subject-color); padding:10px; border-radius:7px; gap:8px; }
        .game-label { background:var(--subject-light); color:var(--subject-color); }
        .info-row { flex-wrap:wrap; gap:6px; }
        .info-row:last-of-type { margin-bottom:22px; }
        .open-button { background:var(--subject-color); border-radius:9px; padding:14px 12px; margin-top:auto; box-sizing:border-box; }
        .open-button:hover { background:var(--subject-color); filter:brightness(1.2); }
        @container (max-width:1150px) { .test-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
        @container (max-width:850px) { .test-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @container (max-width:520px) { .test-grid { grid-template-columns:1fr; gap:18px; } .page-heading { padding:18px; } .card-content { padding:15px; } .test-preview { padding:12px; } }
      .code-row { justify-content: center; text-align: center; }
      
.card-content h3 { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; }
.teacher {text-align:center;}
.info-label {text-align:center;}
.back-button {font-weight:700; border:1px solid #6d28d9; color:#5b21b6; background:#ede9fe;}
.test-preview {border:2px solid #5b21b6;border-radius:16px;} .paper {border:2px solid #c4b5fd;border-radius:8px;} .paper-header h2 { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; } .paper-header p {background:#ede9fe;color:#5b21b6;padding:10px;border-radius:7px;font-weight:700;} .paper-info span {flex:1;min-width:110px;padding:15px 8px;border-radius:8px;background:#1d4ed8;color:white;text-align:center;} .paper-info span:last-child {background:#047857;} .submit-button {background:#047857;}
      `}</style>
    </div>
  );
}
