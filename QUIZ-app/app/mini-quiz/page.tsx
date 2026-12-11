"use client";
import "./07-styles/MiniQuizTheme.css";
import { publishQuizToClasses } from "../shared/AssignmentStorage";
import { getSubjectJoiningRequests } from "../shared/JoiningRequestStorage";
import { loadTeacherPortalData } from "../teacher-portal/12-utils/TeacherPortalStorage";
import MiniQuizPreview from "./05-preview-results/MiniQuizPreview";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import MiniQuizGameSelector, { MINI_QUIZ_GAMES, type MiniQuizGame } from "./02-game-selector/MiniQuizGameSelector";
import MiniQuizSettings, { DEFAULT_MINI_QUIZ_SETTINGS, type MiniQuizSettingsData } from "./01-settings/MiniQuizSettings";
import BalloonPopGame from "./04-games/01-BalloonPopGame";
import MemoryGame from "./04-games/02-MemoryGame";
import SpinTheWheelGame from "./04-games/03-SpinTheWheelGame";
import WordSearchGame from "./04-games/04-WordSearchGame";
import WordScrambleGame from "./04-games/05-WordScrambleGame";
import JigsawPuzzleGame from "./04-games/06-JigsawPuzzleGame";
import QuizRaceGame from "./04-games/07-QuizRaceGame";
import CrosswordGame from "./04-games/08-CrosswordGame";
import SortingChallengeGame from "./04-games/09-SortingChallengeGame";
import TowerBuilderGame from "./04-games/10-TowerBuilderGame";

type RecordData = { id: string; game: MiniQuizGame; settings?: MiniQuizSettingsData; createdAt?: string; updatedAt?: string; quizCode?: string };
const KEY = "eduvels.mini-quiz.library.v1";
function formatDateTime(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Not recorded";
  return new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur", day: "2-digit", month: "2-digit",
    year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
  }).format(new Date(value));
}
const PREFIXES: Record<string, string> = {
  "balloon-pop": "BP", "memory-game": "MG", "spin-wheel": "SW",
  "word-search": "WS", "word-scramble": "WC", "jigsaw-puzzle": "JP",
  "quiz-race": "QR", "quiz-race-game": "QR", "crossword": "CW",
  "sorting-challenge": "SC", "tower-builder": "TB", "jump-answer": "JA",
};
const GAME_COLOURS: Record<string, string> = {
  "balloon-pop": "#6D28D9", "memory-game": "#15803D",
  "spin-wheel": "#BE185D", "word-search": "#0F766E",
  "word-scramble": "#9F1239", "jigsaw-puzzle": "#4338CA",
  "quiz-race": "#1D4ED8", "quiz-race-game": "#1D4ED8",
  "crossword": "#3F3F46", "sorting-challenge": "#4D7C0F",
  "tower-builder": "#B45309", "jump-answer": "#0369A1",
};
function quizCode(r: RecordData) { return r.quizCode || "Pending"; }
function assignCodes(records: RecordData[]): RecordData[] {
  const counterKey = KEY + ".code-counters.v1";
  const counters: Record<string, number> = JSON.parse(localStorage.getItem(counterKey) || "{}");
  for (const r of records) {
    const match = r.quizCode?.match(/^([A-Z]+)-(\d+)$/);
    if (match) counters[match[1]] = Math.max(counters[match[1]] || 0, Number(match[2]));
  }
  const used = new Set<string>();
  const next = records.map(r => {
    if (r.quizCode && !used.has(r.quizCode)) { used.add(r.quizCode); return r; }
    const prefix = PREFIXES[r.game.id] || "MQ";
    const n = (counters[prefix] || 0) + 1;
    counters[prefix] = n;
    const code = `${prefix}-${String(n).padStart(6, "0")}`;
    used.add(code);
    return {...r, quizCode: code};
  });
  localStorage.setItem(counterKey, JSON.stringify(counters));
  return next;
}
function stamp(value?: string) { return Date.parse(value || "") || 0; }
export default function MiniQuizPage() {
 const router = useRouter();
 const [records,setRecords] = useState<RecordData[]>([]);
 const [current,setCurrent] = useState<RecordData|null>(null);
 const [step,setStep] = useState<"category"|"list"|"choose"|"settings"|"builder"|"preview">("category");
 const [search,setSearch] = useState("");
 const [category,setCategory] = useState("");
 const [subject,setSubject] = useState("");
 const [year,setYear] = useState("");
 const [sort,setSort] = useState("latest");
 const [view,setView] = useState<"list"|"grid">("grid");
 const [copied,setCopied] = useState("");
 const visible = records.map((r,index)=>({r,index})).filter(({r})=>
   (!category || r.game.id===category) && (!subject || r.settings?.subject===subject) &&
   (!year || r.settings?.className===year) &&
   `${r.settings?.title || r.game.name} ${quizCode(r)}`.toLowerCase().includes(search.trim().toLowerCase())
 ).sort((a,b)=>{
   if(sort==="az") return (a.r.settings?.title || a.r.game.name).localeCompare(b.r.settings?.title || b.r.game.name);
   const date = (r:RecordData)=>stamp(sort==="updated"?r.updatedAt || r.createdAt:r.createdAt);
   const x=date(a.r), y=date(b.r);
   if(!x || !y) return x ? -1 : y ? 1 : b.index-a.index;
   return (sort==="oldest"?x-y:y-x) || b.index-a.index;
 }).map(({r})=>r);
 const libraryRef = useRef<HTMLElement>(null);
 useEffect(() => {
    if (step === "list") {
      libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [step]);
 const [ready,setReady] = useState(false);
 const [error,setError] = useState("");
 const [expanded,setExpanded] = useState(true);
 const [menu,setMenu] = useState("My Quiz");
 useEffect(()=>{try {
  const params = new URLSearchParams(window.location.search);

setMenu(params.get("menu") || "My Quiz");

if (params.get("view") === "list") {
  setStep("list");
}
   const saved = JSON.parse(localStorage.getItem(KEY)||"[]") as RecordData[];
   const old = JSON.parse(localStorage.getItem("eduvels.quiz.drafts.v1")||"[]");
   if(!Array.isArray(saved)||!Array.isArray(old)) throw Error();
   const migrated = old.filter(q=>q.category==="MINI QUIZ"&&!saved.some(r=>r.id===q.id)).map(q=>({id:q.id,game:MINI_QUIZ_GAMES.find(g=>g.id===q.game?.id)||MINI_QUIZ_GAMES[0],settings:{...DEFAULT_MINI_QUIZ_SETTINGS,title:q.details?.name||"Untitled Mini Quiz",description:q.details?.description||"",subject:q.details?.subject||"English",level:q.details?.level||"Primary",className:q.details?.year||"Year 1"}}));
   // Persist migration once; deleted records must not reappear.
   const marker=KEY+".migrated";
   const all=assignCodes(localStorage.getItem(marker)?saved:[...saved,...migrated]);
   localStorage.setItem(KEY,JSON.stringify(all));
   if(!localStorage.getItem(marker)){localStorage.setItem(KEY,JSON.stringify(all));localStorage.setItem(marker,"1");}
   setRecords(all);setReady(true);
 }catch{setError("Saved quizzes could not be loaded. Existing data has not been intentionally removed.");}},[]);
 useEffect(()=>{const reset=()=>{setCurrent(null);setStep("category");}; const restore=(event:PageTransitionEvent)=>{if(event.persisted)reset();}; window.addEventListener("pageshow",restore);window.addEventListener("popstate",reset);return()=>{window.removeEventListener("pageshow",restore);window.removeEventListener("popstate",reset);};},[]);
 function go(s:typeof step){if(s==="list"||s==="category")setCurrent(null);setStep(s);window.scrollTo(0,0);}
 function persist(next:RecordData[]){try{const coded=assignCodes(next);localStorage.setItem(KEY,JSON.stringify(coded));setRecords(coded);setError("");return true;}catch{setError("Unable to save. Browser storage may be full.");return false;}}
 function saveSettings(settings:MiniQuizSettingsData){if(!current||!ready)return;const now=new Date().toISOString();const updated={...current,quizCode:records.find(r=>r.id===current.id)?.quizCode || current.quizCode,settings,createdAt:current.createdAt ?? (current.settings ? undefined : now),updatedAt:now};if(persist([...records.filter(r=>r.id!==updated.id),updated])){setCurrent(updated);go("builder");}}
 
 async function confirmMiniQuizSharing(
   next: NonNullable<MiniQuizSettingsData["sharingDetails"]>
 ) {
   if (!current?.settings) return true;

   const updated = {
     ...current,
     settings: {
       ...current.settings,
       sharingDetails: next
     },
     updatedAt: new Date().toISOString()
   };

   if (next.classIds.length &&
       !shareMiniQuiz(updated, true)) return false;

   if (!persist([
     ...records.filter(r => r.id !== updated.id),
     updated
   ])) return false;

   setCurrent(updated);
   return true;
 }

 function shareMiniQuiz(
   selectedRecord = current,
   automatic = false
 ) {
   const current = selectedRecord;

   try {
     if (!current || !current.settings) return false;

     const record = records.find(r => r.id === current.id);
     const code = record?.quizCode || current.quizCode;
     const settings = current.settings;
     const sharing = settings.sharingDetails;

     if (!code) {
       throw new Error("Save the Mini Quiz first.");
     }

     if (!sharing?.shareWith.includes("My Classes") ||
         !sharing.classIds.length) {
       throw new Error("Select My Classes in Quiz Details.");
     }

     const teacherId = "demo-teacher";
     const data = loadTeacherPortalData(teacherId);
     const teacherName = data.settings.teacherProfile.teacherName;
     const schoolName = data.settings.schoolProfile.schoolName;

     if (!teacherName.trim() || !schoolName.trim()) {
       throw new Error("Complete Teacher and School Profiles first.");
     }

     const targets = sharing.classIds.map(id => {
       const [academicYear, className, subjectName] = JSON.parse(id);
       const classId = JSON.stringify([academicYear, className]);
       const subjectId = subjectName.trim().toLowerCase();

       if (!(data.classes[academicYear] ?? []).includes(className) ||
           !(data.subjects[classId] ?? []).includes(subjectName)) {
         throw new Error("Selected class or subject no longer exists.");
       }

       const pupils = getSubjectJoiningRequests(
         teacherId, classId, subjectId, academicYear
       ).filter(r => r.status === "Joined");

       return {
         academicYear,
         classId,
         className,
         subjectId,
         subjectName,
         pupilIds: pupils.map(p => p.pupilId),
       };
     });

     if (!automatic && !window.confirm(
       "Have you completed and saved all game questions? Share this Mini Quiz now?"
     )) return false;

     publishQuizToClasses({
       id: current.id,
       code,
       title: settings.title || current.game.name,
       learningStandard: settings.commonDetails?.learningStandard,
       activityType: "Mini Quiz",
       teacherId,
       teacherName,
       schoolName,
       totalMarks: null,
       durationMinutes:
         settings.config?.timer.mode === "overall"
           ? settings.config.timer.totalMinutes
           : null,
     }, targets);

     if (!automatic) alert("Mini Quiz shared successfully to " +
       targets.length + " class subject(s).");
     return true;

   } catch (error) {
     alert(error instanceof Error
       ? error.message
       : "Unable to share Mini Quiz.");
     return false;
   }
 }

 const quizMenus = ["My Quiz","Global Quiz","Liked Quiz","Shared Quiz"];
 function openMenu(next:string){setMenu(next);setCurrent(null);go("category");router.replace(`/mini-quiz?menu=${encodeURIComponent(next)}`);}
 return (
    <div className={`eduvels mq-theme ${step === "builder" ? "mq-compact-builder" : ""}`}>
      <header className="header">
        <div className="logo">
          {"EDUVELS".split("").map((letter, index) => (
            <span
              key={index}
              style={{
                background: [
                  "#963f95",
                  "#bd3434",
                  "#e77b29",
                  "#85b93f",
                  "#3299b8",
                  "#3870b4",
                  "#eab82e",
                ][index],
              }}
            >
              {letter}
            </span>
          ))}
        </div>

        <span>☰</span>
        <div className="profile">🔔 Teacher</div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="menu">◎ Social Wall</div>
          <div className="menu">⌂ Home</div>
          <div className="menu">▤ Worksheet</div>
          <div className="menu">▤ Global Worksheet</div>
          <div className="menu">✉ Messages</div>
          <div className="menu">♧ Friends</div>

          <button
            className="quiz-menu"
            onClick={() => setExpanded(!expanded)}
          >
            <span>▦ Quiz</span>
            <span>{expanded ? "⌄" : "›"}</span>
          </button>

          {expanded && (
            <div className="submenu">
              {quizMenus.map((item) => (
                <button
                  key={item}
                  className={
                    menu === item ? "selected" : ""
                  }
                  onClick={() => openMenu(item)}
                >
                  ↳ {item}
                </button>
              ))}
            </div>
          )}

          <button
            className={
              menu === "GLOBAL QUIZ"
                ? "menu selected"
                : "menu"
            }
            onClick={() => openMenu("GLOBAL QUIZ")}
          >
            ◎ Global Quiz
          </button>

          <div className="menu" onClick={() => window.location.href = "/teacher-portal"} style={{cursor:"pointer"}}>▥ Manage Class</div>
          <div className="menu">⚙ Settings</div>
          <div className="menu">▣ Subscription List</div>
          <div className="menu">♧ Contact us</div>
          <div className="menu">ⓘ About us</div>
        </aside>

<main className="content"><div className="breadcrumb">Dashboard / Quiz / {menu} / MINI QUIZ</div>{error&&<p role="alert" style={{color:"#b91c1c"}}>{error}</p>}
 {(step==="category"||step==="list")&&<section className="panel"><h1>{menu}</h1>            <div className="category-grid">
              <button
                className={`category-card test-card ${
                  false
                    ? "test-active"
                    : ""
                }`}
                onClick={() => router.push("/")}
              >
                <div className="test-icon">📋</div>
                <h2>QUIZ TEST</h2>
                <p>Assessment Quizzes</p>
                <span className="arrow">→</span>
              </button>

              <button
                className={`category-card mini-card ${
                  step === "list"
                    ? "mini-active"
                    : ""
                }`}
                type="button"
                onClick={() => { if (step === "list") libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); else go("list"); }}
              >
                <div className="mini-icon">🎮</div>
                <h2>MINI QUIZ</h2>
                <p>Learning Games</p>
                <span className="arrow">{step === "list" ? "↓" : "→"}</span>
              </button>
            </div>
{step==="list"&&<section ref={libraryRef} className="quiz-section"><div className="section-heading"><h2>MINI QUIZ — Saved Quizzes</h2>{menu==="My Quiz"&&<button className="create-quiz" disabled={!ready} onClick={()=>{setCurrent(null);go("choose");}}>+ Create Quiz</button>}</div>{menu==="My Quiz"&&ready&&<div className="library-summary">
<div><strong>{records.length}</strong><span>Saved Quizzes</span></div>
<div><strong>{new Set(records.map(r=>r.settings?.subject).filter(Boolean)).size}</strong><span>Subjects</span></div>
<div><strong>{new Set(records.map(r=>r.settings?.className).filter(Boolean)).size}</strong><span>Year Levels</span></div>
</div>}{menu==="My Quiz"&&ready&&<div className="library-tools">
<input aria-label="Search quizzes" placeholder="Search quiz title or code…" value={search} onChange={e=>setSearch(e.target.value)}/>
<select aria-label="Game category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All Games</option>{Array.from(new Map([...MINI_QUIZ_GAMES,...records.map(r=>r.game)].map(g=>[g.id,g])).values()).map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select>
<select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All Subjects</option>{Array.from(new Set(records.map(r=>r.settings?.subject).filter(Boolean))).map(v=><option key={v} value={v}>{v}</option>)}</select>
<select aria-label="Year" value={year} onChange={e=>setYear(e.target.value)}><option value="">All Years</option>{Array.from(new Set(records.map(r=>r.settings?.className).filter(Boolean))).map(v=><option key={v} value={v}>{v}</option>)}</select>
<select aria-label="Sort quizzes" value={sort} onChange={e=>setSort(e.target.value)}><option value="latest">Latest Created</option><option value="updated">Recently Updated</option><option value="oldest">Oldest First</option><option value="az">Title A–Z</option></select>
<div className="library-view"><button aria-pressed={view==="list"} onClick={()=>setView("list")}>☰ List View</button><button aria-pressed={view==="grid"} onClick={()=>setView("grid")}>▦ Grid View</button></div>
<span>{visible.length} of {records.length} quizzes</span></div>}
{menu!=="My Quiz"?<p>No quizzes available in this section yet.</p>:!ready?<p>Loading saved quizzes…</p>:visible.length===0?<p>No matching mini quizzes.</p>:<div className={`library-cards ${view}`}>{visible.map(r=><div className="saved-quiz" style={{"--game-color": GAME_COLOURS[r.game.id] || "#4C1D95"} as CSSProperties} key={r.id}><div className="quiz-card-body"><div className="quiz-game-header">{r.game.icon} {r.game.name}</div><strong>{r.settings?.title||r.game.name}</strong><p>{r.settings?.subject} · {r.settings?.className}</p><div className="quiz-code"><span title={quizCode(r)}>Code: {quizCode(r)}</span><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(quizCode(r));setCopied(r.id);}catch{setCopied("");setError("Unable to copy. Select the quiz code manually.");}}}>{copied===r.id?"Copied":"Copy"}</button></div><p className="saved-status">✓ Quiz details saved</p><div className="quiz-dates"><span>📅 Created: {formatDateTime(r.createdAt)}</span><span>🕒 Updated: {formatDateTime(r.updatedAt)}</span></div></div><div className="quiz-actions"><button className="view-action" onClick={()=>{setCurrent(r);go("preview");}}>◉ View</button><button className="edit-action" onClick={()=>{setCurrent(r);go("settings");}}>✎ Edit</button><button className="delete-action" onClick={()=>{if(confirm("Remove this quiz from the library?"))persist(records.filter(x=>x.id!==r.id));}}>× Delete</button></div></div>)}</div>}</section>}</section>}
 {step === "preview" && current && (
  <MiniQuizPreview key={current.id} quizId={current.id} gameId={current.game.id} title={current.settings?.title || current.game.name} onBack={() => go("list")} />
)}
 {step==="choose"&&<MiniQuizGameSelector onBack={()=>go("list")} onSelect={game=>{setCurrent({id:crypto.randomUUID(),game});go("settings");}}/>}
 {step==="settings"&&current&&<section className="panel mq-workspace"><MiniQuizSettings resourceId={current.id} onConfirmClasses={confirmMiniQuizSharing} key={current.id} game={current.game} initialData={current.settings} onBack={()=>go(current.settings?"list":"choose")} onContinue={saveSettings}/></section>}
 {step==="builder"&&current&&<section className="panel mq-workspace"><div className="row mq-navigation">
<button onClick={() => {
  const dialog = document.getElementById(
    "mini-quiz-save-dialog"
  ) as HTMLDialogElement | null;
  dialog?.showModal();
}}>← Back</button>


<style>{`
#mini-quiz-save-dialog {
  position: fixed !important;
  inset: 0 !important;
  margin: auto !important;
  width: 380px !important;
  max-width: 90vw !important;
  padding: 28px !important;
  border: 1px solid #C4B5FD !important;
  border-radius: 14px !important;
  background: #FFFFFF !important;
  color: #392366 !important;
  box-shadow: 0 12px 40px #0003 !important;
  text-align: center !important;
}
#mini-quiz-save-dialog h2 {
  font-size: 22px !important;
  font-weight: 500 !important;
  margin-bottom: 12px !important;
}
#mini-quiz-save-dialog p {
  font-size: 14px !important;
}
#mini-quiz-save-dialog button {
  min-width: 100px !important;
  padding: 12px 30px !important;
  border-radius: 8px !important;
  font-size: 14px !important;
}
#mini-quiz-save-dialog button:first-child {
  order: 2;
  background: #FFFFFF !important;
  color: #392366 !important;
  border: 1px solid #C4B5FD !important;
}
#mini-quiz-save-dialog button:last-child {
  order: 1;
  background: #6D28D9 !important;
  color: #FFFFFF !important;
  border: 1px solid #6D28D9 !important;
}
#mini-quiz-save-dialog::backdrop {
  background: rgba(0,0,0,0.12);
}
`}</style>
<dialog id="mini-quiz-save-dialog"
  style={{
    border:"1px solid #C4B5FD",
    borderRadius:14,
    padding:26,
    width:380,
    maxWidth:"90vw",
    textAlign:"center",
    background:"#FFFFFF",
    color:"#392366"
  }}>
  <h2 style={{marginTop:0}}>Save Changes?</h2>
  <p>Do you want to save your quiz before leaving?</p>
  <div style={{
    display:"flex",
    gap:12,
    justifyContent:"center",
    marginTop:22
  }}>
    <button onClick={() => {
      (document.getElementById(
        "mini-quiz-save-dialog"
      ) as HTMLDialogElement)?.close();
    }}>CANCEL</button>

    <button style={{
      background:"#6D28D9",
      color:"#FFFFFF",
      border:"1px solid #6D28D9",
      borderRadius:8,
      minWidth:100
    }} onClick={() => {
      const dialog = document.getElementById(
        "mini-quiz-save-dialog"
      ) as HTMLDialogElement;

      const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>(
          ".mq-workspace button"
        )
      );

      const saveButton = buttons.find(button =>
        /^(save game|save quiz)$/i.test(
          button.textContent?.trim() || ""
        )
      );

      if (!saveButton || saveButton.disabled) {
        alert("Please complete the required game fields first.");
        return;
      }

      dialog.close();
      saveButton.click();
    }}>SAVE</button>
  </div>
</dialog>
<div className="mq-gold-title"><h2>{current.settings?.title||current.game.name}</h2><span>{current.game.icon} {current.game.name}</span></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
<button onClick={()=>go("settings")}>Quiz Details</button>

<div className="mq-pink-timer">
  <small>◷ TIME LIMIT</small>
  <strong>{(() => {
    const timer = current.settings?.config?.timer;
    if (timer?.mode !== "overall") return "—";
    const seconds = Math.max(0,
      Math.round(Number(timer.totalMinutes || 0) * 60));
    return String(Math.floor(seconds / 60)).padStart(2,"0")
      + ":" + String(seconds % 60).padStart(2,"0");
  })()}</strong>
</div>
<button
  type="button"
  aria-label="Close Mini Quiz"
  title="Return to My Mini Quizzes"
  style={{
  background:"#FFFFFF",
  color:"#B91C1C",
  border:"1px solid #B91C1C",
  borderRadius:8,
  width:36,
  height:36,
  minWidth:36,
  padding:0,
  fontSize:22,
  fontWeight:700,
  cursor:"pointer",
  flexShrink:0
}}
  onClick={() => {
    if (window.confirm(
      "Return to My Mini Quizzes? Any unsaved changes will be lost."
    )) go("list");
  }}
>×</button>

</div></div><div className="mq-paper-scroll"><div className="mq-paper">{current.game.id==="balloon-pop"?<BalloonPopGame quizId={current.id}/>:current.game.id==="memory-game"?<MemoryGame quizId={current.id} settings={current.settings}/>:current.game.id==="spin-wheel"?<SpinTheWheelGame quizId={current.id} settings={current.settings}/>:current.game.id==="word-search"?<WordSearchGame quizId={current.id} settings={current.settings}/>:current.game.id==="word-scramble"?<WordScrambleGame quizId={current.id} settings={current.settings}/>:current.game.id==="jigsaw-puzzle"?<JigsawPuzzleGame quizId={current.id} settings={current.settings}/>:(["quiz-race", "quiz-race-game"].includes(current.game.id))?<QuizRaceGame key={current.id} quizId={current.id}/>:current.game.id==="crossword"?<CrosswordGame key={current.id} quizId={current.id} settings={current.settings}/>:current.game.id==="sorting-challenge"?<SortingChallengeGame key={current.id} quizId={current.id} settings={current.settings}/>:current.game.id==="tower-builder"?<TowerBuilderGame key={current.id} quizId={current.id} settings={current.settings}/>:<p>This game editor has not been implemented yet. Game ID: {current.game.id}</p>}</div></div></section>}
</main></div>
      <style jsx>{`
        .row {display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;} .row button {background:white;color:#7043e8;border:1px solid #d9c9f7;border-radius:8px;padding:10px 15px;} button:disabled {opacity:.5;cursor:not-allowed;}
        .library-tools {display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:#ede9fe;padding:14px;border-radius:10px;margin-bottom:16px;}
        .library-tools input,.library-tools select {min-width:130px;padding:9px;border:1px solid #c4b5fd;border-radius:6px;background:white;color:#312e81;}
        .library-tools input {flex:1;min-width:180px;}
        .library-view {display:flex;gap:4px;}
        .library-view button,.quiz-code button {border:1px solid #c4b5fd;background:white;color:#4c1d95;padding:7px;border-radius:5px;}
        .library-view button[aria-pressed="true"] {background:#4c1d95;color:white;}
        .library-cards.grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;}
        .library-cards.grid .saved-quiz {margin:0;flex-direction:column;align-items:stretch;}
        .quiz-code {display:flex;align-items:center;gap:8px;margin-top:8px;font-size:11px;color:#4c1d95;overflow-wrap:anywhere;}
        .quiz-code span {min-width:0;user-select:all;}
        .create-quiz { background:#7043e8; color:white; border:0; border-radius:6px; padding:10px 15px; }
        .saved-quiz { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:16px; margin:10px 0; border:1px solid #e4dcf8; border-radius:9px; }
        .saved-quiz p { font-size:13px; color:#fff; margin:6px 0 0; }
        .saved-quiz {border:1px solid #ffffff40;color:#fff;box-shadow:0 3px 8px #312e8120;}
        .saved-quiz strong {font-size:17px;color:#fff;}
        .saved-quiz .saved-status {color:#fff;}
        .saved-quiz .quiz-code {color:#fff;font-size:12px;font-weight:600;}
        .quiz-dates {display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:8px;font-size:12px;color:#fff;}
        .quiz-actions {display:flex;gap:6px;flex-wrap:wrap;}
        .quiz-actions button {border:1px solid;border-radius:5px;padding:6px 10px;font-size:12px;min-width:68px;cursor:pointer;}
        .quiz-actions .view-action {background:#eaf3ff;color:#2563b9;border-color:#93b9ee;}
        .quiz-actions .edit-action {background:#f1eaff;color:#7043e8;border-color:#bda5ef;}
        .quiz-actions .delete-action {background:#fff0f0;color:#c62828;border-color:#efb1b1;}
        .quiz-modal {position:fixed;inset:0;background:#0005;z-index:100;display:grid;place-items:center;padding:20px;}
        .quiz-modal section {background:white;border:1px solid #bda5ef;border-radius:12px;padding:24px;width:min(100%,480px);}
        .quiz-modal p {margin:12px 0;white-space:pre-wrap;overflow-wrap:anywhere;}
        .quiz-modal button {border:1px solid #bda5ef;border-radius:5px;padding:6px 10px;background:white;cursor:pointer;}
        .eduvels {
          min-height: 100vh;
          background: #f5f4fa;
          color: #344054;
          font-family: Arial, sans-serif;
        }

        .header {
          height: 55px;
          background: #7043e8;
          color: white;
          display: flex;
          align-items: center;
          gap: 35px;
          padding: 0 28px;
        }

        .logo {
          display: flex;
          gap: 3px;
        }

        .logo span {
          font-size: 20px;
          font-weight: bold;
          padding: 4px 6px;
          color: white;
          border-radius: 2px;
        }

        .profile {
          margin-left: auto;
          font-size: 14px;
        }

        .layout {
          display: flex;
          min-height: calc(100vh - 55px);
        }

        .sidebar {
          width: 245px;
          flex-shrink: 0;
          background: white;
          padding: 15px;
          box-sizing: border-box;
          box-shadow: 2px 0 8px #00000008;
        }

        .menu {
          display: block;
          width: 100%;
          padding: 14px 15px;
          font-size: 14px;
          color: #71809b;
          text-align: left;
          border: none;
          background: transparent;
          border-radius: 8px;
          margin-bottom: 3px;
          box-sizing: border-box;
        }

        button {
          cursor: pointer;
          font-family: inherit;
        }

        .quiz-menu {
          display: flex;
          justify-content: space-between;
          width: 100%;
          padding: 14px 15px;
          border: none;
          border-radius: 9px;
          background: #7043e8;
          color: white;
          font-size: 15px;
        }

        .submenu {
          padding: 4px 0 4px 24px;
        }

        .submenu button {
          display: block;
          width: 100%;
          text-align: left;
          padding: 12px;
          border: none;
          background: white;
          color: #71809b;
          font-size: 14px;
          border-radius: 7px;
        }

        .submenu button:hover,
        button.menu:hover {
          background: #f0ebff;
        }

        .submenu .selected,
        .menu.selected {
          background: #eae3fc;
          color: #7043e8;
          font-weight: bold;
        }

        .content {
          flex: 1;
          min-width: 0;
          padding: 25px;
        }

        .breadcrumb {
          color: #71809b;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .panel {
          background: white;
          border: 1px solid #e7e2f5;
          border-radius: 16px;
          padding: 25px;
          min-height: 450px;
        }

        h1 {
          font-size: 24px;
          font-weight: bold;
          margin: 0 0 25px;
        }

        .category-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          max-width: 760px;
        }

        .category-card {
          background: white;
          border: 1px solid #e2dcef;
          border-radius: 15px;
          padding: 30px 20px;
          text-align: center;
          transition: 0.2s;
        }

        .test-card:hover,
        .test-active {
          border-color: #7043e8;
          background: #f5f0ff;
        }

        .mini-card:hover,
        .mini-active {
          border-color: #21966c;
          background: #f0fbf5;
        }

        .test-icon,
        .mini-icon {
          width: 75px;
          height: 75px;
          margin: 0 auto 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 38px;
          border-radius: 16px;
        }

        .test-icon {
          background: #eee7ff;
        }

        .mini-icon {
          background: #e3f5ed;
        }

        .category-card h2 {
          font-size: 20px;
          margin: 12px 0;
        }

        .test-card h2 {
          color: #7043e8;
        }

        .mini-card h2 {
          color: #21966c;
        }

        .category-card p {
          font-size: 14px;
          color: #71809b;
          margin: 10px 0;
        }

        .arrow {
          display: block;
          font-size: 24px;
          color: #8993a5;
          margin-top: 15px;
        }

        .quiz-section {
          scroll-margin-top: 20px;
          margin-top: 30px;
          border-top: 1px solid #e7e2f5;
          padding-top: 20px;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .section-heading h2 {
          font-size: 20px;
          margin: 0;
          color: #344054;
        }

        .search {
          width: 100%;
          max-width: 350px;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          background: white;
          color: #333;
          box-sizing: border-box;
        }

        .empty {
          text-align: center;
          padding: 70px 15px;
          color: #8993a5;
        }

        .empty-icon {
          font-size: 45px;
          color: #b8a4ec;
          margin-bottom: 15px;
        }

       .category-grid {
  max-width: 100%;
  gap: 30px;
}

.category-card {
  min-height: 360px;
  padding: 40px 25px;
  border: none;
  border-radius: 22px;
  box-shadow: 0 8px 20px rgba(112, 67, 232, 0.18);
  transition: all 0.25s ease;
}

.test-card {
  background: linear-gradient(
    135deg,
    #7043e8,
    #5125c9
  );
}

.mini-card {
  background: linear-gradient(
    135deg,
    #a855f7,
    #7e22ce
  );
}

.test-card:hover,
.test-active {
  background: linear-gradient(
    135deg,
    #8055f5,
    #5125c9
  );
}

.mini-card:hover,
.mini-active {
  background: linear-gradient(
    135deg,
    #b56bff,
    #7e22ce
  );
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 25px rgba(112, 67, 232, 0.3);
}

.test-icon,
.mini-icon {
  width: 110px;
  height: 110px;
  font-size: 65px;
  background: #ffffff;
  border-radius: 22px;
  margin-bottom: 25px;
}

.test-card h2,
.mini-card h2 {
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: 1px;
}

.category-card p {
  color: #f3e8ff;
  font-size: 18px;
  font-weight: 500;
}

.arrow {
  background: #ffffff;
  color: #7043e8;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 25px auto 0;
  font-size: 28px;
}

.panel {
  min-height: 500px;
}
        @media (max-width: 700px) {
          .sidebar {
            width: 175px;
            padding: 8px;
          }

          .content {
            padding: 12px;
          }

          .panel {
            padding: 15px;
          }

          .category-grid {
            grid-template-columns: 1fr;
          }

          .header {
            padding: 0 12px;
            gap: 12px;
          }
        }

        /* STANDARD MINI QUIZ LIBRARY SIZE */

.mq-theme .quiz-section .library-tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px !important;
  padding: 14px !important;
  background: #ede9fe;
  border-radius: 10px;
  margin-bottom: 16px;
  font-size: 12px !important;
}

.mq-theme .library-tools input,
.mq-theme .library-tools select {
  font-family: Arial, sans-serif !important;
  font-size: 12px !important;
  font-weight: 400 !important;
  height: 38px !important;
  padding: 6px 8px !important;
  min-width: 0 !important;
  box-sizing: border-box;
  border: 1px solid #c4b5fd;
  border-radius: 5px;
  background: white;
  color: #312e81;
}

/* Wider search box */

.mq-theme .library-tools input {
  flex: 1 1 250px;
  min-width: 180px !important;
}

/* Compact dropdowns */

.mq-theme .library-tools select {
  flex: 0 0 auto;
  width: auto !important;
  max-width: 140px;
}

.mq-theme .library-view {
  display: flex;
  gap: 5px;
}

.mq-theme .library-view button {
  font-size: 12px !important;
  font-weight: 400 !important;
  height: 38px !important;
  padding: 6px 8px !important;
  white-space: nowrap;
  min-width: 0 !important;
}

.mq-theme .library-tools > span {
  font-size: 12px !important;
  white-space: nowrap;
}

.mq-theme .section-heading h2 {
  font-size: 20px !important;
  font-weight: 400;
}

.mq-theme .create-quiz {
  font-size: 14px !important;
  padding: 10px 14px !important;
}

/* Compact saved quiz cards */

.mq-theme .library-cards .saved-quiz {
  padding: 12px 16px !important;
  gap: 8px !important;
  min-height: 0 !important;
}

.mq-theme .saved-quiz strong {
  font-size: 15px !important;
}

.mq-theme .saved-quiz p {
  font-size: 12px !important;
  margin: 4px 0 !important;
}

.mq-theme .saved-quiz .quiz-code {
  font-size: 12px !important;
  margin-top: 5px !important;
}

.mq-theme .quiz-code button {
  font-size: 11px !important;
  padding: 5px 8px !important;
}

.mq-theme .quiz-dates {
  font-size: 11px !important;
  margin-top: 5px !important;
  gap: 5px 14px;
}

.mq-theme .quiz-actions button {
  font-size: 11px !important;
  padding: 6px 10px !important;
  min-width: 68px;
}

/* Grid view */

.mq-theme .library-cards.grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 12px;
}
        .library-tools {
          gap: 8px;
          padding: 12px 14px;
          font-size: 12px;
          margin-bottom: 14px;
        }

        .library-tools input,
        .library-tools select {
          font-family: Arial, sans-serif;
          font-size: 12px;
          height: 36px;
          min-width: 90px;
          padding: 6px 8px;
          box-sizing: border-box;
        }

        .library-tools input {
          flex: 1;
          min-width: 150px;
        }

        .library-view {
          gap: 5px;
        }

        .library-view button {
          font-size: 12px;
          height: 36px;
          padding: 6px 8px;
          white-space: nowrap;
        }

        .library-tools > span {
          font-size: 12px;
          white-space: nowrap;
        }

        .section-heading h2 {
          font-size: 20px;
        }

        .create-quiz {
          font-size: 14px;
          padding: 10px 14px;
        }

        .saved-quiz {
          padding: 14px 16px;
          gap: 8px;
        }

        .saved-quiz strong {
          font-size: 15px;
        }

        .saved-quiz p {
          font-size: 12px;
        }

        .quiz-code button {
          font-size: 11px;
          padding: 6px 8px;
        }

        .quiz-dates {
          font-size: 11px;
        }

        .quiz-actions button {
          font-size: 11px;
          padding: 6px 10px;
        }

      
/* Saved quiz library redesign — scoped to this section only */
.mq-theme .quiz-section .library-summary {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px;}
.mq-theme .quiz-section .library-summary > div {display:flex;flex-direction:column;gap:5px;padding:14px 18px;border:1px solid #c4b5fd;border-radius:12px;background:#f3e8ff;color:#6d28d9;}
.mq-theme .quiz-section .library-summary > div:nth-child(2){background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;}
.mq-theme .quiz-section .library-summary > div:nth-child(3){background:#ecfdf5;color:#047857;border-color:#6ee7b7;}
.mq-theme .quiz-section .library-summary strong{font-size:25px!important;line-height:1.2;}
.mq-theme .quiz-section .library-summary span{font-size:12px;}
.mq-theme .quiz-section .library-tools{position:sticky;top:0;z-index:5;background:#f5f3ff;border:1px solid #ddd6fe;box-shadow:0 3px 8px #312e810a;}
.mq-theme .quiz-section .library-cards.grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;}
.mq-theme .quiz-section .library-cards .saved-quiz{background:color-mix(in srgb,var(--game-color) 7%,white)!important;border:1px solid color-mix(in srgb,var(--game-color) 55%,white)!important;border-radius:12px;padding:0!important;gap:0!important;overflow:hidden;color:#334155;box-shadow:0 3px 9px #312e810c;min-width:0;}
.mq-theme .quiz-section .quiz-card-body{min-width:0;flex:1;padding:0 14px 12px;}
.mq-theme .quiz-section .quiz-game-header{background:var(--game-color);color:white;padding:10px 14px;margin:0 -14px 12px;font-size:13px;font-weight:700;overflow-wrap:anywhere;}
.mq-theme .quiz-section .saved-quiz strong{display:block;color:var(--game-color)!important;font-size:16px!important;overflow-wrap:anywhere;}
.mq-theme .quiz-section .saved-quiz p{color:#475569!important;}
.mq-theme .quiz-section .saved-quiz .saved-status{color:#15803d!important;}
.mq-theme .quiz-section .saved-quiz .quiz-code{background:white;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;color:var(--game-color)!important;justify-content:space-between;}
.mq-theme .quiz-section .quiz-dates{color:#64748b!important;flex-direction:column;gap:4px;}
.mq-theme .quiz-section .quiz-actions{padding:10px 12px;border-top:1px solid #e2e8f0;display:flex;gap:6px;}
.mq-theme .quiz-section .quiz-actions button{flex:1;min-width:0!important;padding:8px 5px!important;white-space:nowrap;}
.mq-theme .quiz-section .library-cards.list .saved-quiz{align-items:stretch;}
.mq-theme .quiz-section .library-cards.list .quiz-actions{align-items:center;border-top:0;}
.mq-theme .quiz-section .library-cards.list .quiz-actions button{min-width:70px!important;}
@media(max-width:1350px){.mq-theme .quiz-section .library-cards.grid{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(max-width:1050px){.mq-theme .quiz-section .library-cards.grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media(max-width:700px){.mq-theme .quiz-section .library-cards.grid,.mq-theme .quiz-section .library-summary{grid-template-columns:1fr;}.mq-theme .quiz-section .library-cards.list .saved-quiz{flex-direction:column;}.mq-theme .quiz-section .library-tools{position:static;}}

/* Final saved-card title and action colours — Quiz Test standard */
.mq-theme .quiz-section .quiz-card-body > strong {
  background: linear-gradient(135deg, #D4A72C, #F4D675, #D4A72C) !important;
  color: #352300 !important;
  border: 1px solid #B58A23;
  border-radius: 7px;
  padding: 9px 8px;
  text-align: center;
  font-weight: 800;
}
.mq-theme .quiz-section .quiz-card-body > strong + p { text-align: center; }
.mq-theme .quiz-section .quiz-actions { flex-wrap: nowrap; }
.mq-theme .quiz-section .quiz-actions button {
  flex: 1 1 0;
  color: #FFFFFF !important;
  font-weight: 600;
  border-radius: 5px;
}
.mq-theme .quiz-section .quiz-actions .view-action { background: #1D4ED8 !important; border-color: #1D4ED8 !important; }
.mq-theme .quiz-section .quiz-actions .edit-action { background: #6D28D9 !important; border-color: #6D28D9 !important; }
.mq-theme .quiz-section .quiz-actions .delete-action { background: #B91C1C !important; border-color: #B91C1C !important; }
.mq-theme .quiz-section .quiz-actions button:hover { filter: brightness(0.9); }
.mq-theme .quiz-section .quiz-actions button:focus-visible { outline: 2px solid #334155; outline-offset: 2px; }

/* Shared gold title — Teacher and Pupil View */
.mq-theme .mq-workspace .mq-navigation {
  display:grid !important;
  grid-template-columns: minmax(145px,1fr) minmax(0,3fr) minmax(145px,1fr);
  align-items:center;
  background:linear-gradient(135deg,#D4A72C,#F4D675,#D4A72C) !important;
  border:1px solid #B58A23 !important;
  border-radius:10px;
  padding:10px 14px;
  margin-bottom:12px;
}
.mq-theme .mq-navigation .mq-gold-title {text-align:center;min-width:0;color:#352300 !important;overflow-wrap:anywhere;}
.mq-theme .mq-navigation .mq-gold-title h2 {margin:0 !important;font-size:23px !important;font-weight:800;color:#352300 !important;}
.mq-theme .mq-navigation .mq-gold-title span {display:block;font-size:13px;color:#624609 !important;margin-top:3px;}
.mq-theme .mq-workspace .mq-navigation button {background:#FFF4D0 !important;color:#624609 !important;border:1px solid #B58A23 !important;font-weight:600;}
.mq-theme .mq-navigation button:first-child {justify-self:start;}
.mq-theme .mq-navigation button:last-child {justify-self:end;}
@media(max-width:700px){.mq-theme .mq-workspace .mq-navigation {grid-template-columns:1fr 1fr;}.mq-theme .mq-navigation .mq-gold-title {grid-column:1/-1;grid-row:1;}}

`}</style>
<style jsx global>{`
/* EDUVELS COMPACT MINI QUIZ WORKSPACE */

.mq-compact-builder {
  height: 100dvh !important;
  overflow: hidden !important;
}

.mq-compact-builder .header {
  height: 55px !important;
  padding: 0 18px !important;
  gap: 18px !important;
  background: linear-gradient(
    90deg,#432078,#7043e8
  ) !important;
}

.mq-compact-builder .layout {
  height: calc(100dvh - 55px) !important;
  min-height: 0 !important;
  overflow: hidden !important;
}

.mq-compact-builder .sidebar {
  width: 210px !important;
  padding: 10px !important;
  overflow-y: auto !important;
}

.mq-compact-builder .sidebar .menu {
  font-size: 12px !important;
  padding: 12px 10px !important;
  margin-bottom: 5px !important;
  background: #f0ebfa;
}

.mq-compact-builder .sidebar .menu:nth-child(2) {
  background: #e1efff;
}

.mq-compact-builder .sidebar .menu:nth-child(3),
.mq-compact-builder .sidebar .menu:nth-child(4) {
  background: #e1f5eb;
}

.mq-compact-builder .sidebar .menu:nth-child(5) {
  background: #fce7f3;
}

.mq-compact-builder .sidebar .menu:nth-child(6) {
  background: #e0f4f4;
}

.mq-compact-builder .sidebar .quiz-menu {
  padding: 12px 10px !important;
  font-size: 12px !important;
}

.mq-compact-builder .submenu {
  padding: 4px 0 4px 12px !important;
}

.mq-compact-builder .submenu button {
  font-size: 12px !important;
  padding: 10px !important;
}

.mq-compact-builder .content {
  padding: 10px !important;
  background: #f5f4fa !important;
  display: flex !important;
  flex-direction: column !important;
  min-height: 0 !important;
  overflow: hidden !important;
}

.mq-compact-builder .breadcrumb {
  font-size: 12px !important;
  margin-bottom: 10px !important;
}

.mq-compact-builder .mq-workspace {
  flex: 1 !important;
  min-height: 0 !important;
  padding: 8px !important;
  border-radius: 12px !important;
  background: #f5f4fa !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
}

.mq-compact-builder .mq-navigation {
  position: sticky !important;
  top: 0 !important;
  z-index: 20 !important;
  min-height: 64px !important;
  padding: 7px 12px !important;
  margin-bottom: 10px !important;
  box-sizing: border-box !important;
}

.mq-compact-builder .mq-navigation button {
  font-size: 12px !important;
  padding: 8px 12px !important;
  border-radius: 6px !important;
}

.mq-compact-builder .mq-navigation .mq-gold-title h2 {
  font-size: 22px !important;
}

.mq-compact-builder .mini-quiz-view {
  background: transparent !important;
}

.mq-compact-builder .view-tabs,
.mq-compact-builder .sc-view-tabs {
  display: flex !important;
  justify-content: flex-start !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 6px !important;
  margin: 0 0 10px !important;
  background: #ffffff !important;
  border: 1px solid #ddd6fe !important;
  border-radius: 8px !important;
}

.mq-compact-builder .view-tabs button,
.mq-compact-builder .sc-view-tabs button {
  min-width: 110px !important;
  width: auto !important;
  padding: 8px 14px !important;
  font-size: 12px !important;
  border-radius: 6px !important;
}

.mq-compact-builder .teacher-tab,
.mq-compact-builder .sc-teacher-tab {
  background: #6D28D9 !important;
  color: white !important;
}

.mq-compact-builder .pupil-tab,
.mq-compact-builder .sc-pupil-tab {
  background: #FCE7F3 !important;
  color: #9D174D !important;
}

.mq-compact-builder .view-tabs button.active,
.mq-compact-builder .sc-view-tabs button[aria-pressed="true"] {
  outline: 2px solid #A78BFA !important;
  outline-offset: 1px !important;
}

@media(max-width:700px) {
  .mq-compact-builder .sidebar {
    width: 150px !important;
  }
}
`}</style>
<style jsx global>{`
/* EDUVELS MATCH QUIZ TEST DESIGN */

.mq-compact-builder .mq-workspace {
  display:flex !important;
  flex-direction:column !important;
  overflow:hidden !important;
  gap:8px !important;
}

.mq-compact-builder .mq-navigation {
  flex-shrink:0 !important;
  display:grid !important;
  grid-template-columns:1fr 1fr 1fr !important;
  min-height:66px !important;
  padding:8px 12px !important;
  margin:0 !important;
  background:linear-gradient(
    110deg,#D4A52B,#F1D574,#D4A52B
  ) !important;
  border:1px solid #C19A32 !important;
  border-radius:10px !important;
}

.mq-compact-builder .mq-navigation > div:last-child {
  display:flex !important;
  justify-content:flex-end !important;
  align-items:center !important;
  flex-wrap:nowrap !important;
}

.mq-pink-timer {
  background:#C10853 !important;
  color:white !important;
  border-radius:9px;
  min-width:90px;
  padding:5px 10px;
  text-align:center;
  box-sizing:border-box;
}

.mq-pink-timer small {
  display:block;
  font-size:10px;
  font-weight:700;
  color:white !important;
}

.mq-pink-timer strong {
  display:block;
  font-size:21px;
  line-height:25px;
  color:white !important;
}

.mq-compact-builder
.mq-navigation > div:last-child > button:last-child {
  background:white !important;
  color:#BE123C !important;
  border:1px solid #BE123C !important;
  width:36px !important;
  height:36px !important;
  padding:0 !important;
  font-size:18px !important;
}

.mq-paper-scroll {
  flex:1;
  min-height:0;
  overflow:auto;
  background:#E9E5F2;
  border:1px solid #DDD6E8;
  border-radius:9px;
  padding:12px;
}

.mq-paper {
  width:100%;
  max-width:1050px;
  margin:0 auto;
  background:white;
  border:1px solid #DED8E8;
  border-radius:8px;
  padding:12px;
  box-sizing:border-box;
}

.mq-compact-builder .sidebar .menu {
  font-weight:600 !important;
}

.mq-compact-builder .sidebar .menu.active {
  background:#7043E8 !important;
  color:white !important;
}

`}</style>


    </div>
  );
}
