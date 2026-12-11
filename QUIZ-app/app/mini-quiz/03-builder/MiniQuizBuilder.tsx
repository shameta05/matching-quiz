"use client";

import { useState } from "react";
import BalloonPopGame from "../04-games/01-BalloonPopGame";
import MemoryGame from "../04-games/02-MemoryGame";
import QuizRaceGame from "../04-games/07-QuizRaceGame";
import MiniQuizGameSelector, { type MiniQuizGame } from "../02-game-selector/MiniQuizGameSelector";
import MiniQuizSettings, { type MiniQuizSettingsData } from "../01-settings/MiniQuizSettings";

type Props = { onBack: () => void; quizId: string; initialGame?: MiniQuizGame };
type Step = "select-game" | "settings" | "builder";

export default function MiniQuizBuilder({ onBack, quizId, initialGame }: Props) {
  const [step, setStep] = useState<Step>(initialGame ? "settings" : "select-game");
  const [game, setGame] = useState<MiniQuizGame | null>(initialGame ?? null);
  const [settings, setSettings] = useState<MiniQuizSettingsData>();
  function go(next: Step) {
    if (next === "select-game" && initialGame) { onBack(); return; }
    setStep(next);
    window.scrollTo(0, 0);
  }
  if (step === "select-game" || !game) {
    return <MiniQuizGameSelector onBack={onBack} onSelect={(next) => {
      if (game?.id !== next.id) setSettings(undefined);
      setGame(next); go("settings");
    }} />;
  }
  const supportedGames = ["balloon-pop", "memory-game", "quiz-race", "quiz-race-game"];
  const isSupported = supportedGames.includes(game.id);
  return (
    <div style={{ width: "100%", fontFamily: "Arial, sans-serif", color: "#263244" }}>
      <p style={{ fontSize: 13, color: "#788092" }}>
        Dashboard / Quiz / My Quiz / Mini Quiz /{" "}{step === "settings" ? "Settings" : "Game Builder"}
      </p>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, flexWrap: "wrap", background: "white", border: "1px solid #e5e2ed", borderRadius: 12, padding: 20, marginBottom: 20 }}>
        <strong style={{ color: "#219653" }}>✓ Choose Game</strong>
        <strong style={{ color: step === "settings" ? "#713dd8" : "#219653" }}>{step === "settings" ? "2" : "✓"} Game Settings</strong>
        <strong style={{ color: step === "builder" ? "#713dd8" : "#9292a0" }}>3 Create Game</strong>
      </div>
      <div style={{ background: "white", border: "1px solid #e5e2ed", borderRadius: 16, padding: 25 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", background: game.color, borderRadius: 14, padding: 20, marginBottom: 25 }}>
          <span style={{ fontSize: 55 }}>{game.icon}</span>
          <div style={{ flex: 1 }}><small>Selected Game</small><h2 style={{ margin: "6px 0" }}>{game.name}</h2><p>{game.description}</p></div>
          <button type="button" onClick={() => go("select-game")} style={{ background: "white", color: "#713dd8", border: "1px solid #d9c9f7", borderRadius: 8, padding: "10px 18px", cursor: "pointer" }}>Change Game</button>
        </div>
        {step === "settings" ? (
          <MiniQuizSettings key={game.id} game={game} initialData={settings} onBack={() => go("select-game")} onContinue={(data) => { setSettings(data); go("builder"); }} />
        ) : isSupported ? (
          <div>
            <button type="button" onClick={() => go("settings")} style={{ background: "white", color: "#713dd8", border: "1px solid #d9c9f7", borderRadius: 8, padding: 12, cursor: "pointer", marginBottom: 16 }}>← Back to Settings</button>
            {game.id === "balloon-pop" && <BalloonPopGame quizId={quizId} />}
            {game.id === "memory-game" && <MemoryGame quizId={quizId} settings={settings} />}
            {["quiz-race", "quiz-race-game"].includes(game.id) && <QuizRaceGame key={quizId} quizId={quizId} />}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 30, border: "2px dashed #ded4ef", borderRadius: 12, background: "#faf8ff" }}>
            <h2 style={{ color: "#713dd8" }}>{settings?.title || game.name}</h2>
            <p>Settings accepted. The game editor will appear here when implemented.</p>
            <button type="button" onClick={() => go("settings")} style={{ background: "#713dd8", color: "white", border: 0, borderRadius: 8, padding: 12, cursor: "pointer" }}>← Back to Settings</button>
          </div>
        )}
      </div>
    </div>
  );
}
