"use client";


import { useEffect, useState, type CSSProperties } from "react";
import {
  getPupilAssignments,
  subscribeToAssignments
} from "../../shared/AssignmentStorage";


type Quiz = {
  assignmentId?: string;
  id: string;
  title: string;
  teacher: string;
  game: string;
  image: string;
  color: string;
  ink: string;
  deadline: string;
  marks: number;
  duration: number;
  quizUrl: string;
};




export default function MyQuiz({ subject }: { subject?: { subjectId?: string; teacherId: string; academicYear: number } } = {}) {
  const [quizzes, setActivities] = useState<Quiz[]>([]);

  useEffect(() => {
    function refreshActivities() {
      const assignments = getPupilAssignments(
        "edu-demo-001", "Mini Quiz"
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
        game: a.subjectName,
        image: "🎮",
        color: colors[index % colors.length][0],
        ink: colors[index % colors.length][1],
        deadline: a.dueDate
          ? new Date(a.dueDate).toLocaleDateString("en-GB")
          : "No deadline",
        marks: a.totalMarks ?? 0,
        duration: a.durationMinutes ?? 0,
        quizUrl: "",
      })));
    }

    refreshActivities();
    return subscribeToAssignments(refreshActivities);
  }, [subject?.subjectId, subject?.teacherId, subject?.academicYear]);

  const [selected, setSelected] =
    useState<Quiz | null>(null);


  function openQuiz(quiz: Quiz) {
    if (quiz.quizUrl) {
      window.location.assign(quiz.quizUrl);
    } else {
      setSelected(quiz);
    }
  }

  return (
    <div className="quiz-page">
      <div className="page-heading">
        <h1>🎮 My Quiz</h1>
        <p>Student Portal / My Subjects / My Quiz</p>
      </div>

      {selected ? (
        <div className="quiz-preview">
          <button
            className="back-button"
            onClick={() => setSelected(null)}
          >
            ← Back to My Quiz
          </button>

          <div className="game-header">
            <h2>{selected.title}</h2>
            <p>{selected.teacher}</p>
            <p>Quiz Code: {selected.id}</p>
          </div>

          <div className="game-info">
            <div>
              <span>Game</span>
              <strong>{selected.game}</strong>
            </div>

            <div>
              <span>Duration</span>
              <strong>
                {selected.duration} minutes
              </strong>
            </div>

            <div>
              <span>Total Marks</span>
              <strong>{selected.marks}</strong>
            </div>
          </div>

          <div
            className="game-area"
            style={{
              background: selected.color,
              color: selected.ink,
            }}
          >
            <div className="game-image">
              {selected.image}
            </div>

            <h2>{selected.game}</h2>

            <p>
              Original Mini Quiz will appear here
              after integration.
            </p>
          </div>

          <button
            className="submit-button"
            disabled
          >
            Submit
          </button>
        </div>
      ) : (
        <div className="quiz-grid">
          
          {quizzes.length === 0 && (
            <div style={{
              gridColumn: "1 / -1",
              padding: 32,
              textAlign: "center",
              color: "#6b7280"
            }}>
              No assigned activities yet.
            </div>
          )}
          {quizzes.map((quiz) => (
            <div
              className="quiz-card"
              key={quiz.assignmentId ?? quiz.id}
              style={{ "--subject-color": quiz.ink, "--subject-light": quiz.color } as CSSProperties}
            >
              <div
                className="cover"
                style={{
                  background: quiz.color,
                  color: quiz.ink,
                }}
              >
                <div className="cover-paper">
                  <div className="game-name">
                    {quiz.game.toUpperCase()}
                  </div>

                  <div className="cover-image">
                    {quiz.image}
                  </div>

                  <div className="cover-line" />
                </div>
              </div>

              <div className="card-content">
                <h3>{quiz.title}</h3>

                <p className="teacher">
                  {quiz.teacher}
                </p>

                <div className="game-label">
                  🎮 {quiz.game}
                </div>

                <div className="divider" />

                <div className="info-label">
                  Quiz Code
                </div>

                <div className="code-row">
                  <strong>{quiz.id}</strong>
                </div>

                <div className="info-row">
                  <span>Duration</span>
                  <strong>
                    {quiz.duration} minutes
                  </strong>
                </div>

                <div className="info-row">
                  <span>Total Marks</span>
                  <strong>{quiz.marks}</strong>
                </div>

                <div className="info-row">
                  <span>Submit By</span>
                  <strong className="deadline">
                    {quiz.deadline}
                  </strong>
                </div>

                <button
                  className="open-button"
                  onClick={() => openQuiz(quiz)}
                >
                  Open Quiz
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .quiz-page {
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

        .quiz-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 280px), 1fr)
          );
          gap: 22px;
        }

        .quiz-card {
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

        .game-name {
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .cover-image {
          font-size: 35px;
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

        .game-label {
          display: inline-block;
          background: #f3edff;
          color: #7045e8;
          padding: 6px 10px;
          border-radius: 5px;
          font-size: 12px;
          margin-top: 12px;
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

        .quiz-preview {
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

        .game-header {
          text-align: center;
          margin: 25px 0;
        }

        .game-header h2 {
          font-size: 23px;
          margin-bottom: 10px;
        }

        .game-header p {
          font-size: 13px;
          color: #777184;
          margin: 6px 0;
        }

        .game-info {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(120px, 1fr)
          );
          gap: 15px;
          margin-bottom: 20px;
        }

        .game-info div {
          background: #f8f6fc;
          border: 1px solid #e7e3ee;
          border-radius: 8px;
          padding: 15px;
          text-align: center;
        }

        .game-info span {
          display: block;
          color: #777184;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .game-info strong {
          font-size: 16px;
          color: #7045e8;
        }

        .game-area {
          min-height: 350px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 25px;
          box-sizing: border-box;
        }

        .game-image {
          font-size: 75px;
        }

        .game-area h2 {
          font-size: 25px;
          margin: 20px 0 10px;
        }

        .game-area p {
          font-size: 14px;
        }
      
        .quiz-page { container-type: inline-size; }
        .page-heading { background: linear-gradient(120deg,#321568,#5b21b6,#7045e8); border: 2px solid #45208b; border-radius:14px; padding:24px; color:white; margin-bottom:26px; box-shadow:0 4px 12px rgba(69,32,139,.15); }
        .page-heading p { color:#e9ddff; }
        .quiz-grid { grid-template-columns:repeat(4,minmax(0,1fr)); align-items:stretch; }
        .quiz-card { display:flex; flex-direction:column; min-width:0; border:3px solid var(--subject-color); border-radius:16px; box-shadow:0 5px 15px rgba(0,0,0,.1); transition:transform .2s,box-shadow .2s; }
        .quiz-card:hover { transform:translateY(-4px); box-shadow:0 10px 22px rgba(0,0,0,.16); }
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
        @container (max-width:1150px) { .quiz-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
        @container (max-width:850px) { .quiz-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @container (max-width:520px) { .quiz-grid { grid-template-columns:1fr; gap:18px; } .page-heading { padding:18px; } .card-content { padding:15px; } .quiz-preview { padding:12px; } }
      .code-row { justify-content: center; text-align: center; }
      
.card-content h3 { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; }
.teacher {text-align:center;}
.info-label {text-align:center;}
.back-button {font-weight:700; border:1px solid #6d28d9; color:#5b21b6; background:#ede9fe;}
.quiz-preview {border:2px solid #5b21b6;border-radius:16px;} .game-header h2 { background:linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e); color:#382600; border:1px solid #b88a25; border-radius:9px; text-align:center; padding:14px 12px; font-weight:700; overflow-wrap:anywhere; } .game-header p:last-child {background:#ede9fe;color:#5b21b6;padding:10px;border-radius:7px;font-weight:700;} .game-info div {background:#6d28d9;border:0;} .game-info div:nth-child(2) {background:#1d4ed8;} .game-info div:nth-child(3) {background:#047857;} .game-info span,.game-info strong {color:white;} .game-area {border:2px solid #93c5fd;} .submit-button {background:#047857;}
      `}</style>
    </div>
  );
}
