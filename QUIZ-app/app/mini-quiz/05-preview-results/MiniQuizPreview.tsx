
"use client";

import { useEffect, useState } from "react";

type Props = {
  quizId: string;
  gameId: string;
  title: string;
  onBack: () => void;
};

type Data = Record<string, any>;

const keys: Record<string, string> = {
  "balloon-pop": "eduvels-balloon-v2-",
  "memory-game": "eduvels-memory-v1-",
  "spin-wheel": "eduvels-spin-v1-",
  "word-search": "eduvels-word-search-v1-",
  "word-scramble": "eduvels-word-scramble-v1-",
  "jigsaw-puzzle": "eduvels-jigsaw-v1-",
  "quiz-race": "eduvels-quiz-race-",
  "quiz-race-game": "eduvels-quiz-race-",
  "crossword": "eduvels.crossword.v1.",
  "sorting-challenge": "eduvels.sorting-challenge.v1.",
  "tower-builder": "eduvels.tower-builder.",
};

const colours = [
  "#6d28d9",
  "#be185d",
  "#4d7c0f",
  "#1d4ed8",
  "#a16207",
  "#3f3f46",
];

export default function MiniQuizPreview({
  quizId,
  gameId,
  title,
  onBack,
}: Props) {
  const [data, setData] = useState<Data | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoaded(false);
    setData(null);
    setError("");

    try {
      const prefix = keys[gameId];

      if (!prefix) {
        setError("Preview is not available for this game.");
        return;
      }

      let raw = localStorage.getItem(prefix + quizId);

      // Support the existing Jigsaw storage key.
      if (!raw && gameId === "jigsaw-puzzle") {
        const oldKey = Object.keys(localStorage).find(
          k => k.startsWith(prefix + quizId + ".jp ")
        );

        if (oldKey) raw = localStorage.getItem(oldKey);
      }

      if (raw) {
        setData(JSON.parse(raw));
      } else {
        setError("No saved game content. Please edit and save the game first.");
      }
    } catch {
      setError("Saved questions could not be loaded.");
    } finally {
      setLoaded(true);
    }
  }, [quizId, gameId]);

  function picture(src?: string) {
    return src ? (
      <img className="preview-image" src={src} alt="Quiz picture" />
    ) : null;
  }

  function card(
    index: number,
    heading: string,
    content: React.ReactNode,
    marks?: number,
    prompt?: string
  ) {
    return (
      <section className="question-card" key={index}>
        <header
          className="question-header"
          
        >
          <strong>{heading}</strong>
          {typeof marks === "number" && (
            <span>{marks} mark(s)</span>
          )}
        </header>
        <div className="question-body">
          {prompt && <div className="main-question" style={{ background: ["#4c1d95", "#164e63", "#1e3a8a", "#831843", "#365314", "#78350f"][index % 6] }}>{prompt}</div>}
          {content}
        </div>
      </section>
    );
  }

  function options(items: Data[] = []) {
    return (
      <div className="answer-row">
        {items.map((a, i) => (
          <div
            key={i}
            className={
              gameId === "balloon-pop"
                ? "balloon-answer"
                : "answer-box"
            }
            style={
              gameId === "balloon-pop"
                ? { background: colours[i % colours.length] }
                : {}
            }
          >
            {picture(a.image)}
            <span>{a.text || a.label || ""}</span>
          </div>
        ))}
      </div>
    );
  }

  function crosswordBoard(grid: Data[]) {
    const cells = new Map<string, number>();
    const numbers = new Map<string, number>();

    grid.forEach((p, i) => {
      numbers.set(
        `${p.x},${p.y}`,
        numbers.get(`${p.x},${p.y}`) ?? i + 1
      );

      (p.letters || []).forEach((_: string, j: number) => {
        const x = p.x + (p.down ? 0 : j);
        const y = p.y + (p.down ? j : 0);
        cells.set(`${x},${y}`, 1);
      });
    });

    if (!cells.size) return <p>No generated grid saved.</p>;

    const coords = Array.from(cells.keys()).map(
      k => k.split(",").map(Number)
    );

    const minX = Math.min(...coords.map(c => c[0]));
    const maxX = Math.max(...coords.map(c => c[0]));
    const minY = Math.min(...coords.map(c => c[1]));
    const maxY = Math.max(...coords.map(c => c[1]));

    return (
      <div className="grid-scroll">
        <div
          className="letter-grid"
          style={{
            gridTemplateColumns:
              `repeat(${maxX - minX + 1}, 34px)`,
          }}
        >
          {Array.from(
            { length: (maxX - minX + 1) * (maxY - minY + 1) },
            (_, i) => {
              const width = maxX - minX + 1;
              const key =
                `${minX + i % width},${minY + Math.floor(i / width)}`;

              return (
                <div
                  key={i}
                  className={
                    cells.has(key)
                      ? "letter-cell"
                      : "empty-cell"
                  }
                >
                  <small>{numbers.get(key)}</small>
                </div>
              );
            }
          )}
        </div>
      </div>
    );
  }

  function renderContent() {
    if (!data) return null;

    switch (gameId) {
      case "memory-game":
        return (data.pairs || []).map((p: Data, i: number) =>
          card(i, `Pair ${i + 1}`, options([p.a, p.b]), undefined, data.instruction || "Find the matching pair.")
        );

      case "spin-wheel":
        return (data.sections || []).map((s: Data, i: number) =>
          card(
            i,
            `Section ${i + 1} — ${s.label || ""}`,
            <>
              {picture(s.image)}
              
              {picture(s.questionImage)}
              {options(s.options)}
              {s.audioText && <p>Listening: {s.audioText}</p>}
            </>,
            s.marks, s.question || s.label || "Answer the question."
          )
        );

      case "word-search":
        return card(
          0,
          "Word Search Puzzle",
          <div className="split-preview">
            <div className="grid-scroll">
              {data.puzzle?.cells?.length ? (
                <div
                  className="letter-grid"
                  style={{
                    gridTemplateColumns:
                      `repeat(${data.size || 8}, 36px)`,
                  }}
                >
                  {data.puzzle.cells.map((letter: string, i: number) => (
                    <div className="letter-cell" key={i}>
                      {letter}
                    </div>
                  ))}
                </div>
              ) : <p>No generated grid saved.</p>}
            </div>
            <div>
              <h3>Words & Clues</h3>
              {(data.words || []).map((w: Data, i: number) => (
                <div className="clue" key={i}>
                  <strong>{i + 1}. </strong>
                  {data.show ? w.word : w.clue || w.kind}
                  {picture(w.image)}
                </div>
              ))}
            </div>
          </div>, undefined, data.instruction || "Find the hidden words."
        );

      case "word-scramble":
        return (data.questions || []).map((q: Data, i: number) =>
          card(
            i,
            `Question ${i + 1}`,
            <>
              
              {picture(q.image)}
              <div className="answer-row">
                {Array.from(
                  new Intl.Segmenter(undefined, {
                    granularity: "grapheme",
                  }).segment(q.word || ""),
                  s => s.segment
                ).reverse().map((letter, j) => (
                  <div
                    key={j}
                    className="scramble-tile"
                    style={{
                      background: colours[j % colours.length],
                    }}
                  >
                    {letter}
                  </div>
                ))}
              </div>
            </>,
            q.marks, q.clue || "Unscramble the letters."
          )
        );

      case "jigsaw-puzzle":
        return (data.questions || []).map((q: Data, i: number) =>
          card(
            i,
            `Puzzle ${i + 1}`,
            <>
              
              <div className="jigsaw-picture">
                {picture(q.image)}
                <div
                  className="jigsaw-lines"
                  style={{
                    gridTemplateColumns: `repeat(${q.n || 3}, 1fr)`,
                    gridTemplateRows: `repeat(${q.n || 3}, 1fr)`,
                  }}
                >
                  {Array.from(
                    { length: (q.n || 3) ** 2 },
                    (_, j) => <div key={j} />
                  )}
                </div>
              </div>
              <p>{q.mode} · {q.n} × {q.n}</p>
            </>,
            q.marks, q.instruction || "Complete the puzzle."
          )
        );

      case "crossword": {
        const sets = data.sets?.length
          ? data.sets
          : [{ id: "legacy", type: "Crossword" }];

        return sets.map((s: Data, i: number) => {
          const grid = (data.grid || []).filter(
            (p: Data) =>
              s.id === "legacy" || p.word?.setId === s.id
          );

          return card(
            i,
            `Set ${i + 1} — ${s.type}`,
            <div className="split-preview">
              {crosswordBoard(grid)}
              <div>
                {[false, true].map(down => (
                  <div key={String(down)}>
                    <h3>{down ? "Down ↓" : "Across →"}</h3>
                    {grid.filter((p: Data) => p.down === down)
                      .map((p: Data, j: number) => (
                        <div className="clue" key={j}>
                          {p.word?.clue}
                          {picture(p.word?.image)}
                          {p.word?.audio && (
                            <audio controls src={p.word.audio} />
                          )}
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            </div>, undefined, data.instruction || "Complete the crossword."
          );
        });
      }

      case "sorting-challenge":
        return (data.sets || []).map((s: Data, i: number) =>
          card(
            i,
            `Set ${i + 1} — ${s.type}`,
            <>
              
              <div className="answer-row">
                {(s.groups || []).map((g: Data, j: number) => (
                  <div className="group-box" key={j}>
                    <strong style={{ background: g.color || colours[j % colours.length] }}>
                      {g.name}
                    </strong>
                    {picture(g.image)}
                    <div className="drop-area">Sort items here</div>
                  </div>
                ))}
              </div>
              {options(s.items)}
            </>, undefined, s.instruction || "Sort the items into the correct groups."
          )
        );

      default: {
        const questions = data.questions || data.qs || [];

        return (
          <div className={gameId === "tower-builder" ? "split-preview" : ""}>
            <div>
              {questions.map((q: Data, i: number) =>
                card(
                  i,
                  `${gameId === "tower-builder" ? "Block" : "Question"} ${i + 1}`,
                  <>
                    
                    {picture(q.image || q.questionImage)}
                    {options(q.answers || q.options)}
                  </>,
                  q.marks ?? data.rules?.points,
                   q.text || q.question || q.questionText || ""
                )
              )}
            </div>
            {gameId === "tower-builder" && (
              <div className="tower-preview">
                <h3>Tower Builder</h3>
                {[...questions].reverse().map((_: Data, i: number) => (
                  <div
                    className="tower-block"
                    key={i}
                    style={{ background: colours[i % colours.length] }}
                  >
                    Block {questions.length - i}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
    }
  }

  return (
    <div className="overall-preview">
      <div className="preview-nav">
        <button onClick={onBack}>← My Mini Quizzes</button>
        <span>Overall Quiz Preview</span>
      </div>

      <div className="preview-title">
        <h1>{data?.title || title}</h1>
        {data?.subtitle && <p>{data.subtitle}</p>}
        <span>Read-only preview</span>
      </div>

      {data?.instruction && (
        <div className="instruction">{data.instruction}</div>
      )}

      {!loaded ? (
        <p>Loading saved questions…</p>
      ) : error ? (
        <div className="notice">{error}</div>
      ) : (
        renderContent()
      )}

      <footer>End of Quiz Preview</footer>

      <style jsx>{`
        .overall-preview {
          background: #f1f0fa;
          padding: 16px;
          border-radius: 12px;
          color: #263244;
          min-width: 0;
        }

        .preview-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 14px;
          color: #4c1d95;
          font-weight: bold;
        }

        .preview-nav button {
          background: #6d28d9;
          color: white;
          border: 0;
          border-radius: 7px;
          padding: 10px 16px;
          cursor: pointer;
        }

        .preview-title {
          background: #312e81;
          color: white;
          text-align: center;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 16px;
        }

        .preview-title h1 {
          margin: 0 0 8px;
          font-size: 26px;
        }

        .preview-title span {
          font-size: 12px;
        }

        .instruction, .notice {
          background: white;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .overall-preview :global(.question-card) {
          background: white;
          border: 1px solid #a5b4fc;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .overall-preview :global(.question-header) {
          color: white;
          background: #164e63;
          font-size: 13px;
          padding: 12px 16px;
          display: flex;
          justify-content: space-between;
        }

        .overall-preview :global(.question-header span) {
          background: #047857;
          color: white;
          padding: 4px 10px;
          border-radius: 6px;
        }

        .overall-preview :global(.question-header) {
          align-items: center;
        }

        .overall-preview :global(.question-body) {
          padding: 14px;
          text-align: center;
        }

        .overall-preview :global(.main-question) {
          color: white;
          font-size: clamp(20px, 2.5vw, 26px);
          font-weight: 700;
          line-height: 1.4;
          padding: 18px 16px;
          border: 2px solid #00000020;
          border-radius: 9px;
          margin-bottom: 16px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          text-align: center;
        }

        .overall-preview :global(.answer-row) {
          display: flex;
          justify-content: center;
          align-items: stretch;
          flex-wrap: wrap;
          gap: 12px;
          margin: 16px 0;
        }

        .overall-preview :global(.answer-box) {
          background: white;
          border: 2px solid #a78bfa;
          padding: 14px 20px;
          border-radius: 8px;
          min-width: 80px;
          display: grid;
          place-items: center;
          gap: 8px;
        }

        .overall-preview :global(.balloon-answer) {
          min-width: 100px;
          min-height: 115px;
          padding: 14px;
          border-radius: 50% 50% 45% 45%;
          color: white;
          display: grid;
          place-content: center;
          font-weight: bold;
        }

        .overall-preview :global(.preview-image) {
          display: block;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 220px;
          object-fit: contain;
          margin: 8px auto;
        }

        .overall-preview :global(.balloon-answer img) {
          max-width: 85px;
          max-height: 85px;
        }

        .overall-preview :global(.split-preview) {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }

        .overall-preview :global(.grid-scroll) {
          overflow: auto;
          padding: 8px;
        }

        .overall-preview :global(.letter-grid) {
          display: grid;
          gap: 3px;
          width: max-content;
          margin: auto;
        }

        .overall-preview :global(.letter-cell) {
          height: 34px;
          border: 1px solid #8b5cf6;
          background: white;
          border-radius: 4px;
          display: grid;
          place-items: center;
          font-weight: bold;
          position: relative;
        }

        .overall-preview :global(.letter-cell small) {
          position: absolute;
          top: 2px;
          left: 3px;
          font-size: 9px;
        }

        .overall-preview :global(.empty-cell) {
          height: 34px;
        }

        .overall-preview :global(.clue) {
          padding: 10px;
          border-bottom: 1px solid #ddd6fe;
          text-align: left;
        }

        .overall-preview :global(.scramble-tile) {
          padding: 12px 16px;
          border-radius: 7px;
          color: white;
          font-size: 24px;
          font-weight: bold;
        }

        .overall-preview :global(.jigsaw-picture) {
          position: relative;
          display: inline-block;
          max-width: 100%;
        }

        .overall-preview :global(.jigsaw-picture img) {
          margin: 0;
        }

        .overall-preview :global(.jigsaw-lines) {
          position: absolute;
          inset: 0;
          display: grid;
        }

        .overall-preview :global(.jigsaw-lines > div) {
          border: 1px solid #ffffffaa;
        }

        .overall-preview :global(.group-box) {
          flex: 1;
          min-width: 100px;
          border: 2px solid #a78bfa;
          border-radius: 8px;
          overflow: hidden;
        }

        .overall-preview :global(.group-box strong) {
          display: block;
          color: white;
          padding: 12px;
        }

        .overall-preview :global(.drop-area) {
          padding: 24px 8px;
          color: #64748b;
        }

        .overall-preview :global(.tower-preview) {
          background: white;
          padding: 20px;
          border-radius: 10px;
          text-align: center;
          position: sticky;
          top: 15px;
        }

        .overall-preview :global(.tower-block) {
          color: white;
          padding: 14px;
          margin: 4px auto;
          max-width: 200px;
          border-radius: 5px;
          font-weight: bold;
        }

        footer {
          text-align: center;
          padding: 20px;
          color: #4c1d95;
          font-size: 13px;
        }

        @media (max-width: 800px) {
          .overall-preview :global(.split-preview) {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
