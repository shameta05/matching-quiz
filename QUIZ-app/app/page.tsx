"use client";

import { migrateQuizData } from "./quiz-test/05-storage/quizStorage";

import {useEffect, useState, useRef } from "react";
import QuizSettings from "./quiz-test/01-settings/QuizSettings";
import QuizBuilder from "./quiz-test/02-builder/QuizBuilder";
import { publishQuizToClasses, loadAssignments } from "./shared/AssignmentStorage";
import { getSubjectJoiningRequests } from "./shared/JoiningRequestStorage";
import { loadTeacherPortalData } from "./teacher-portal/12-utils/TeacherPortalStorage";
import { useRouter } from "next/navigation";
import type { QuizDetails } from "./quiz-test/01-settings/QuizSettings";
import ShareQuiz from "./quiz-test/01-settings/ShareQuiz";
import type { SharingDetails } from "./quiz-test/01-settings/ShareQuiz";

const emptySharing: SharingDetails = {
  shareWith: [], classIds: [], teacherIds: [], permissions: {},
};

type SavedQuiz = { id: string; category: string; details: QuizDetails; sharing: SharingDetails; code?: string; createdAt?: string; updatedAt?: string };
const STORAGE_KEY = "eduvels.quiz.drafts.v1";

const SEQUENCE_KEY = STORAGE_KEY + ".sequence";
function quizName(q: SavedQuiz) {
  const d = q.details as unknown as Record<string, unknown>;
  return String(d.quizName || d.name || d.title || "Untitled Quiz");
}
function assignCodes(items: SavedQuiz[]): SavedQuiz[] {
  let n = Math.max(Number(localStorage.getItem(SEQUENCE_KEY)) || 0, ...items.map(q => Number(q.code?.match(/^QT-(\d+)$/)?.[1]) || 0));
  const next = items.map(q => q.code ? q : {...q, code: `QT-${String(++n).padStart(6, "0")}`});
  localStorage.setItem(SEQUENCE_KEY, String(n));
  return next;
}
function formatDate(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Not recorded";
  return new Date(value).toLocaleString("en-MY", {day:"2-digit", month:"2-digit", year:"numeric", hour:"numeric", minute:"2-digit", hour12:true, timeZone:"Asia/Kuala_Lumpur"});
}
const stamp = (v?: string) => Date.parse(v || "") || 0;

export default function QuizHome() {
  const [expanded, setExpanded] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [active, setActive] = useState("My Quiz");
  const [category, setCategory] = useState("");
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  const [sharing, setSharingState] = useState<SharingDetails>(emptySharing);
  const sharingRef = useRef<SharingDetails>(emptySharing);

  function setSharing(next: SharingDetails) {
    sharingRef.current = next;
    setSharingState(next);
  }
  const [draft, setDraft] = useState<SavedQuiz | null>(null);

  const [savedQuizzes, setSavedQuizzes] = useState<SavedQuiz[]>([]);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const [sort, setSort] = useState("created");
  const [layout, setLayout] = useState<"list" | "grid">("grid");
  const [copied, setCopied] = useState("");
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (!Array.isArray(saved)) throw new Error("Invalid saved quizzes");
        const migrated = assignCodes(saved);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        setSavedQuizzes(migrated);
      }
      setReady(true);
    } catch {
      setStorageError("Saved quizzes could not be loaded. Storage has not been overwritten.");
    }
  }, []);

  function reopenQuiz(quiz: SavedQuiz) {
    setCreating(false);
    setCategory(quiz.category);
    setSharing(quiz.sharing);
    setDraft(quiz);
    setCreating(true);
    window.scrollTo(0, 0);
  }

  const [viewQuiz, setViewQuiz] = useState<SavedQuiz | null>(null);

  function deleteQuiz(quiz: SavedQuiz) {
    if (!ready || !window.confirm("Delete this quiz from My Quiz?")) return;
    try {
      const current: SavedQuiz[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(current)) throw new Error("Invalid saved quizzes");
      const next = current.filter(q => q.id !== quiz.id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSavedQuizzes(next);
      setStorageError("");
    } catch {
      setStorageError("Unable to delete quiz. No changes were saved.");
    }
  }

  function closeCategory() {
    setViewQuiz(null);
    setCreating(false);
    setCategory("");
    setSharing(emptySharing);
    setDraft(null);
  }

  function publishQuiz(quiz: SavedQuiz) {
    try {
      const saved: SavedQuiz[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      // Use the latest confirmed sharing selection.

      console.info("Publishing quiz:", quiz.code);
      console.info("Selected subjects:", quiz.sharing.classIds);

      const teacherId = "demo-teacher";
      const data = loadTeacherPortalData(teacherId);
      const teacherName = data.settings.teacherProfile.teacherName;
      const schoolName = data.settings.schoolProfile.schoolName;

      if (!quiz.code) throw new Error("Quiz code missing.");
      if (!teacherName.trim() || !schoolName.trim()) {
        throw new Error("Complete Teacher and School Profiles first.");
      }

      if (!quiz.sharing.shareWith.includes("My Classes") ||
          !quiz.sharing.classIds.length) {
        return;
      }

      const targets = quiz.sharing.classIds.map(id => {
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

      const duration = Number(quiz.details.timeLimit);

      publishQuizToClasses({
        id: quiz.id,
        code: quiz.code,
        title: quizName(quiz),
        learningStandard: quiz.details.learningStandard,
        activityType: "Quiz Test",
        teacherId,
        teacherName,
        schoolName,
        totalMarks: null,
        durationMinutes: duration > 0 ? duration : null,
      }, targets);

      console.info("Quiz assignments updated:", targets.length);
      return true;
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to share quiz.");
      return false;
    }
  }

  async function confirmClassSharing(next: SharingDetails) {
    if (!draft) return true;

    const sets = await migrateQuizData<
      { id: number; data?: unknown }[]
    >(`eduvels.quiz.sets.v1.${draft.id}`);

    if (!Array.isArray(sets) || !sets.length ||
        !sets.every(set => Boolean(set.data))) {
      alert("Complete and save the quiz questions first.");
      return false;
    }

    const updated = {
      ...draft,
      sharing: next,
      updatedAt: new Date().toISOString()
    };

    if (next.classIds.length && !publishQuiz(updated)) {
      return false;
    }

    const current: SavedQuiz[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    const saved = current.map(q =>
      q.id === updated.id ? updated : q
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    setSavedQuizzes(saved);
    setDraft(updated);
    setSharing(next);
    return true;
  }

  async function submitQuiz(details: QuizDetails) {
    const sharing = structuredClone(sharingRef.current);

    if (sharing.shareWith.includes("My Classes") && !sharing.classIds.length) {
      alert("Please select at least one class.");
      return;
    }
    if (sharing.shareWith.includes("Specific Teachers") && !sharing.teacherIds.length) {
      alert("Please select at least one teacher.");
      return;
    }
    if (!ready) {
      alert("Quiz storage is not ready. Please reload and try again.");
      return;
    }
    let quiz: SavedQuiz = { id: draft?.id || crypto.randomUUID(), category, details, sharing, code: draft?.code, createdAt: draft ? draft.createdAt : new Date().toISOString(), updatedAt: new Date().toISOString() };
    try {
      const current: SavedQuiz[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(current)) throw new Error("Invalid saved quizzes");
      const next = assignCodes(draft ? current.map(q => q.id === draft.id ? quiz : q) : [...current, quiz]);
      quiz = next.find(q => q.id === quiz.id) || quiz;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSavedQuizzes(next);
      setStorageError("");
    } catch {
      setStorageError("Unable to save quiz details. Browser storage may be full or blocked.");
      alert("Quiz details were not saved. Please check browser storage and try again.");
      return;
    }
    if (draft && sharing.shareWith.includes("My Classes")) {
      try {
        const existingAssignment = loadAssignments().some(a =>
          a.resourceId === quiz.id &&
          a.activityType === "Quiz Test" &&
          a.assigningTeacherId === "demo-teacher" &&
          a.status === "Active"
        );

        if (existingAssignment) {
          publishQuiz(quiz);
        } else {
          const savedSets = await migrateQuizData<
            { id: number; data?: unknown }[]
          >(`eduvels.quiz.sets.v1.${quiz.id}`);

          if (
            Array.isArray(savedSets) &&
            savedSets.length > 0 &&
            savedSets.every(set => Boolean(set.data))
          ) {
            publishQuiz(quiz);
          }
        }
      } catch (error) {
        alert("Sharing could not be updated. Please try again.");
        console.error(error);
      }
    }

    setDraft(quiz);
    setCreating(false);
    window.scrollTo(0, 0);
  }

  const quizMenus = [
    "My Quiz",
    "Global Quiz",
    "Liked Quiz",
    "Shared Quiz",
  ];

  function openMenu(menu: string) {
    setActive(menu);
    closeCategory();
  }

  const categoryQuizzes = savedQuizzes.filter(q => q.category === category);
  const subjects = Array.from(new Set(categoryQuizzes.map(q => String(q.details.subject || "")).filter(Boolean))).sort();
  const years = Array.from(new Set(categoryQuizzes.map(q => String(q.details.year || "")).filter(Boolean))).sort();
  const visibleQuizzes = categoryQuizzes.filter(q =>
    (!subject || String(q.details.subject) === subject) && (!year || String(q.details.year) === year) &&
    `${quizName(q)} ${q.code || ""}`.toLowerCase().includes(search.trim().toLowerCase())
  ).reverse().sort((a,b) => sort === "name" ? quizName(a).localeCompare(quizName(b)) : sort === "updated" ? stamp(b.updatedAt)-stamp(a.updatedAt) : sort === "oldest" ? stamp(a.createdAt)-stamp(b.createdAt) : stamp(b.createdAt)-stamp(a.createdAt));
  async function copyCode(code: string) {
    try { await navigator.clipboard.writeText(code); setCopied(code); }
    catch { window.prompt("Copy quiz code:", code); }
  }

  return (
    <div className="eduvels">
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

        <button className="nav-toggle" type="button" aria-label="Toggle main navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(v => !v)}>☰</button>
        <div className="profile">🔔 Teacher</div>
      </header>

      <div className="layout">
        <aside className="sidebar" hidden={!sidebarOpen}>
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
              {quizMenus.map((menu) => (
                <button
                  key={menu}
                  className={
                    active === menu ? "selected" : ""
                  }
                  onClick={() => openMenu(menu)}
                >
                  ↳ {menu}
                </button>
              ))}
            </div>
          )}

          <button
            className={
              active === "GLOBAL QUIZ"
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

        <main className={`content ${draft && !creating ? "builder-content" : ""}`}>
          {viewQuiz && <div className="quiz-paper-overlay"><div className="quiz-paper-dialog" role="dialog" aria-modal="true" aria-label="Question Paper Preview"><QuizBuilder key={`preview-${viewQuiz.id}`} quizId={viewQuiz.id} details={viewQuiz.details} paperPreview onBack={()=>setViewQuiz(null)}/></div></div>}
          <div className="breadcrumb">
            Dashboard /{" "}
            {active === "GLOBAL QUIZ"
              ? "Global Quiz"
              : `Quiz / ${active}`}
            {category && ` / ${category}`}
          </div>

          {storageError && <p role="alert" style={{ color: "#b42318" }}>{storageError}</p>}
          {active === "My Quiz" && category && (draft || creating) ? (
            creating ? (
              <QuizSettings
                key={draft?.id || category}
                quizType={category}
                initialData={draft?.details}
                onBack={() => { setCreating(false); setDraft(null); setSharing(emptySharing); }}
                onSubmit={submitQuiz}
                sharingSection={<ShareQuiz
                  initialData={sharing}
                  onChange={setSharing}
                  resourceId={draft?.id}
                  onConfirmClasses={confirmClassSharing}
                />}
              />
            ) : draft ? (
              <QuizBuilder key={draft.id} quizId={draft.id} details={draft.details} onPublish={() => publishQuiz(draft)}
    onQuizDetails={() => {
      setSharing(structuredClone(draft.sharing));
      setCreating(true);
    }} onBack={() => { setDraft(null); setCreating(false); window.scrollTo(0, 0); }} />
            ) : null
          ) : (
          <section className="panel">
            <h1>{active}</h1>

            <div className="category-grid">
              <button
                className={`category-card test-card ${
                  category === "QUIZ TEST"
                    ? "test-active"
                    : ""
                }`}
                onClick={() => setCategory("QUIZ TEST")}
              >
                <div className="test-icon">📋</div>
                <h2>QUIZ TEST</h2>
                <p>Assessment Quizzes</p>
                <span className="arrow">→</span>
              </button>

              <button
                className={`category-card mini-card ${
                  category === "MINI QUIZ"
                    ? "mini-active"
                    : ""
                }`}
                onClick={() => router.push(`/mini-quiz?menu=${encodeURIComponent(active)}`)}
              >
                <div className="mini-icon">🎮</div>
                <h2>MINI QUIZ</h2>
                <p>Learning Games</p>
                <span className="arrow">→</span>
              </button>
            </div>

            {active === "My Quiz" && category && (
              <section className="quiz-section">
                <div className="section-heading"><h2>{category} — Saved Quizzes</h2><button className="create-quiz" disabled={!ready} onClick={() => { setSharing(emptySharing); setDraft(null); setCreating(true); }}>+ Create Quiz</button></div>
                {!ready && <p>Loading saved quizzes…</p>}
                <div className="quiz-toolbar">
                  <input aria-label="Search quizzes" placeholder="Search quiz title or code..." value={search} onChange={e=>setSearch(e.target.value)} />
                  <select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All Subjects</option>{subjects.map(v=><option key={v}>{v}</option>)}</select>
                  <select aria-label="Year" value={year} onChange={e=>setYear(e.target.value)}><option value="">All Years</option>{years.map(v=><option key={v}>{v}</option>)}</select>
                  <select aria-label="Sort quizzes" value={sort} onChange={e=>setSort(e.target.value)}><option value="created">Latest Created</option><option value="updated">Latest Updated</option><option value="oldest">Oldest Created</option><option value="name">Title A–Z</option></select>
                  <button aria-pressed={layout==="list"} onClick={()=>setLayout("list")}>☰ List View</button>
                  <button aria-pressed={layout==="grid"} onClick={()=>setLayout("grid")}>▦ Grid View</button>
                  <span>{visibleQuizzes.length} of {categoryQuizzes.length} quizzes</span>
                </div>
                {ready && !visibleQuizzes.length && <p>No matching quizzes.</p>}
                <div className={`quiz-library ${layout}`}>
                {visibleQuizzes.map((quiz, index) => (
                  <div key={quiz.id} className={`saved-quiz colour-${index % 2}`}>
                    <div className="quiz-info"><div className="saved-quiz-title"><strong>📋 {quizName(quiz)}</strong><p>{[quiz.details.subject, quiz.details.year].filter(Boolean).join(" · ") || quiz.category}</p></div>
                    <p className="quiz-code">Code: {quiz.code} <button type="button" onClick={()=>copyCode(quiz.code || "")}>{copied===quiz.code ? "Copied" : "Copy"}</button></p>
                    <p className="saved-status">✓ Quiz details saved</p><p>📅 Created: {formatDate(quiz.createdAt)}</p><p>◷ Updated: {formatDate(quiz.updatedAt)}</p></div>
                    <div className="quiz-actions"><button className="view-action" type="button" onClick={() => setViewQuiz(quiz)}>◉ View</button><button className="edit-action" type="button" onClick={() => reopenQuiz(quiz)}>✎ Edit</button><button className="delete-action" type="button" onClick={() => deleteQuiz(quiz)}>× Delete</button></div>
                  </div>
                ))}
                </div>
              </section>
            )}
            {category && active !== "My Quiz" && (
              <section className="quiz-section">
                <div className="section-heading">
                  <h2>{category}</h2>
                </div>

                <input
                  className="search"
                  placeholder="Search quizzes..."
                />

                <div className="empty">
                  <div className="empty-icon">▤</div>

                  {active === "My Quiz" &&
                    "No quizzes created yet."}

                  {active === "Global Quiz" &&
                    "No global quizzes to display."}

                  {active === "GLOBAL QUIZ" &&
                    "No global quizzes to display."}

                  {active === "Liked Quiz" &&
                    "No liked quizzes yet."}

                  {active === "Shared Quiz" &&
                    "No shared quizzes yet."}
                </div>
              </section>
            )}
          </section>
          )}
        </main>
      </div>

      <style jsx>{`
        .create-quiz { background:#7043e8; color:white; border:0; border-radius:6px; padding:10px 15px; }
        .saved-quiz { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:16px; margin:10px 0; border:1px solid #e4dcf8; border-radius:9px; }
        .saved-quiz p { font-size:13px; color:#71809b; margin:6px 0 0; }
         .saved-quiz {border:1px solid #bda5ef;border-left:4px solid #9270e8;background:#fff;}
        .saved-quiz.colour-1 {border-color:#82c9ad;}
        .saved-quiz.colour-2 {border-color:#e5a2c6;}
        .saved-quiz.colour-3 {border-color:#8ebbe9;}
        .saved-quiz .saved-status {color:#16845b;}
        .quiz-actions {display:flex;gap:6px;flex-wrap:wrap;}
        .quiz-actions button {border:1px solid;border-radius:5px;padding:6px 10px;font-size:12px;min-width:68px;cursor:pointer;}
        .quiz-actions .view-action {background:#eaf3ff;color:#2563b9;border-color:#93b9ee;}
        .quiz-actions .edit-action {background:#f1eaff;color:#7043e8;border-color:#bda5ef;}
        .quiz-actions .delete-action {background:#fff0f0;color:#c62828;border-color:#efb1b1;}
        .quiz-paper-overlay{position:fixed;inset:0;z-index:9999;background:#190f327a;padding:12px;display:grid;place-items:center}
        .quiz-paper-dialog{width:min(100%,1200px);height:calc(100dvh - 24px);min-width:0;overflow:hidden;background:white;border-radius:12px}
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
        .quiz-toolbar {display:flex;align-items:center;flex-wrap:wrap;gap:8px;background:#ede9fe;padding:14px;border-radius:10px;margin-bottom:16px;color:#4c1d95;font-size:13px;}
        .quiz-toolbar input,.quiz-toolbar select,.quiz-toolbar button,.quiz-code button {background:white;color:#4c1d95;border:1px solid #c4b5fd;border-radius:5px;padding:10px;font:inherit;}
        .quiz-toolbar input {flex:1;min-width:160px;}
        .quiz-toolbar button[aria-pressed="true"] {background:#4c1d95;color:white;}
        .quiz-library {display:grid;gap:12px;}
        .quiz-library.grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));}
        .quiz-library.list {grid-template-columns:1fr;}
        .quiz-library .saved-quiz {margin:0;border:1px solid #7c3aed;background:#4c1d95;color:white;overflow-wrap:anywhere;}
        .quiz-library .saved-quiz.colour-1 {background:#ddd6fe;color:#4c1d95;border-color:#a78bfa;}
        .quiz-library .saved-quiz p,.quiz-library .saved-quiz .saved-status {color:inherit;}
        .quiz-library.grid .saved-quiz {flex-direction:column;align-items:stretch;justify-content:space-between;}
        .quiz-code button {padding:5px 8px;margin-left:5px;}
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
      
        /* Teacher portal visual refresh */
        .eduvels{background:#f4f6fc;color:#26334a;font-family:Arial,sans-serif}
        .header{height:56px;background:linear-gradient(110deg,#43218b,#7043e8);gap:18px;padding:0 18px;position:sticky;top:0;z-index:20;box-shadow:0 2px 10px #38216b25}
        .nav-toggle{background:#ffffff20;border:1px solid #ffffff65;color:white;border-radius:8px;width:36px;height:36px;font-size:19px}
        .layout{min-height:calc(100dvh - 56px)}
        .sidebar{width:210px;padding:10px;background:#fff;border-right:1px solid #e5dff4;position:sticky;top:56px;height:calc(100dvh - 56px);overflow-y:auto;align-self:flex-start}
        .sidebar[hidden]{display:none}
        .menu,.quiz-menu{padding:10px 12px;margin-bottom:5px;font-size:13px;font-weight:600;border-radius:8px}
        .sidebar>.menu:nth-child(6n+1){background:#f0eaff;color:#6335b5}.sidebar>.menu:nth-child(6n+2){background:#e7f2ff;color:#215da5}.sidebar>.menu:nth-child(6n+3){background:#e4f7ef;color:#08734d}.sidebar>.menu:nth-child(6n+4){background:#fff1dc;color:#99500b}.sidebar>.menu:nth-child(6n+5){background:#fce8f2;color:#a51e65}.sidebar>.menu:nth-child(6n+6){background:#e5f5f7;color:#126b78}
        .submenu{padding:3px 0 7px 12px}.submenu button{padding:9px 12px;font-size:13px}.submenu .selected,.sidebar>.menu.selected{background:#e8dcff;color:#5423b1}
        .content{padding:16px;min-width:0}.builder-content{padding:8px 12px}.breadcrumb{margin-bottom:8px;font-size:12px}
        .panel{padding:20px;border-radius:14px}.category-card{min-height:220px;padding:20px}.category-card h2{font-size:24px}.category-card p{font-size:14px}.test-icon,.mini-icon{width:70px;height:70px;font-size:38px;margin-bottom:12px}.arrow{margin-top:12px}
        .quiz-library .saved-quiz{background:#f4efff;color:#43218b;border-color:#bda5ef}.quiz-library .saved-quiz.colour-1{background:#eaf8f1;color:#146747;border-color:#91cdb1}
        @media(max-width:700px){.sidebar{width:155px}.content,.builder-content{padding:6px}.header{gap:8px}.logo span{font-size:15px;padding:4px}.profile{font-size:12px}}


        /* Saved quiz cards only */
        .quiz-library .saved-quiz { --quiz-accent:#51269b; padding:12px; border-radius:12px; gap:12px; }
        .quiz-library .saved-quiz.colour-1 { --quiz-accent:#076b50; }
        .quiz-library .quiz-info { flex:1; min-width:0; width:100%; }
        .saved-quiz-title { text-align:center; margin-bottom:10px; }
        .saved-quiz-title strong { display:block; background:linear-gradient(110deg,#d4a83d,#f5d77c,#d4a83d); color:#392700; border:1px solid #b98d28; border-radius:7px; padding:12px; font-size:18px; font-weight:800; overflow-wrap:anywhere; }
        .quiz-library .saved-quiz .saved-quiz-title p { color:inherit; font-size:12px; margin:5px 0 0; }
        .quiz-library .quiz-code { display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; background:white; border:1px solid #d9d3e8; border-radius:7px; padding:8px; font-weight:700; }
        .quiz-library .saved-quiz .saved-status { color:#08734d; }
        .quiz-library .quiz-actions { gap:8px; }
        .quiz-library.grid .quiz-actions button { flex:1; }
        .quiz-library .quiz-actions .view-action { background:#1d4ed8; color:white; border-color:#1d4ed8; }
        .quiz-library .quiz-actions .edit-action { background:#6d28d9; color:white; border-color:#6d28d9; }
        .quiz-library .quiz-actions .delete-action { background:#b91c1c; color:white; border-color:#b91c1c; }
        .quiz-library .quiz-actions button:hover { filter:brightness(1.12); }
        .quiz-library.list .quiz-info { width:auto; }

`}</style>
    </div>
  );
}
