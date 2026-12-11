"use client";

import { useState } from "react";

export const MINI_QUIZ_GAMES = [
  {
    id: "balloon-pop",
    name: "Balloon Pop",
    icon: "🎈",
    description: "Pop the correct answer",
    color: "#FCE7EF",
  },
  {
    id: "memory-game",
    name: "Memory Game",
    icon: "🃏",
    description: "Flip and match cards",
    color: "#E5EDFF",
  },
  {
    id: "spin-wheel",
    name: "Spin the Wheel",
    icon: "🎡",
    description: "Spin and answer",
    color: "#FFF0D5",
  },
  {
    id: "word-search",
    name: "Word Search",
    icon: "🔠",
    description: "Find hidden words",
    color: "#DDF5E8",
  },
  {
    id: "word-scramble",
    name: "Word Scramble",
    icon: "🔤",
    description: "Arrange the letters",
    color: "#EEE4FF",
  },
  {
    id: "jigsaw-puzzle",
    name: "Jigsaw Puzzle",
    icon: "🧩",
    description: "Complete the picture",
    color: "#DFF4FA",
  },
  {
    id: "quiz-race",
    name: "Quiz Race",
    icon: "🏎️",
    description: "Answer and race forward",
    color: "#FFE8DC",
  },
  {
    id: "crossword",
    name: "Crossword",
    icon: "📝",
    description: "Solve words using clues",
    color: "#E2EFFF",
  },
  {
    id: "sorting-challenge",
    name: "Sorting Challenge",
    icon: "🧺",
    description: "Sort items into groups",
    color: "#DDF4E9",
  },
  {
    id: "tower-builder",
    name: "Tower Builder",
    icon: "🧱",
    description: "Build with correct answers",
    color: "#F6E3FF",
  },
] as const;

export type MiniQuizGame =
  (typeof MINI_QUIZ_GAMES)[number];

const GAME_CARD_COLOURS: Record<string, string> = {
  "balloon-pop": "#6D28D9",
  "memory-game": "#15803D",
  "spin-wheel": "#BE185D",
  "word-search": "#0F766E",
  "word-scramble": "#9F1239",
  "jigsaw-puzzle": "#4338CA",
  "quiz-race": "#1D4ED8",
  "quiz-race-game": "#1D4ED8",
  "crossword": "#3F3F46",
  "sorting-challenge": "#4D7C0F",
  "tower-builder": "#B45309",
  "jump-answer": "#0369A1",
};

type Props = {
  onBack: () => void;
  onSelect: (game: MiniQuizGame) => void;
};

export default function MiniQuizGameSelector({
  onBack,
  onSelect,
}: Props) {
  const [selected, setSelected] =
    useState<MiniQuizGame | null>(null);

  const [search, setSearch] = useState("");

  const filteredGames = MINI_QUIZ_GAMES.filter(
    (game) =>
      `${game.name} ${game.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="mini-game-selector">
      <div className="breadcrumb">
        Dashboard / Quiz / My Quiz / Mini Quiz /
        Choose Game
      </div>

      <div className="selector-panel">
        <div className="selector-header">
          <div>
            <h1>🎮 Choose Your Game</h1>
            <p>
              Select a game template to create an
              exciting learning activity.
            </p>
          </div>

          <button
            type="button"
            className="back-button"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>

        <div className="search-row">
          <input
            type="search"
            aria-label="Search game types"
            placeholder="🔍 Search game types..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <span>
            {filteredGames.length} Games
          </span>
        </div>

        <div className="games-grid">
          {filteredGames.map((game) => (
            <button
              type="button"
              key={game.id}
              style={{ backgroundColor: GAME_CARD_COLOURS[game.id], borderColor: GAME_CARD_COLOURS[game.id] }}
              aria-pressed={selected?.id === game.id}
              className={`game-card ${
                selected?.id === game.id
                  ? "selected"
                  : ""
              }`}
              onClick={() => { setSelected(game); onSelect(game); }}
            >
              <div
                className="game-image"
                style={{ background: "rgba(255,255,255,0.16)" }}
              >
                <span>{game.icon}</span>

                {selected?.id === game.id && (
                  <div className="selected-tick">
                    ✓
                  </div>
                )}
              </div>

              <h3>{game.name}</h3>

              <p>{game.description}</p>

              <div className="select-label">
                {selected?.id === game.id
                  ? "✓ Selected"
                  : "Select Game"}
              </div>
            </button>
          ))}
        </div>

        {filteredGames.length === 0 && (
          <div className="empty-message">
            No matching games found.
          </div>
        )}

        <div className="selector-footer">
          <div className="selection-info">
            {selected ? (
              <>
                <span>{selected.icon}</span>
                <div>
                  <small>Selected Game</small>
                  <strong>{selected.name}</strong>
                </div>
              </>
            ) : (
              <span>Please select a game.</span>
            )}
          </div>

          <button
            type="button"
            className="continue-button"
            disabled={!selected}
            onClick={() => {
              if (selected) onSelect(selected);
            }}
          >
            Continue →
          </button>
        </div>
      </div>

      <style jsx>{`
        .mini-game-selector {
          width: 100%;
          color: #263244;
          font-family: Arial, sans-serif;
        }

        .breadcrumb {
          font-size: 13px;
          color: #788092;
          margin-bottom: 20px;
        }

        .selector-panel {
          background: white;
          border: 1px solid #e5e2ed;
          border-radius: 18px;
          padding: 25px;
        }

        .selector-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 24px;
        }

        .selector-header h1 {
          font-size: 28px;
          font-weight: 800;
          color: #713dd8;
          margin: 0 0 8px;
        }

        .selector-header p {
          color: #788092;
          font-size: 14px;
          margin: 0;
        }

        .back-button {
          background: #f4efff;
          color: #713dd8;
          border: 1px solid #d9c9f7;
          border-radius: 8px;
          padding: 10px 20px;
          cursor: pointer;
          white-space: nowrap;
        }

        .search-row {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .search-row input {
          flex: 1;
          min-width: 0;
          border: 1px solid #ded8eb;
          border-radius: 9px;
          padding: 13px 15px;
          font-size: 14px;
          color: #263244;
          background: white;
          outline: none;
        }

        .search-row input:focus {
          border-color: #713dd8;
        }

        .search-row span {
          font-size: 13px;
          color: #713dd8;
          font-weight: 600;
        }

        .games-grid {
          display: grid;
          grid-template-columns:
            repeat(auto-fill, minmax(190px, 1fr));
          gap: 18px;
        }

        .game-card {
          width: 100%;
          min-width: 0;
          border: 2px solid #e7e3ee;
          border-radius: 14px;
          padding: 12px;
          background: #4c1d95;
          color: #ffffff;
          cursor: pointer;
          text-align: center;
          transition: all 0.2s ease;
        }

        .game-card:hover {
          border-color: #a77aef;
          transform: translateY(-3px);
          box-shadow:
            0 5px 15px rgba(113, 61, 216, 0.12);
        }

        .game-card.selected {
          border-color: #713dd8;
          outline: 3px solid #a78bfa;
          outline-offset: 2px;
          box-shadow:
            0 0 0 2px rgba(113, 61, 216, 0.12);
        }

        .game-image {
          position: relative;
          height: 110px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .game-image span {
          font-size: 58px;
        }

        .selected-tick {
          position: absolute;
          right: 8px;
          top: 8px;
          background: #713dd8;
          color: white;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .game-card h3 {
          font-size: 16px;
          font-weight: 700;
          margin: 14px 0 7px;
        }

        .game-card p {
          color: #ffffff;
          font-size: 12px;
          min-height: 30px;
          margin: 0 0 10px;
        }

        .select-label {
          background: #ffffff;
          color: #4c1d95;
          padding: 9px;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 600;
        }

        .selected .select-label {
          background: #ffffff;
          color: #4c1d95;
        }

        .selector-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: 25px;
          padding-top: 20px;
          border-top: 1px solid #e7e3ee;
        }

        .selection-info {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #788092;
          font-size: 14px;
        }

        .selection-info > span {
          font-size: 16px;
        }

        .selection-info small {
          display: block;
          margin-bottom: 4px;
        }

        .selection-info strong {
          display: block;
          color: #713dd8;
          font-size: 16px;
        }

        .continue-button {
          background: #713dd8;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 13px 28px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .continue-button:disabled {
          background: #d6cce9;
          cursor: not-allowed;
        }

        button:focus-visible {
          outline: 3px solid #a77aef;
          outline-offset: 3px;
        }

        .empty-message {
          padding: 40px;
          text-align: center;
          color: #788092;
        }

        @media (max-width: 600px) {
          .selector-panel {
            padding: 15px;
          }

          .games-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
          }

          .selector-header h1 {
            font-size: 21px;
          }

          .game-image {
            height: 85px;
          }

          .game-image span {
            font-size: 42px;
          }

          .game-card h3 {
            font-size: 14px;
          }

          .selector-footer {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </div>
  );
}
