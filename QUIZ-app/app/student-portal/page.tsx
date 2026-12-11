"use client";

import { useState, useEffect, useRef, type CSSProperties } from "react";

import { getPupilAssignments, subscribeToAssignments, type SharedAssignment } from "../shared/AssignmentStorage";
import MyProfile from "./01-profile/01-MyProfile";
import MyWorksheet from "./02-my-work/02-MyWorksheet";
import MyTest from "./02-my-work/03-MyTest";
import MyQuiz from "./02-my-work/04-MyQuiz";
import MyWorksheetResult from "./03-my-results/05-MyWorksheetResult";
import MyTestResult from "./03-my-results/06-MyTestResult";
import MyQuizResult from "./03-my-results/07-MyQuizResult";
import Notifications, { useStudentNotifications } from "./04-notifications/08-Notifications";

// Demo identity only. Replace with authenticated pupil code in production.
const DEMO_PUPIL_CODE = "EDU-DEMO-001";

type Page =
  | "profile"
  | "classes"
  | "worksheet"
  | "test"
  | "quiz"
  | "worksheet-result"
  | "test-result"
  | "quiz-result"
  | "subject-results"
  | "notifications";

export default function StudentPortal() {
  const [pupilSchool, setPupilSchool] = useState("SJKT Jenjarom");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("eduvels.pupil-profile.EDU-DEMO-001.v1");
      if (saved) {
        const profile = JSON.parse(saved);
        if (typeof profile.school === "string") setPupilSchool(profile.school.trim());
      }
    } catch { /* Keep demo profile default. */ }
  }, []);
  const [page, setPage] = useState<Page>("profile");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [assignments, setAssignments] = useState<SharedAssignment[]>([]);
  useEffect(() => { const refresh = () => setAssignments((["Worksheet", "Quiz Test", "Mini Quiz"] as const).flatMap(type => getPupilAssignments(DEMO_PUPIL_CODE.toLowerCase(), type)).filter(a => a.status === "Active")); refresh(); return subscribeToAssignments(refresh); }, []);
  const [insideSubject, setInsideSubject] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);

  const feed = useStudentNotifications(DEMO_PUPIL_CODE);
  const [bellOpen, setBellOpen] = useState(false);
  const [openId, setOpenId] = useState("");
  const bellRef = useRef<HTMLDivElement>(null);
  const joined = feed.requests.filter(r => r.status === "Joined" && r.subjectId);
  const selectedSubject = joined.find(r => r.id === selectedSubjectId);
  function openSubject(id: string) {
    setSelectedSubjectId(id);
    navigate("classes");
  }
  const unread = feed.notifications.filter(n => !n.read).length;
  useEffect(() => {
    function outside(e: MouseEvent) { if (!bellRef.current?.contains(e.target as Node)) setBellOpen(false); }
    function escape(e: KeyboardEvent) { if (e.key === "Escape") setBellOpen(false); }
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  function bellPalette(n: (typeof feed.notifications)[number]): CSSProperties {
    const colors: Record<string, [string, string]> = {
      "Joining Request": ["#5b21b6", "#f3e8ff"],
      Assignment: ["#1d4ed8", "#eff6ff"],
      Result: ["#166534", "#dcfce7"],
      Reminder: ["#9a3412", "#fff7ed"],
      Message: ["#be185d", "#fce7f3"],
      Update: ["#374151", "#f3f4f6"],
    };
    const [ink, tint] = n.urgent && !n.resolved ? ["#b91c1c", "#fef2f2"] : (colors[n.type] ?? colors.Update);
    return { "--bell-ink": ink, "--bell-tint": tint } as CSSProperties;
  }
  function navigate(id: Page) {
    setBellOpen(false);
    setOpenId("");
    setPage(id);
    setInsideSubject(false);



    if (
      id === "worksheet-result" ||
      id === "test-result" ||
      id === "quiz-result"
    ) {
      setResultOpen(true);
    }

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  function menu(
    id: Page,
    label: string,
    icon: string,
    sub = false
  ) {
    return (
      <button
        className={`menu ${sub ? "sub-menu" : ""} ${
          page === id ? "active" : ""
        }`}
        onClick={() => navigate(id)}
        aria-current={
          page === id ? "page" : undefined
        }
      >
        <span className="menu-icon">
          {icon}
        </span>

        <span>{label}</span>
      </button>
    );
  }

  function matches(a: SharedAssignment, r: (typeof joined)[number]) { return a.subjectId === r.subjectId && a.assigningTeacherId === r.teacherId && a.academicYear === r.academicYear; }
  function count(r: (typeof joined)[number], type?: SharedAssignment["activityType"]) { return assignments.filter(a => matches(a,r) && (!type || a.activityType === type)).length; }
  function openActivity(id: Page) { navigate(id); setInsideSubject(true); }
  function renderClasses() {
    // Local demo: accepted invitations are the source of membership.
    const groups = new Map<string, typeof feed.requests>();
    for (const request of [...feed.requests].sort((a,b) => b.academicYear - a.academicYear)) {
      if (request.status !== "Joined" || !request.subjectId) continue;
      const key = "pupil-profile-school";
      const group = groups.get(key) ?? [];
      if (!group.some(r => r.teacherId === request.teacherId && r.subjectId === request.subjectId && r.schoolName === request.schoolName)) group.push(request);
      groups.set(key, group);
    }
    if (selectedSubject) {
      const r = selectedSubject;
      return <section className="my-classes">
        <button className="subject-back" onClick={() => setSelectedSubjectId("")}>← My Subjects</button>
        <section className="class-group">
          <header className="class-school-header"><h2>{r.subjectName}</h2><span>{r.schoolName}</span><span>Teacher: {r.teacherName}</span></header>
        <div className="class-subjects"><div className="joined-grid">
            {([ ["Worksheet","#4C1D95","📄","worksheet","Worksheet"], ["Quiz Test","#173B79","📝","test","Quiz Test"], ["Mini Quiz","#065F46","🎮","quiz","Mini Quiz"], ["Results","#92400E","📊","subject-results",null] ] as const).map(([label,color,icon,target,type]) => <button type="button" key={label} className="joined-card subject-link" style={{background:color,borderColor:color}} onClick={() => openActivity(target)}><span aria-hidden="true" style={{fontSize:30}}>{icon}</span><strong>{label}</strong>{type && count(r,type)>0 && <span className="activity-new">NEW · {count(r,type)}</span>}</button>)}
          </div></div>
        </section>
      </section>;
    }
    const colors = ["#4C1D95", "#173B79", "#065F46", "#92400E", "#9D174D", "#155E75"];
    return <section className="my-classes">
      <h1>My Subjects</h1>
      {feed.requestError && <p role="alert">{feed.requestError}</p>}
      {!feed.requestError && !groups.size && <p>No joined subjects yet. Accept a joining request in Notifications.</p>}
      {[...groups.entries()].map(([key, group]) => <section className="class-group" key={key}>
        <header className="class-school-header">
          <span aria-hidden="true" className="school-icon">🏫</span>
          <h2>{pupilSchool || "School not specified"}</h2>
        </header>
        <div className="class-subjects">
          <h3>My Subjects</h3>
          <div className="joined-grid">{group.map((r, i) => <button type="button" onClick={() => openSubject(r.id)} className="joined-card subject-link" key={r.id} style={{background:colors[i % colors.length], borderColor:["#A78BFA", "#60A5FA", "#34D399", "#FBBF24", "#F472B6", "#22D3EE"][i % colors.length]}}>
            <span className="subject-academic-year">{r.academicYear}</span>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 9h18"/></svg>
            <strong>{r.subjectName}</strong><span>Teacher: {r.teacherName}</span><span className="joined-status">✓ Joined</span>{count(r)>0 && <span className="activity-new">NEW · {count(r)}</span>}
          </button>)}</div>
        </div>
      </section>)}
    </section>;
  }

  function renderPage() {
    switch (page) {
      case "profile":
        return <MyProfile onSchoolSaved={setPupilSchool} />;

      case "classes":
        return renderClasses();

      case "worksheet":
        return <MyWorksheet subject={insideSubject ? selectedSubject : undefined} />;

      case "test":
        return <MyTest subject={insideSubject ? selectedSubject : undefined} />;

      case "quiz":
        return <MyQuiz subject={insideSubject ? selectedSubject : undefined} />;

      case "worksheet-result":
        return <MyWorksheetResult />;

      case "test-result":
        return <MyTestResult />;

      case "quiz-result":
        return <MyQuizResult />;

      case "subject-results":
        return <section className="my-classes"><h1>Results</h1><p>No connected pupil results yet.</p></section>;
      case "notifications":
        return (
          <Notifications
            onNavigate={navigate}
            pupilCode={DEMO_PUPIL_CODE}
            feed={feed}
            openId={openId}
            onOpened={() => setOpenId("")}
          />
        );

      default:
        return <MyProfile onSchoolSaved={setPupilSchool} />;
    }
  }

  return (
    <div className="student-portal">
      {/* HEADER */}
      <header className="portal-header">
        <div className="brand">
          {"EDUVELS".split("").map((letter, i) => (
            <span
              key={i}
              style={{
                background: [
                  "#933b97",
                  "#7045a9",
                  "#e65c45",
                  "#e5b82d",
                  "#2689c7",
                  "#a13a96",
                  "#e2a333",
                ][i],
              }}
            >
              {letter}
            </span>
          ))}
        </div>

        <div className="header-right">
          <div className="bell-wrap" ref={bellRef}>
            <button type="button" className="notification-button" aria-label={`Notifications, ${unread} unread`} aria-expanded={bellOpen} onClick={() => setBellOpen(v => !v)}>
              🔔{unread > 0 && <span className="bell-count">{unread}</span>}
            </button>
            {bellOpen && <section className="bell-dropdown" aria-label="Recent notifications">
              <div className="bell-heading"><strong>Notifications</strong><span>{unread} Unread</span></div>
              {feed.requestError && <p role="alert">{feed.requestError}</p>}

              {feed.notifications.slice(0,5).map(n => <button type="button" key={n.id} style={bellPalette(n)} className={`bell-item ${n.read ? "" : "fresh"}`} onClick={() => { navigate("notifications"); setOpenId(n.id); }}>
                <span className="bell-icon">{n.icon}</span><span className="bell-text"><strong>{n.title} {!n.read && <small>NEW</small>}</strong><span>{n.teacher}</span><span>{n.message}</span><time>{n.date}</time></span><span className="bell-arrow">›</span>
              </button>)}
              {!feed.notifications.length && <p>No notifications</p>}
              <button type="button" className="bell-all" onClick={() => navigate("notifications")}>View All Notifications</button>
            </section>}
          </div>

          <button
            className="avatar"
            onClick={() =>
              navigate("profile")
            }
            aria-label="My Profile"
          >
            👤
          </button>

          <span>Student</span>
        </div>
      </header>

      <div className="portal-body">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-title">
            STUDENT PORTAL
          </div>

          {menu(
            "profile",
            "My Profile",
            "👤"
          )}

          <button className={`menu ${page === "classes" ? "active" : ""}`} aria-current={page === "classes" ? "page" : undefined} onClick={() => { setSelectedSubjectId(""); navigate("classes"); }}><span className="menu-icon">📚</span><span>My Subjects</span></button>

          {/* MY RESULT */}
          <button
            className="menu"
            onClick={() =>
              setResultOpen(!resultOpen)
            }
            aria-expanded={resultOpen}
          >
            <span className="menu-icon">
              📊
            </span>

            <span>My Result</span>

            <span className="arrow">
              {resultOpen ? "▾" : "▸"}
            </span>
          </button>

          {resultOpen && (
            <div className="submenu-group">
              {menu(
                "worksheet-result",
                "My Worksheet",
                "📄",
                true
              )}

              {menu(
                "test-result",
                "My Test",
                "📝",
                true
              )}

              {menu(
                "quiz-result",
                "My Quiz",
                "🏆",
                true
              )}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {menu(
            "notifications",
            "Notifications",
            "🔔"
          )}

          <div className="sidebar-divider" />

          {/* LOGOUT */}
          <button
            className="menu logout"
            onClick={() =>
              alert(
                "Logout requires account integration."
              )
            }
          >
            <span className="menu-icon">
              ↪
            </span>

            <span>Logout</span>
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">
          {insideSubject && selectedSubject && <button className="subject-back" onClick={() => navigate("classes")}>← {selectedSubject.subjectName}</button>}{renderPage()}
        </main>
      </div>

      <style jsx>{`
        .subject-year { background: #EDE9FE; color: #4C1D95; font-weight: 700; }
        .subject-child { padding-left: 24px; text-align: left; }
        .subject-child-label { overflow-wrap: anywhere; min-width: 0; }
        .subject-child-label small { display: block; font-size: 10px; margin-top: 4px; }
        .main-content :global(.subject-link) { width: 100%; cursor: pointer; font-family: inherit; }
        .main-content :global(.subject-back) { background: #EDE9FE; color: #4C1D95; border: 0; border-radius: 6px; padding: 10px 14px; margin-bottom: 16px; cursor: pointer; }
        .main-content :global(.my-classes h1) { margin: 0 0 20px; font-size: 24px; font-weight: 700; color: #4c1d95; }
        .main-content :global(.class-group) { background: white; border: 1px solid #ddd0fa; border-radius: 12px; overflow: hidden; margin-bottom: 20px; }
        .main-content :global(.class-school-header) { background: #4C1D95; color: white; padding: 22px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
        .main-content :global(.school-icon) { font-size: 32px; }
        .main-content :global(.class-school-header h2) { margin: 0; font-size: 20px; font-weight: 700; color: white; overflow-wrap: anywhere; }
        .main-content :global(.class-details) { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); background: #EDE9FE; padding: 16px; color: #4C1D95; text-align: center; }
        .main-content :global(.class-details > div) { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 4px; }
        .main-content :global(.class-details > div + div) { border-left: 1px solid #A78BFA; }
        .main-content :global(.class-details span) { font-size: 13px; }
        .main-content :global(.class-details strong) { font-size: 22px; font-weight: 700; overflow-wrap: anywhere; }
        .main-content :global(.subject-academic-year) { display: block; width: 100%; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,.45); color: #FFFFFF; font-size: 20px; font-weight: 700; text-align: center; }
        .main-content :global(.class-subjects) { padding: 18px; }
        .main-content :global(.class-subjects h3) { margin: 0 0 14px; font-size: 16px; font-weight: 700; color: #29243b; }
        .main-content :global(.joined-grid) { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; }
        .main-content :global(.joined-card) { box-sizing: border-box; border: 2px solid; border-radius: 12px; padding: 18px 10px; min-height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: white; text-align: center; overflow-wrap: anywhere; }
        .main-content :global(.joined-card) { position:relative; }
        .main-content :global(.joined-card .activity-new) { position:absolute; top:8px; right:8px; background:#dc2626; color:white; border-radius:6px; padding:4px 8px; font-weight:700; animation:activityBlink 1s step-end infinite; }
        @keyframes activityBlink { 50% { opacity:.25; } }
        @media (prefers-reduced-motion:reduce) { .main-content :global(.joined-card .activity-new) { animation:none; } }
        .main-content :global(.joined-card strong) { font-size: 16px; font-weight: 700; color: white; }
        .main-content :global(.joined-card span) { font-size: 13px; color: white; }
        .main-content :global(.joined-status) { background: #065F46; border: 1px solid #34D399; border-radius: 6px; padding: 5px 12px; font-weight: 600; }
        @media(max-width: 950px) { .main-content :global(.joined-grid) { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @media(max-width: 600px) { .main-content :global(.joined-grid) { grid-template-columns: 1fr; } .main-content :global(.class-details strong) { font-size: 16px; } }
        .student-portal {
          min-height: 100vh;
          background: #f5f4f9;
          color: #29243b;
          font-family: Arial, sans-serif;
        }

        .portal-header {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e7e3ee;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          box-sizing: border-box;
        }

        .brand {
          display: flex;
          gap: 3px;
        }

        .brand span {
          width: 30px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 20px;
          font-weight: bold;
          border-radius: 3px;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 14px;
          font-size: 14px;
          font-weight: 600;
        }

        .notification-button {
          border: none;
          background: transparent;
          font-size: 22px;
          cursor: pointer;
        }

        .bell-wrap { position:relative; }
        .notification-button { position:relative; }
        .bell-count { position:absolute; top:-5px; right:-7px; background:#dc2626; color:white; font-size:11px; border-radius:20px; min-width:18px; padding:3px; }
        .bell-dropdown { position:absolute; right:0; top:calc(100% + 12px); width:min(380px, 85vw); max-height:75vh; overflow:auto; z-index:100; background:white; border:1px solid #ddd0fa; border-radius:12px; box-shadow:0 10px 35px #32156830; }
        .bell-heading { display:flex; justify-content:space-between; padding:16px; color:#4c1d95; border-bottom:1px solid #e7e3ee; position:sticky; top:0; background:white; z-index:1; }
        .bell-item { display:flex; align-items:flex-start; gap:10px; width:calc(100% - 20px); margin:10px; box-sizing:border-box; text-align:left; background:white; border:1px solid var(--bell-ink); border-left:4px solid var(--bell-ink); border-radius:9px; padding:12px; cursor:pointer; color:#29243b; }
        .bell-item.fresh,.bell-item:hover { background:var(--bell-tint); }
        .bell-item:focus-visible,.bell-all:focus-visible { outline:2px solid #7045e8; outline-offset:2px; }
        .bell-icon { font-size:21px; width:36px; height:36px; flex-shrink:0; display:grid; place-items:center; background:var(--bell-ink); border-radius:7px; color:white; }
        .bell-text { flex:1; min-width:0; display:grid; gap:5px; font-size:12px; overflow-wrap:anywhere; line-height:1.45; }
        .bell-text strong { color:var(--bell-ink); font-size:13px; }
        .bell-text small { color:#166534; }
        .bell-text time { color:#625b70; font-size:11px; }
        .bell-arrow { color:var(--bell-ink); align-self:center; font-size:20px; }
        .bell-all { width:calc(100% - 20px); margin:0 10px 10px; padding:12px; background:white; color:#5b21b6; border:1px solid #a78bfa; border-radius:8px; font-weight:600; cursor:pointer; }
        .avatar {
          width: 38px;
          height: 38px;
          border: none;
          border-radius: 50%;
          background: #eee5ff;
          cursor: pointer;
        }

        .portal-body {
          display: flex;
          min-height: calc(100vh - 72px);
        }

        .sidebar {
          width: 245px;
          flex-shrink: 0;
          background: white;
          border-right: 1px solid #e7e3ee;
          padding: 20px 14px;
          box-sizing: border-box;
        }

        .sidebar-title {
          font-size: 12px;
          font-weight: bold;
          color: #8b849b;
          padding: 10px 12px 22px;
          letter-spacing: 1px;
        }

        .sidebar :global(.menu) {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 12px;
          margin-bottom: 6px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #393345;
          font-size: 14px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: background 0.15s;
          box-sizing: border-box;
        }

        .sidebar :global(.menu:hover) {
          background: #f0eaff;
        }

        .sidebar :global(.menu.active) {
          background: #7045e8;
          color: white;
        }

        .sidebar :global(.menu-icon) {
          width: 22px;
          text-align: center;
          font-size: 18px;
          flex-shrink: 0;
        }

        .arrow {
          margin-left: auto;
          font-size: 16px;
        }

        .submenu-group {
          margin: 0 0 12px 12px;
          padding-left: 8px;
          border-left: 2px solid #e8e0fa;
        }

        .sidebar :global(.sub-menu) {
          background: #f8f6fc;
          font-size: 13px;
          padding: 12px 10px;
          font-weight: 500;
        }

        .sidebar-divider {
          border-top: 1px solid #e7e3ee;
          margin: 18px 0;
        }

        .sidebar :global(.logout) {
          color: #dc2626;
        }

        .main-content {
          flex: 1;
          min-width: 0;
          padding: 28px;
          box-sizing: border-box;
        }

        @media (max-width: 700px) {
          .sidebar {
            width: 175px;
            padding: 12px 8px;
          }

          .main-content {
            padding: 12px;
          }

          .portal-header {
            padding: 0 12px;
          }

          .brand span {
            width: 22px;
            height: 25px;
            font-size: 15px;
          }

          .sidebar :global(.menu) {
            gap: 7px;
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
}
