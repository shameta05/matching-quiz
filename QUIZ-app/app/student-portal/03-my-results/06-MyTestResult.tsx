"use client";

import { useState, type CSSProperties } from "react";

type TestResult = {
  id: string;
  title: string;
  teacher: string;
  subject: string;
  image: string;
  color: string;
  marks: number;
  totalMarks: number;
  totalQuestions: number;
  correct: number;
  wrong: number;
  unanswered: number;
  submittedDate: string;
  reviewUrl: string;
  remarks: string;
};

const results: TestResult[] = [
  {
    id: "TEST-001",
    title: "English – My Family",
    teacher: "Teacher Saraswathy",
    subject: "ENGLISH",
    image: "👨‍👩‍👧‍👦",
    color: "#eee5ff",
    marks: 16,
    totalMarks: 20,
    totalQuestions: 20,
    correct: 16,
    wrong: 3,
    unanswered: 1,
    submittedDate: "7 Dec 2026",
    reviewUrl: "",
    remarks: "Good work. Keep practising.",
  },
  {
    id: "TEST-002",
    title: "Mathematics – Addition",
    teacher: "Teacher Kumar",
    subject: "MATHEMATICS",
    image: "2 + 3 = 5",
    color: "#e1efff",
    marks: 18,
    totalMarks: 20,
    totalQuestions: 20,
    correct: 18,
    wrong: 2,
    unanswered: 0,
    submittedDate: "7 Dec 2026",
    reviewUrl: "",
    remarks: "Excellent work!",
  },
  {
    id: "TEST-003",
    title: "Bahasa Melayu – Kata Nama",
    teacher: "Teacher Devi",
    subject: "BAHASA MELAYU",
    image: "A B C",
    color: "#e0f5e9",
    marks: 21,
    totalMarks: 30,
    totalQuestions: 30,
    correct: 21,
    wrong: 7,
    unanswered: 2,
    submittedDate: "7 Dec 2026",
    reviewUrl: "",
    remarks: "Revise the incorrect answers.",
  },
  {
    id: "TEST-004",
    title: "Science – Animals",
    teacher: "Teacher Priya",
    subject: "SCIENCE",
    image: "🦁 🐘 🦒",
    color: "#fff0d9",
    marks: 15,
    totalMarks: 20,
    totalQuestions: 20,
    correct: 15,
    wrong: 4,
    unanswered: 1,
    submittedDate: "7 Dec 2026",
    reviewUrl: "",
    remarks: "",
  },
];

const darkColors: Record<string, string> = {
  "#eee5ff": "#5b21b6",
  "#e1efff": "#075985",
  "#e0f5e9": "#166534",
  "#fff0d9": "#92400e",
};
function theme(color: string): CSSProperties {
  return { "--subject-color": darkColors[color] || "#5b21b6", "--subject-light": color } as CSSProperties;
}

export default function MyTestResult() {
  const [resultView, setResultView] =
    useState<"grid" | "list">("grid");

  const [selected, setSelected] =
    useState<TestResult | null>(null);

  const [review, setReview] = useState(false);

  function percentage(item: TestResult) {
    return item.totalMarks > 0
      ? Math.round(
          (item.marks / item.totalMarks) * 100
        )
      : 0;
  }

  function openResult(item: TestResult) {
    setSelected(item);
    setReview(false);
  }

  function backToResults() {
    setSelected(null);
    setReview(false);
  }

  const average = results.length
    ? Math.round(
        results.reduce(
          (sum, item) => sum + percentage(item),
          0
        ) / results.length
      )
    : 0;

  return (
    <div className="result-page">
      <div className="page-heading">
        <h1>My Test Result</h1>
        <p>Student Portal / My Result / My Test</p>
      </div>

      {selected ? (
        <div className="detail-box" style={theme(selected.color)}>
          <button
            className="back-button"
            onClick={
              review
                ? () => setReview(false)
                : backToResults
            }
          >
            {review
              ? "← Back to Result"
              : "← Back to My Test Result"}
          </button>

          <div className="detail-heading">
            <h2>{selected.title}</h2>
            <p>{selected.teacher}</p>
            <p>Test Code: {selected.id}</p>
          </div>

          {review ? (
            <>
              <div className="review-header">
                <h3>Review Test Paper</h3>
                <span>Read Only</span>
              </div>

              <div className="review-legend">
                <span className="correct">
                  ✓ Correct Answer
                </span>

                <span className="wrong">
                  ✕ Wrong Answer
                </span>

                <span className="unanswered">
                  — Unanswered
                </span>
              </div>

              {selected.reviewUrl ? (
                <iframe
                  src={selected.reviewUrl}
                  title="Original Test Paper Review"
                  className="review-frame"
                />
              ) : (
                <div className="paper">
                  <div className="paper-heading">
                    <h3>{selected.subject}</h3>
                    <h2>{selected.title}</h2>

                    <p>
                      Marks: {selected.marks} /{" "}
                      {selected.totalMarks}
                    </p>
                  </div>

                  <div className="review-placeholder">
                    <h3>Original Test Paper</h3>

                    <p>
                      The original submitted test
                      paper will appear here after
                      integration.
                    </p>

                    <p>
                      Questions, pictures,
                      instructions, pupil answers,
                      correct answers and individual
                      marks will be displayed.
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="score-box">
                <span>Test Result</span>

                <div className="big-score">
                  {percentage(selected)}%
                </div>

                <strong>
                  {selected.marks} /{" "}
                  {selected.totalMarks} Marks
                </strong>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          percentage(selected)
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="statistics-grid">
                <div className="stat-box">
                  <span>Total Questions</span>
                  <strong>
                    {selected.totalQuestions}
                  </strong>
                </div>

                <div className="stat-box green">
                  <span>Correct</span>
                  <strong>
                    {selected.correct}
                  </strong>
                </div>

                <div className="stat-box red">
                  <span>Wrong</span>
                  <strong>
                    {selected.wrong}
                  </strong>
                </div>

                <div className="stat-box orange">
                  <span>Unanswered</span>
                  <strong>
                    {selected.unanswered}
                  </strong>
                </div>
              </div>

              <div className="detail-row">
                <span>Submitted Date</span>
                <strong>
                  {selected.submittedDate}
                </strong>
              </div>

              <div className="detail-row">
                <span>Status</span>
                <strong className="correct">
                  Completed ✓
                </strong>
              </div>

              {selected.remarks && (
                <div className="remarks-box">
                  <h3>Teacher&apos;s Remarks</h3>
                  <p>{selected.remarks}</p>
                </div>
              )}

              <button
                className="primary-button"
                onClick={() => setReview(true)}
              >
                Review Test Paper
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="summary-grid">
            <div className="summary-box">
              <span>Completed Tests</span>
              <strong>{results.length}</strong>
            </div>

            <div className="summary-box">
              <span>Average Score</span>
              <strong>{average}%</strong>
            </div>

            <div className="summary-box">
              <span>Highest Score</span>
              <strong>
                {Math.max(
                  0,
                  ...results.map(percentage)
                )}%
              </strong>
            </div>
          </div>

          <div className="result-view-buttons">
          <button type="button"
            aria-pressed={resultView === "grid"}
            onClick={() => setResultView("grid")}>
            ▦ Grid
          </button>
          <button type="button"
            aria-pressed={resultView === "list"}
            onClick={() => setResultView("list")}>
            ☰ List
          </button>
        </div>
        
    {resultView === "list" && (
      <div className="edu-table-wrapper">
        <table className="edu-result-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Code</th>
              <th>Title</th>
<th>Learning Standard</th>
              <th>Teacher</th>
              <th>Date Released</th>
              <th>Marks</th>
              <th>%</th>
              <th>Pass / Fail</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item, index) => (
              <tr key={item.id} style={theme(item.color)}>
                <td>{index + 1}</td>
                <td className="table-code">{item.id}</td>
                <td className="table-title">{item.title}</td>
        <td className="learning-standard">
          {(item as typeof item & {
            learningStandard?: string
          }).learningStandard?.trim() || "—"}
        </td>
        
                <td>{item.teacher}</td>
                <td>—</td>
                <td>
                  {item.marks === null
                    ? "Pending"
                    : `${item.marks} / ${item.totalMarks}`}
                </td>
                <td>
                  {item.marks === null
                    ? "—"
                    : `${percentage(item)}%`}
                </td>
                <td>—</td>
                <td>
                  <div className="table-actions">
                    <button className="table-view"
                      onClick={() => { openResult(item); }}>
                      View
                    </button>
                    <button className="table-review" onClick={() => { setSelected(item); setReview(true); }}>Review</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    <div className={`result-grid ${resultView === "list" ? "simple-list" : "compact-grid"}`}>
            {results.map((item) => (
              <div
                className="result-card"
                key={item.id}
                style={theme(item.color)}
              >
                <div
                  className="cover"
                  style={{
                    background: darkColors[item.color] || "#5b21b6",
                  }}
                >
                  <div className="cover-paper">
                    <span>{item.subject}</span>

                    <div className="cover-image">
                      {item.image}
                    </div>
                  </div>
                </div>

                <div className="card-content">
                  <h3>{item.title}</h3>

                  <p className="teacher">
                    {item.teacher}
                  </p>

                  <div className="divider" />

                  <div className="detail-row">
                    <span>Test Code</span>
                    <strong className="code">
                      {item.id}
                    </strong>
                  </div>

                  <div className="card-score">
                    <span>Marks Obtained</span>

                    <div className="percentage">
                      {percentage(item)}%
                    </div>

                    <strong>
                      {item.marks} /{" "}
                      {item.totalMarks}
                    </strong>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              0,
                              percentage(item)
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="detail-row">
                    <span>Total Questions</span>
                    <strong>
                      {item.totalQuestions}
                    </strong>
                  </div>

                  <div className="detail-row">
                    <span>Submitted Date</span>
                    <strong>
                      {item.submittedDate}
                    </strong>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() =>
                      openResult(item)
                    }
                  >
                    View Result
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => {
                      setSelected(item);
                      setReview(true);
                    }}
                  >
                    Review Test Paper
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <style jsx>{`
        .result-page {
          width: 100%;
          font-family: Arial, sans-serif;
          color: #29243b;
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

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(140px, 1fr)
          );
          gap: 16px;
          margin-bottom: 25px;
        }

        .summary-box {
          background: white;
          border: 1px solid #e7e3ee;
          border-radius: 12px;
          padding: 20px;
        }

        .summary-box span {
          display: block;
          font-size: 13px;
          color: #777184;
          margin-bottom: 12px;
        }

        .summary-box strong {
          font-size: 30px;
          color: #7045e8;
        }

        .result-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 22px;
        }

        .result-card {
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
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          box-shadow: 0 4px 12px
            rgba(0, 0, 0, 0.08);
        }

        .cover-paper span {
          font-size: 11px;
          font-weight: bold;
          color: #7045e8;
          letter-spacing: 1px;
        }

        .cover-image {
          font-size: 32px;
          font-weight: bold;
        }

        .card-content {
          padding: 20px;
        }

        .card-content h3 {
          font-size: 17px;
          margin: 0 0 8px;
        }

        .teacher {
          color: #777184;
          font-size: 13px;
          margin: 0;
        }

        .divider {
          border-top: 1px solid #eeeaf4;
          margin: 18px 0;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          margin: 15px 0;
        }

        .detail-row span {
          color: #777184;
        }

        .code {
          color: #7045e8;
        }

        .card-score,
        .score-box {
          background: #f7f3ff;
          border: 1px solid #e8dfff;
          border-radius: 10px;
          padding: 20px;
          text-align: center;
          margin: 18px 0;
        }

        .card-score span,
        .score-box span {
          display: block;
          font-size: 13px;
          color: #777184;
        }

        .percentage {
          font-size: 35px;
          font-weight: bold;
          color: #7045e8;
          margin: 12px 0;
        }

        .big-score {
          font-size: 58px;
          font-weight: bold;
          color: #7045e8;
          margin: 15px 0;
        }

        .score-box strong {
          font-size: 22px;
        }

        .progress-track {
          height: 8px;
          background: #e6dafa;
          border-radius: 10px;
          overflow: hidden;
          margin-top: 18px;
        }

        .progress-fill {
          height: 100%;
          background: #7045e8;
          border-radius: 10px;
        }

        .answer-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin: 20px 0;
        }

        .answer-summary div {
          padding: 14px 5px;
          border-radius: 8px;
          text-align: center;
        }

        .answer-summary strong {
          display: block;
          font-size: 23px;
          margin-bottom: 7px;
        }

        .answer-summary span {
          font-size: 11px;
        }

        .green {
          background: #e9f8ef;
          color: #16803d;
        }

        .red {
          background: #fff0f0;
          color: #dc2626;
        }

        .orange {
          background: #fff5e5;
          color: #d97706;
        }

        .correct {
          color: #16a34a;
        }

        .wrong {
          color: #dc2626;
        }

        .unanswered {
          color: #d97706;
        }

        .primary-button,
        .secondary-button {
          width: 100%;
          border-radius: 7px;
          padding: 13px 15px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 12px;
        }

        .primary-button {
          background: #7045e8;
          color: white;
          border: 1px solid #7045e8;
        }

        .primary-button:hover {
          background: #5c34cc;
        }

        .secondary-button {
          background: white;
          color: #7045e8;
          border: 1px solid #7045e8;
        }

        .secondary-button:hover {
          background: #f3edff;
        }

        .detail-box {
          background: white;
          border: 1px solid #e7e3ee;
          border-radius: 12px;
          padding: 25px;
        }

        .back-button {
          background: #f3edff;
          color: #7045e8;
          border: none;
          border-radius: 6px;
          padding: 10px 15px;
          cursor: pointer;
        }

        .detail-heading {
          margin: 25px 0;
        }

        .detail-heading h2 {
          font-size: 23px;
          margin-bottom: 10px;
        }

        .detail-heading p {
          font-size: 13px;
          color: #777184;
          margin: 6px 0;
        }

        .statistics-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(120px, 1fr)
          );
          gap: 12px;
          margin: 25px 0;
        }

        .stat-box {
          border: 1px solid #e7e3ee;
          border-radius: 9px;
          padding: 20px 10px;
          text-align: center;
        }

        .stat-box span {
          display: block;
          font-size: 12px;
          margin-bottom: 12px;
        }

        .stat-box strong {
          font-size: 30px;
        }

        .remarks-box {
          background: #f8f6fc;
          border-left: 4px solid #7045e8;
          border-radius: 7px;
          padding: 18px;
          margin: 25px 0;
        }

        .remarks-box h3 {
          font-size: 15px;
          margin: 0 0 10px;
        }

        .remarks-box p {
          font-size: 14px;
          margin: 0;
          color: #625b70;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #e7e3ee;
          padding-bottom: 15px;
        }

        .review-header h3 {
          font-size: 18px;
          margin: 0;
        }

        .review-header span {
          background: #f0edf5;
          color: #777184;
          font-size: 12px;
          padding: 6px 12px;
          border-radius: 5px;
        }

        .review-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          font-size: 13px;
          font-weight: 600;
          margin: 20px 0;
        }

        .paper {
          max-width: 794px;
          min-height: 650px;
          background: white;
          border: 1px solid #ddd;
          margin: 25px auto;
          padding: 30px;
          box-sizing: border-box;
        }

        .paper-heading {
          text-align: center;
          border-bottom: 2px solid #29243b;
          padding-bottom: 20px;
        }

        .paper-heading h3 {
          font-size: 14px;
        }

        .paper-heading h2 {
          font-size: 22px;
        }

        .paper-heading p {
          font-weight: bold;
          color: #7045e8;
        }

        .review-placeholder {
          background: #faf8ff;
          border: 1px dashed #d8c9f2;
          border-radius: 8px;
          padding: 40px 20px;
          text-align: center;
          margin-top: 30px;
        }

        .review-placeholder h3 {
          color: #7045e8;
        }

        .review-placeholder p {
          font-size: 13px;
          color: #777184;
          line-height: 1.6;
        }

        .review-frame {
          width: 100%;
          min-height: 900px;
          border: 1px solid #ddd;
          margin-top: 20px;
        }

        

        /* Approved EDUVELS dark subject theme */
        .result-page { container-type: inline-size; }
        .page-heading { background: linear-gradient(120deg,#321568,#5b21b6,#7045e8); border: 2px solid #45208b; border-radius: 14px; padding: 24px; color: white; box-shadow: 0 4px 12px #45208b26; }
        .page-heading p { color: #e9ddff; }
        .summary-box { background: #5b21b6; border: 2px solid #5b21b6; color: white; box-shadow: 0 4px 12px #00000015; }
        .summary-box:nth-child(2) { background: #166534; border-color: #166534; }
        .summary-box:nth-child(3) { background: #92400e; border-color: #92400e; }
        .summary-box:nth-child(4) { background: #075985; border-color: #075985; }
        .summary-box span, .summary-box strong { color: white !important; }
        .result-grid { grid-template-columns: repeat(4,minmax(0,1fr)); align-items: stretch; }
        .result-card { min-width: 0; display: flex; flex-direction: column; border: 3px solid var(--subject-color); border-radius: 16px; box-shadow: 0 5px 15px #0000001a; transition: transform .2s, box-shadow .2s; }
        .result-card:hover { transform: translateY(-4px); box-shadow: 0 10px 22px #00000026; }
        .cover { padding: 16px; box-sizing: border-box; color: white; }
        .cover-paper { width: 100%; max-width: 230px; height: 135px; background: #ffffff1f; border: 2px solid #ffffff66; border-radius: 12px; box-shadow: none; box-sizing: border-box; text-align: center; padding: 10px; }
        .cover-paper span, .cover-image { color: white; }
        .card-content { padding: 18px; flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .card-content h3, .detail-heading h2, .code, .percentage, .score, .big-score { color: var(--subject-color); font-weight: 700; }
        .card-score, .score-box, .game-label { background: var(--subject-light); border-color: var(--subject-color); }
        .game-label { color: var(--subject-color); align-self: flex-start; }
        .progress-fill { background: var(--subject-color); }
        .progress-track { background: #00000015; }
        .detail-row { flex-wrap: wrap; gap: 6px; }
        .detail-row strong { text-align: right; }
        .result-button, .view-button, .primary-button { background: var(--subject-color); border: 1px solid var(--subject-color); border-radius: 9px; color: white; box-sizing: border-box; }
        .result-button:hover, .view-button:hover, .primary-button:hover { background: var(--subject-color); filter: brightness(1.15); }
        .secondary-button, .back-button { color: var(--subject-color); border: 1px solid var(--subject-color); border-radius: 9px; box-sizing: border-box; }
        .secondary-button:hover, .back-button:hover { background: var(--subject-light); }
        .detail-box { border: 3px solid var(--subject-color); border-radius: 16px; }
        .remarks-box { border-left-color: var(--subject-color); }
        .answer-summary { gap: 4px; }
        .answer-summary span { font-size: 10px; overflow-wrap: anywhere; }
        .card-content .result-button, .card-content .primary-button { margin-top: auto; }
        .card-content .detail-row:last-of-type { margin-bottom: 22px; }
        @container (max-width: 1150px) { .result-grid { grid-template-columns: repeat(3,minmax(0,1fr)); } }
        @container (max-width: 850px) { .result-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @container (max-width: 520px) { .result-grid { grid-template-columns: 1fr; } .detail-box { padding: 12px; } .page-heading { padding: 18px; } }
      
        /* EDUVELS result detail design */
        .card-content h3, .detail-heading {
          background: linear-gradient(110deg,#c99a2e,#f6d675,#c99a2e);
          color:#382600; border:1px solid #b88a24; border-radius:12px;
          padding:16px; text-align:center;
        }
        .detail-heading h2 { color:#382600; margin:0 0 10px; font-weight:700; }
        .detail-heading p { color:#493500; text-align:center; }
        .detail-heading p:last-of-type { display:table; margin:12px auto 0; background:#fff5d8; border:1px solid #d5ad49; padding:8px 16px; border-radius:8px; font-weight:700; }
        .teacher { text-align:center; }
        .detail-heading .game-label { display:table; margin:12px auto 0; background:#4c1d95; color:white; padding:9px 20px; }
        .detail-box .score-box { background:linear-gradient(135deg,#14532d,#166534); border:2px solid #15803d; color:white; box-shadow:0 4px 12px #14532d22; }
        .detail-box .score-box span, .detail-box .score-box .score, .detail-box .score-box .big-score, .detail-box .score-box strong { color:white; }
        .detail-box .score-box .progress-track { background:#ffffff35; }
        .detail-box .score-box .progress-fill { background:#86efac; }
        .detail-box > .detail-row { background:#eff6ff; border:1px solid #93c5fd; padding:14px 18px; border-radius:9px; }
        .detail-box > .detail-row span { color:#1e40af; font-weight:600; }
        .detail-box > .detail-row:has(.marked), .detail-box > .detail-row:has(.correct) { background:#dcfce7; border-color:#86efac; }
        .detail-box > .detail-row:has(.marked) span, .detail-box > .detail-row:has(.correct) span { color:#166534; }
        .detail-box .marked, .detail-box .correct { color:#166534 !important; }
        .back-button { font-weight:700; padding:12px 18px; }
        .remarks-box { background:#fffbeb; border:1px solid #d97706; border-radius:12px; padding:0; overflow:hidden; }
        .remarks-box h3 { background:#92400e; color:white; padding:14px 18px; margin:0; font-weight:700; }
        .remarks-box p { padding:18px; color:#78350f; }
        .detail-box > h3, .review-header { background:#4c1d95; color:white; padding:15px 18px; border:1px solid #5b21b6; border-radius:10px; margin:20px 0 12px; font-weight:700; }
        .review-header span { background:#ffffff26; color:white; border:1px solid #ffffff66; }
        .review-legend { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; }
        .review-legend .wrong { color:#b91c1c; }
        .review-legend .unanswered { color:#92400e; }
        .statistics-grid .stat-box { background:#1e40af; color:white; border:2px solid #1e40af; border-radius:12px; }
        .statistics-grid .green { background:#166534; border-color:#166534; }
        .statistics-grid .red { background:#b91c1c; border-color:#b91c1c; }
        .statistics-grid .orange { background:#92400e; border-color:#92400e; }
        .paper { border:2px solid #c4b5fd; border-radius:10px; box-shadow:0 4px 15px #4c1d9512; }
        .paper-heading p { background:#ede9fe; border:1px solid #c4b5fd; padding:12px; border-radius:8px; color:#4c1d95; }
        .review-placeholder, .empty-file { border:1px dashed var(--subject-color,#5b21b6); background:#f5f3ff; color:#4c1d95; }
        .game-review { border:2px solid var(--subject-color); }
        .game-review h2 { background:#4c1d95; color:white; border-radius:10px; padding:12px 24px; }
        .game-review strong { background:#14532d; color:white; border-radius:10px; padding:14px 24px; }
        .read-only { background:#374151; color:white; border-color:#374151; }
        .file-box { background:#eff6ff; border:1px solid #93c5fd; flex-wrap:wrap; }
        .download-button { display:inline-block; text-align:center; text-decoration:none; background:#1d4ed8; color:white; border:1px solid #1d4ed8; border-radius:9px; padding:12px 18px; font-size:14px; font-weight:600; }
        .download-button:disabled { background:#e5e7eb; color:#6b7280; border-color:#d1d5db; cursor:not-allowed; }
        .file-preview, .review-frame { box-sizing:border-box; border:2px solid #c4b5fd; border-radius:10px; }
        @container (max-width:520px) { .paper { padding:16px; } .game-image { font-size:48px; } .detail-heading { padding:12px; } }

      
        /* Compact A4-style result detail; list cards unchanged */
        .detail-box { width:100%; max-width:794px; margin:0 auto; box-sizing:border-box; padding:20px; }
        .detail-box .detail-heading { margin:16px 0; padding:14px; }
        .detail-box .detail-heading h2 { margin:0 0 6px; font-size:21px; }
        .detail-box .score-box { padding:16px 20px; margin:14px 0; }
        .detail-box .score, .detail-box .big-score { font-size:42px; margin:6px 0; line-height:1.15; }
        .detail-box .score-box strong { font-size:19px; }
        .detail-box .progress-track { margin-top:12px; }
        .detail-box > .detail-row { margin:10px 0; padding:10px 14px; }
        .detail-box .statistics-grid { margin:14px 0; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
        .detail-box .stat-box { padding:12px 6px; }
        .detail-box .stat-box strong { font-size:24px; }
        .detail-box .paper { width:100%; }
        .detail-box .game-review { min-height:280px; padding:20px 15px; }
        @container (max-width:520px) { .detail-box { padding:12px; } .detail-box .statistics-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      
      .result-view-buttons {
        display:flex;
        justify-content:flex-end;
        gap:8px;
        margin-bottom:12px;
      }
      .result-view-buttons button {
        padding:8px 16px;
        border:1px solid #6d28d9;
        border-radius:6px;
        background:white;
        color:#6d28d9;
        font-weight:600;
        cursor:pointer;
      }
      .result-view-buttons button[aria-pressed=true] {
        background:#6d28d9;
        color:white;
      }
      .result-grid.simple-list {
        grid-template-columns:1fr;
      }
      .result-grid .cover {
        display:none;
      }
      .result-grid .card-content {
        padding:12px;
        gap:6px;
      }
      .result-grid .card-content h3 {
        padding:10px;
        font-size:14px;
      }
      .result-grid .card-score {
        padding:10px;
        margin:6px 0;
      }

/* Standard compact result layout */
.result-grid.compact-grid {
  grid-template-columns:repeat(auto-fill,minmax(210px,1fr));
  gap:12px;
  align-items:stretch;
}
.result-grid .result-card {
  min-height:0;
}
.result-grid .card-content {
  padding:10px;
  gap:6px;
}
.result-grid .card-content h3 {
  margin:0;
  padding:8px;
  font-size:13px;
}
.result-grid .card-content .detail-row {
  padding:4px 0;
  margin:0;
  min-height:0;
  font-size:12px;
}
.result-grid .card-content .detail-row:last-of-type {
  margin-bottom:6px;
}
.result-grid .card-score {
  padding:8px;
  margin:4px 0;
}
.result-grid .percentage {
  font-size:20px;
  margin:4px 0;
}
.result-grid .result-button,
.result-grid .primary-button {
  padding:8px 12px;
  min-height:32px;
  font-size:12px;
}
.result-grid.simple-list {
  grid-template-columns:1fr;
  gap:8px;
}
.simple-list .card-content {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(110px,1fr));
  align-items:center;
  gap:10px;
}
.simple-list .card-content h3 {
  font-size:12px;
}
.simple-list .card-score {
  margin:0;
  padding:6px;
}
.simple-list .card-content button {
  margin:0;
}
.simple-list .card-content hr {
  display:none;
}

/* FINAL STANDARD RESULT BOXES */
.result-grid.compact-grid {
  grid-template-columns:repeat(auto-fill,minmax(200px,240px));
  gap:12px;
  justify-content:start;
}
.result-grid .result-card {
  min-height:0;
  height:auto;
  border-radius:9px;
}
.result-grid .cover,
.result-grid .divider,
.result-grid .progress-track,
.result-grid .game-label,
.result-grid .detail-row:not(:has(.code)) {
  display:none !important;
}
.result-grid .card-content {
  display:flex;
  flex-direction:column;
  padding:10px;
  gap:6px;
  min-height:0;
}
.result-grid .card-content h3 {
  margin:0;
  padding:8px;
  font-size:13px;
  line-height:1.4;
}
.result-grid .teacher {
  margin:0;
  padding:0;
  font-size:11px;
}
.result-grid .detail-row {
  padding:2px;
  margin:0;
  min-height:0;
  justify-content:center;
}
.result-grid .detail-row:has(.code) > span {
  display:none;
}
.result-grid .card-score {
  display:flex;
  flex-direction:row;
  align-items:center;
  justify-content:center;
  gap:12px;
  padding:8px;
  margin:0;
  min-height:0;
}
.result-grid .card-score > span {
  display:none;
}
.result-grid .card-score strong {
  font-size:13px;
  margin:0;
}
.result-grid .percentage {
  font-size:20px;
  margin:0;
}
.result-grid .pending-box {
  padding:8px;
  margin:0;
  font-size:12px;
}
.result-grid .card-content button {
  padding:7px 10px;
  margin:0;
  min-height:30px;
  font-size:12px;
}
.result-grid.simple-list {
  grid-template-columns:1fr;
  gap:8px;
}
.result-grid.simple-list .card-content {
  display:grid;
  grid-template-columns:minmax(160px,2fr) minmax(90px,1fr) 90px minmax(110px,1fr) 100px;
  align-items:center;
  gap:10px;
  padding:8px 12px;
}
.simple-list .card-content h3 {
  grid-column:1;
  grid-row:1;
}
.simple-list .teacher {
  grid-column:2;
  grid-row:1;
}
.simple-list .detail-row:has(.code) {
  grid-column:3;
  grid-row:1;
}
.simple-list .card-score,
.simple-list .pending-box {
  grid-column:4;
  grid-row:1;
}
.simple-list .primary-button,
.simple-list .result-button {
  grid-column:5;
  grid-row:1;
}
.simple-list .secondary-button {
  grid-column:5;
  grid-row:2;
}
@media(max-width:750px) {
  .result-grid.simple-list .card-content {
    display:flex;
    flex-direction:row;
    flex-wrap:wrap;
    align-items:center;
  }
  .simple-list .card-content h3 {
    flex:1 1 100%;
  }
}

      .edu-table-wrapper {
        width:100%;
        overflow-x:auto;
        border:1px solid #ddd6fe;
        border-radius:8px;
        background:white;
      }
      .edu-result-table {
        width:100%;
        border-collapse:collapse;
        font-size:14px;
        font-weight:600;
      }
      .edu-result-table th {
        background:#5b21b6;
        color:white;
        padding:12px 10px;
        text-align:center;
        white-space:nowrap;
        font-weight:700;
      }
      .edu-result-table td {
        padding:10px;
        height:52px;
        border-bottom:1px solid #e5e7eb;
        text-align:center;
        vertical-align:middle;
      }
      .edu-result-table tbody tr:hover {
        background:#f5f3ff;
      }
      .edu-result-table .table-title {
        text-align:left;
        font-weight:700;
        min-width:150px;
      }
      .table-code {
        white-space:nowrap;
        color:#5b21b6;
        font-weight:700;
      }
      .table-actions {
        display:flex;
        align-items:center;
        justify-content:center;
        gap:6px;
        white-space:nowrap;
      }
      .table-actions button {
        padding:7px 12px;
        border-radius:5px;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
      }
      .table-view {
        background:#5b21b6;
        color:white;
        border:1px solid #5b21b6;
      }
      .table-review {
        background:white;
        color:#5b21b6;
        border:1px solid #5b21b6;
      }
      .result-grid.simple-list {
        display:none !important;
      }
    
/* BOXED RESULT TABLE */
.edu-result-table {
  width:100%;
  border-collapse:collapse;
  border:1px solid #b9a7d4;
  font-size:14px;
}
.edu-result-table th,
.edu-result-table td {
  border:1px solid #b9a7d4 !important;
  padding:10px 12px;
  vertical-align:middle;
  text-align:center;
  font-weight:600;
}
.edu-result-table th {
  background:#5b21b6;
  color:white;
  font-weight:700;
  height:44px;
}
.edu-result-table td {
  height:50px;
}
.edu-result-table td.table-title {
  text-align:left;
  font-weight:600;
}
.edu-result-table tbody tr:nth-child(even) {
  background:#f5f3ff;
}
.edu-result-table .table-actions {
  display:flex;
  justify-content:center;
  align-items:center;
  gap:6px;
}
.edu-result-table .table-actions button {
  width:72px;
  height:32px;
  padding:0;
  font-size:12px;
  font-weight:700;
  border-radius:5px;
}
`}</style>
    </div>
  );
}
