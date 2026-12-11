"use client";

import { useEffect, useState } from "react";
import {
  getTeacherAssignments,
  subscribeToAssignments
} from "../shared/AssignmentStorage";

import { sendJoiningRequest, removePupilFromSubject, getTeacherJoiningRequests, subscribeToJoiningRequests } from "../shared/JoiningRequestStorage";

import AddPupil from "./03-pupils/AddPupil";
import PupilProfile from "./03-pupils/PupilProfile";
import PupilJoiningRequest from "./03-pupils/PupilJoiningRequest";
import type { ClassPupil } from "./03-pupils/PupilList";
import WorksheetPage, { type WorksheetAssignment } from "./05-worksheet/WorksheetPage";
import WorksheetMonitoring, { type WorksheetPupilRecord } from "./05-worksheet/WorksheetMonitoring";
import WorksheetEvidence from "./05-worksheet/WorksheetEvidence";
import QuizTestPage, { type QuizTestAssignment } from "./06-quiz-test/QuizTestPage";
import QuizTestMonitoring, { type QuizTestPupilRecord } from "./06-quiz-test/QuizTestMonitoring";
import MiniQuizPage, { type MiniQuizAssignment } from "./07-mini-quiz/MiniQuizPage";
import MiniQuizMonitoring from "./07-mini-quiz/MiniQuizMonitoring";
import ResultsPage, { type ResultActivity, type ResultSelection, type PupilResultRecord } from "./08-results/ResultsPage";
import AnsweredActivity from "./08-results/AnsweredActivity";
import RemedialImprovement from "./08-results/RemedialImprovement";
import ReportDashboard from "./09-reports/ReportDashboard";
import OverallParentReport from "./09-reports/OverallParentReport";
import OverallAnalysis from "./09-reports/OverallAnalysis";
import AllWork, { type PupilWorkItem } from "./10-pupil-performance/AllWork";
import IncompleteWork from "./10-pupil-performance/IncompleteWork";
import CompletedWork from "./10-pupil-performance/CompletedWork";
import Notifications, { type PupilNotification } from "./10-pupil-performance/Notifications";
import PerformanceReport from "./10-pupil-performance/PerformanceReport";
import { resolveMarksSettings } from "./02-settings/MarksSettings";
import type { ResultActivityType } from "./08-results/ResultsPage";

import ManageClass from "./01-manage-class/ManageClass";
import AcademicYear, { normalizeClassName } from "./01-manage-class/AcademicYear";


import Settings from "./02-settings/Settings";
import SchoolProfile from "./02-settings/SchoolProfile";
import TeacherProfile from "./02-settings/TeacherProfile";
import ClassSettings from "./02-settings/ClassSettings";
import MarksSettings from "./02-settings/MarksSettings";

import PupilList from "./03-pupils/PupilList";
import SubjectList from "./04-subjects/SubjectList";
import SubjectDashboard from "./04-subjects/SubjectDashboard";

import PortalLayout from "./11-shared-components/PortalLayout";
import NavigationBreadcrumb from "./11-shared-components/NavigationBreadcrumb";

import type {
  TeacherPortalData,
} from "./12-utils/TeacherPortalTypes";

import {
  loadTeacherPortalData,
  saveTeacherPortalData,
} from "./12-utils/TeacherPortalStorage";


// =====================================
// DEVELOPMENT TEACHER ID
// =====================================

const TEACHER_ID = "demo-teacher";
const DEMO_KEY = "eduvels.teacher-portal.demo.activities.v1";
type DemoData = { worksheets: WorksheetAssignment[]; quizzes: QuizTestAssignment[]; minis: MiniQuizAssignment[]; papers: WorksheetPupilRecord[]; online: QuizTestPupilRecord[]; notifications: PupilNotification[]; remarks: Record<string,string> };
const demoPupils = [
  { id: "edu-demo-001", name: "Anisha", pupilCode: "EDU-DEMO-001" },
  ...Array.from({length: 5}, (_, i) => ({id: `demo-pupil-${i+1}`, name: `Sample Pupil ${i+1}`, pupilCode: `PUPIL-00${i+1}`})),
];
const demoWorksheet = {id:"demo-ws",code:"WS-001",title:"Sample Worksheet"};
const demoQuiz = {id:"demo-test",code:"TEST-001",title:"Sample Quiz Test",totalMarks:10,durationMinutes:10};
const demoMini = {id:"demo-mini",code:"MINI-001",title:"Sample Mini Quiz",gameType:"Memory Game",totalMarks:10,durationMinutes:5};
function demoPreview(resource: {code:string;title:string}) { return <div style={{border:"1px solid #aaa",padding:24,textAlign:"center"}}><strong>{resource.title}</strong><p>{resource.code} — demonstration only</p><p>1. 2 + 3 = ______</p></div>; }



// =====================================
// NAVIGATION TYPES
// =====================================

type Screen =
  | "manage-class"
  | "academic-year"
  | "class-dashboard"
  | "settings"
  | "school-profile"
  | "teacher-profile"
  | "class-settings"
  | "marks-settings"
  | "pupils"
  | "subjects"
  | "subject-dashboard"
  | "overall-performance" | "add-pupil" | "pupil-profile" | "worksheet" | "quiz-test" | "mini-quiz" | "results" | "report" | "parent-report" | "analysis" | "monitor-worksheet" | "monitor-quiz" | "monitor-mini" | "answered" | "followup" | "all-work" | "incomplete-work" | "completed-work" | "notifications" | "performance-report";


// =====================================
// MAIN TEACHER PORTAL
// =====================================

export default function TeacherPortalPage() {

  // Isolated demo records. Replace with authenticated API adapters for production.
  const [extra, setExtra] = useState<DemoData>({ worksheets: [], quizzes: [], minis: [], papers: [], online: [], notifications: [], remarks: {} });
  const [pupilId, setPupilId] = useState("");
  const [joiningIds, setJoiningIds] = useState<string[]>([]);
  const [joiningRequests, setJoiningRequests] = useState<ReturnType<typeof getTeacherJoiningRequests>>([]);
  const [assignmentId, setAssignmentId] = useState("");
  const [evidenceId, setEvidenceId] = useState("");
  const [selection, setSelection] = useState<ResultSelection | null>(null);
  const [returnScreen, setReturnScreen] = useState<Screen>("results");
  const [followupMode, setFollowupMode] = useState<"Remedial" | "Improvement">("Remedial");
  const [overall, setOverall] = useState(false);
  const [reportPupil, setReportPupil] = useState("");
  const [reportSubject, setReportSubject] = useState<string | undefined>();
  const [reportReturn, setReportReturn] = useState<Screen>("report");
  useEffect(() => { try { const raw = localStorage.getItem(DEMO_KEY); if (raw) setExtra(JSON.parse(raw)); } catch { setError("Unable to load demo activities."); } }, []);

  useEffect(() => {
    function syncSharedAssignments() {
      const assignments = getTeacherAssignments(TEACHER_ID)
        .filter(a => a.status === "Active");

      setExtra(previous => {
        const quizzes = [...previous.quizzes];
        const minis = [...previous.minis];
        const online = [...previous.online];

        for (const a of assignments) {
          if (a.activityType === "Worksheet") continue;

          const base = {
            id: a.id,
            code: a.resourceCode,
            title: a.resourceTitle,
            year: a.academicYear,
            className: a.className,
            subjectName: a.subjectName,
            additionalInformation: [],
            learningStandard: "",
            totalMarks: a.totalMarks ?? 0,
            passingMarks: Math.ceil((a.totalMarks ?? 0) / 2),
            durationMinutes: a.durationMinutes ?? 0,
            pupilIds: a.pupilIds,
            assignedAt: a.assignedAt,
            completedCount: online.filter(r =>
              r.assignmentId === a.id &&
              r.status === "Finished"
            ).length,
            mode: "online" as const,
          };

          if (a.activityType === "Quiz Test") {
            const item = {
              ...base,
              quizTestId: a.resourceId,
            };
            const index = quizzes.findIndex(q => q.id === a.id);
            if (index === -1) quizzes.push(item);
            else quizzes[index] = {...quizzes[index], ...item};
          }

          if (a.activityType === "Mini Quiz") {
            const item = {
              ...base,
              miniQuizId: a.resourceId,
              gameType: "Mini Quiz",
            };
            const index = minis.findIndex(q => q.id === a.id);
            if (index === -1) minis.push(item);
            else minis[index] = {...minis[index], ...item};
          }

          for (const pupilId of a.pupilIds) {
            if (!online.some(r =>
              r.assignmentId === a.id &&
              r.pupilId === pupilId
            )) {
              online.push({
                assignmentId: a.id,
                pupilId,
                status: "Pending",
                marks: null,
                submittedAt: null,
                reminderCount: 0,
                submissionId: null,
              });
            }
          }
        }

        return {...previous, quizzes, minis, online};
      });
    }

    syncSharedAssignments();
    return subscribeToAssignments(syncSharedAssignments);
  }, []);

  function saveExtra(next: DemoData) { localStorage.setItem(DEMO_KEY, JSON.stringify(next)); setExtra(next); }

  const [data, setData] =
    useState<TeacherPortalData | null>(null);

  const [screen, setScreen] =
    useState<Screen>("manage-class");

  const [year, setYear] =
    useState<number>(2026);

  const [className, setClassName] =
    useState("");

  const [subjectName, setSubjectName] =
    useState("");

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");


// =====================================
// LOAD PORTAL
// =====================================

  useEffect(() => {

    try {

      const saved =
        loadTeacherPortalData(
          TEACHER_ID
        );

      setData(saved);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Teacher Portal."
      );

    }

  }, []);


// Synchronise shared joining requests with the teacher's class records.
  useEffect(() => {
    function sync() {
      try {
        const latest = loadTeacherPortalData(TEACHER_ID);
        const requests = getTeacherJoiningRequests(TEACHER_ID);
        setJoiningRequests(requests);
        let changed = false;
        const pupils = Object.fromEntries(Object.entries(latest.pupils).map(([key, list]) => [key, list.map(p => {
          const matches = requests.filter(r => r.classId === key && r.pupilId === p.id && r.subjectId);
          const joiningStatus: ClassPupil["joiningStatus"] = matches.some(r => r.status === "Pending") ? "Pending" : matches.some(r => r.status === "Joined") ? "Joined" : "Not Invited";
          const requestCount = matches.reduce((sum, r) => sum + r.requestsSent, 0);
          if (p.joiningStatus === joiningStatus && p.requestCount === requestCount) return p;
          changed = true;
          return {...p, joiningStatus, requestCount};
        })]));
        if (changed) setData(saveTeacherPortalData(TEACHER_ID, {...latest, pupils}));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to sync joining requests.");
      }
    }
    const unsubscribe = subscribeToJoiningRequests(sync);
    sync();
    return unsubscribe;
  }, []);

// =====================================
// SAVE PORTAL
// =====================================

  function save(
    updated: TeacherPortalData
  ) {

    try {

      const saved =
        saveTeacherPortalData(
          TEACHER_ID,
          updated
        );

      setData(saved);

      setError("");

    } catch (err) {

      const message =
        err instanceof Error
          ? err.message
          : "Unable to save.";

      setError(message);

      throw new Error(message);

    }
  }


// =====================================
// NAVIGATION
// =====================================

  function navigate(next: Screen) {
    setJoiningIds([]);

    setNotice("");

    setScreen(next);

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });

  }

  function selectYear(
    selectedYear: number
  ) {

    setYear(selectedYear);

    setClassName("");

    setSubjectName("");

    navigate("academic-year");

  }

  function selectClass(
    selectedClass: string
  ) {

    setClassName(selectedClass);

    setSubjectName("");

    navigate("class-dashboard");

  }

  function selectSubject(
    selectedSubject: string
  ) {

    setSubjectName(
      selectedSubject
    );

    navigate(
      "subject-dashboard"
    );

  }


// =====================================
// LOADING
// =====================================

  if (!data) {

    return (

      <PortalLayout>

        <div
          style={{
            padding: 30,
            textAlign: "center",
          }}
        >

          {error ||
            "Loading Teacher Portal..."}

        </div>

      </PortalLayout>

    );

  }


// =====================================
// CURRENT CLASS DATA
// =====================================

  const classKey =
    JSON.stringify([
      year,
      className,
    ]);

  const currentClasses =
    data.classes[year] ?? [];

  const currentPupils =
    data.pupils[classKey] ?? [];

  const currentSubjects =
    data.subjects[classKey] ?? [];


// =====================================
// ADD YEAR
// =====================================

  function addYear(
    newYear: number
  ) {

    if (!data) return;

    if (
      data.years.includes(newYear)
    ) {
      return;
    }

    save({

      ...data,

      years: [
        ...data.years,
        newYear,
      ].sort((a, b) => a - b),

      classes: {
        ...data.classes,

        [newYear]:
          data.classes[newYear] ?? [],
      },

    });

  }


// =====================================
// REMOVE YEAR — LOCAL DEMO ONLY
// =====================================

  function removeYear(selectedYear: number) {
    if (!data) throw new Error("Teacher Portal is not loaded.");
    const latest = loadTeacherPortalData(TEACHER_ID);
    if (!latest.years.includes(selectedYear)) throw new Error("Academic year not found.");
    if ((latest.classes[selectedYear] ?? []).length > 0) {
      throw new Error("Remove all active classes before removing this year.");
    }
    if (Object.values(latest.classMemberships ?? {}).some(m =>
      m.teacherId === TEACHER_ID && m.status === "Active" &&
      (!latest.sharedClasses?.[m.classId] || latest.sharedClasses[m.classId].academicYear === selectedYear)
    )) throw new Error("Shared class membership requires backend removal first.");
    // Remove only the year from the active navigation list.
    // Adding the same year again restores access to its retained records.
    save({ ...latest, years: latest.years.filter(y => y !== selectedYear) });
    if (year === selectedYear) {
      setClassName("");
      setSubjectName("");
      setJoiningIds([]);
    }
    setNotice("Academic year removed from your local active list. Existing records are preserved.");
  }

// =====================================
// ADD CLASS
// =====================================

  function addClass(
    newClass: string
  ) {

    if (!data) return;

    const name =
      normalizeClassName(newClass);

    if (!name) return;
    const code = data.settings.schoolProfile.schoolCode.toUpperCase().replace(/\s/g, "");
    if (!/^[A-Z0-9]+$/.test(code)) throw new Error("Complete School Code in School Profile first.");

    const classes =
      data.classes[year] ?? [];

    if (
      classes.some(
        (item) =>
          normalizeClassName(item) === name
      )
    ) {
      return;
    }

    // Reuse the original local key when restoring a removed class.
    const legacyKeys = new Set([
      ...Object.keys(data.pupils), ...Object.keys(data.subjects),
      ...Object.keys(data.settings.classSettings), ...Object.keys(data.settings.marksSettings),
      ...Object.keys(data.legacyClassIds ?? {}),
      ...joiningRequests.map(r => r.classId),
      ...extra.worksheets.map(a => JSON.stringify([a.year, a.className])),
      ...extra.quizzes.map(a => JSON.stringify([a.year, a.className])),
      ...extra.minis.map(a => JSON.stringify([a.year, a.className])),
    ]);
    const matches = new Set<string>();
    for (const key of legacyKeys) {
      try {
        const parsed = JSON.parse(key);
        if (Array.isArray(parsed) && parsed.length === 2 && parsed[0] === year && typeof parsed[1] === "string" && normalizeClassName(parsed[1]) === name) matches.add(parsed[1]);
      } catch { /* Ignore unrelated legacy keys. */ }
    }
    if (matches.size > 1) throw new Error("Multiple historical class records match. Developer migration is required.");
    const restoredName = [...matches][0] ?? name;
    const sharedId = data.legacyClassIds?.[JSON.stringify([year, restoredName])];
    if (sharedId) throw new Error("Shared class reactivation requires the connected backend.");
    save({

      ...data,

      classes: {

        ...data.classes,

        [year]: [
          ...classes,
          restoredName,
        ],

      },

    });

  }


// =====================================
// REMOVE CLASS — LOCAL DEMO ONLY
// =====================================

  function removeClass(selectedClass: string) {
    if (!data) throw new Error("Teacher Portal is not loaded.");
    const classes = data.classes[year] ?? [];
    if (!classes.includes(selectedClass)) throw new Error("Class not found.");
    const key = JSON.stringify([year, selectedClass]);
    if (data.legacyClassIds?.[key]) {
      throw new Error("Shared class removal requires the connected backend.");
    }
    // Hide the local folder only. Never delete pupil, subject or result records.
    // Production must remove only the authenticated teacher's membership,
    // close their active assignments and archive the class if no members remain.
    save({ ...data, classes: { ...data.classes, [year]: classes.filter(c => c !== selectedClass) } });
    if (className === selectedClass) {
      setClassName("");
      setSubjectName("");
      setJoiningIds([]);
    }
    setNotice("Class removed from your local active list. Existing records are preserved.");
  }


// =====================================
// ADD SUBJECT
// =====================================

  // Rename only unused local folders; never rewrite historical identifiers.
  function assertUnusedFolder(latest: TeacherPortalData, targetYear: number, targetClass?: string) {
    const matches = (y: number, c: string) => y === targetYear && (targetClass === undefined || normalizeClassName(c) === normalizeClassName(targetClass));
    const keys = [...Object.keys(latest.pupils), ...Object.keys(latest.subjects), ...Object.keys(latest.settings.classSettings), ...Object.keys(latest.settings.marksSettings), ...Object.keys(latest.legacyClassIds ?? {})];
    const linkedKey = keys.some(key => {
      try { const k = JSON.parse(key); return Array.isArray(k) && typeof k[1] === "string" && matches(k[0], k[1]); }
      catch { return true; }
    });
    const raw = localStorage.getItem(DEMO_KEY);
    const stored: DemoData = raw ? JSON.parse(raw) : extra;
    const linked = linkedKey || Object.values(latest.sharedClasses ?? {}).some(c => matches(c.academicYear, c.className)) ||
      getTeacherJoiningRequests(TEACHER_ID).some(r => matches(r.academicYear, r.className)) ||
      [...stored.worksheets, ...stored.quizzes, ...stored.minis].some(a => matches(a.year, a.className)) ||
      stored.papers.length > 0 || stored.online.length > 0 || stored.notifications.length > 0 || Object.keys(stored.remarks).length > 0 ||
      Object.values(latest.assignments).some(items => items.length > 0) || Object.values(latest.pupilRecords).some(items => items.length > 0) ||
      latest.notifications.length > 0 || latest.answeredActivities.length > 0 || Object.keys(latest.teacherRemarks).length > 0 || Object.keys(latest.assignmentOwnership).length > 0;
    if (linked) throw new Error("Existing or historical records may be linked to this folder. Safe renaming requires backend migration.");
  }

  function editYear(oldYear: number, newYear: number) {
    const latest = loadTeacherPortalData(TEACHER_ID);
    if (!latest.years.includes(oldYear)) throw new Error("Academic year not found.");
    if (!Number.isInteger(newYear) || newYear < 2000 || newYear > 2100) throw new Error("Enter a valid academic year.");
    if (oldYear === newYear) return;
    if (latest.years.includes(newYear)) throw new Error("This year already exists.");
    if ((latest.classes[oldYear] ?? []).length || (latest.classes[newYear] ?? []).length) throw new Error("Years containing classes require safe migration before editing.");
    assertUnusedFolder(latest, oldYear);
    assertUnusedFolder(latest, newYear);
    const classes = {...latest.classes};
    delete classes[oldYear];
    classes[newYear] = [];
    save({...latest, classes, years: latest.years.map(y => y === oldYear ? newYear : y).sort((a,b) => a-b)});
    if (year === oldYear) { setYear(newYear); setClassName(""); setSubjectName(""); setJoiningIds([]); }
    setNotice("Academic year updated.");
  }

  function editClass(oldName: string, newName: string) {
    const latest = loadTeacherPortalData(TEACHER_ID);
    const classes = latest.classes[year] ?? [];
    const name = normalizeClassName(newName);
    if (!classes.includes(oldName)) throw new Error("Class not found.");
    if (!name) throw new Error("Enter class name.");
    if (name === normalizeClassName(oldName)) return;
    if (!/^[A-Z0-9]+$/.test(latest.settings.schoolProfile.schoolCode.toUpperCase().replace(/\s/g, ""))) throw new Error("Complete School Code first.");
    if (classes.some(c => c !== oldName && normalizeClassName(c) === name)) throw new Error("This class already exists.");
    assertUnusedFolder(latest, year, oldName);
    assertUnusedFolder(latest, year, name);
    save({...latest, classes: {...latest.classes, [year]: classes.map(c => c === oldName ? name : c)}});
    if (className === oldName) { setClassName(name); setSubjectName(""); setJoiningIds([]); }
    setNotice("Class name updated.");
  }

  function normalizeSubject(value: string) {
    return value.trim().replace(/\s+/g, " ").toUpperCase();
  }

  function addSubject(newSubject: string) {
    const latest = loadTeacherPortalData(TEACHER_ID);
    const name = normalizeSubject(newSubject);
    if (!name) throw new Error("Enter subject name.");
    const subjects = latest.subjects[classKey] ?? [];
    if (subjects.some(s => normalizeSubject(s) === name)) throw new Error("This subject already exists.");
    save({...latest, subjects: {...latest.subjects, [classKey]: [...subjects, name]}});
  }

  // Local demo: conservatively block changes to subjects with linked records.
  function changeSubject(oldName: string, newName?: string) {
    const latest = loadTeacherPortalData(TEACHER_ID);
    const subjects = latest.subjects[classKey] ?? [];
    if (!subjects.includes(oldName)) throw new Error("Subject not found.");
    const name = newName === undefined ? undefined : normalizeSubject(newName);
    if (name === oldName) return;
    if (name !== undefined && (!name || subjects.some(s => s !== oldName && normalizeSubject(s) === name))) throw new Error("Enter a unique subject name.");
    if (latest.legacyClassIds?.[classKey]) throw new Error("Shared subject changes require the connected backend.");
    const raw = localStorage.getItem(DEMO_KEY);
    const stored: DemoData = raw ? JSON.parse(raw) : extra;
    const matches = (value: string) => normalizeSubject(value) === normalizeSubject(oldName);
    const linked = getTeacherJoiningRequests(TEACHER_ID).some(r => r.classId === classKey && (!r.subjectId || matches(r.subjectName) || matches(r.subjectId))) ||
      [...stored.worksheets, ...stored.quizzes, ...stored.minis].some(a => a.year === year && a.className === className && matches(a.subjectName)) ||
      stored.notifications.length > 0 || Object.keys(stored.remarks).length > 0 ||
      Object.values(latest.assignments).some(items => items.length > 0) ||
      Object.values(latest.pupilRecords).some(items => items.length > 0) ||
      latest.notifications.length > 0 || latest.answeredActivities.length > 0 || Object.keys(latest.teacherRemarks).length > 0 || Object.keys(latest.assignmentOwnership).length > 0;
    if (linked) throw new Error("Existing activity records may be linked to this subject. Safe changes require backend migration or archiving.");
    save({...latest, subjects: {...latest.subjects, [classKey]: name === undefined ? subjects.filter(s => s !== oldName) : subjects.map(s => s === oldName ? name : s)}});
    if (subjectName === oldName) { setSubjectName(name ?? ""); setJoiningIds([]); }
    setNotice(name === undefined ? "Subject removed." : "Subject updated.");
  }

  function editSubject(oldName: string, newName: string) { changeSubject(oldName, newName); }
  function removeSubject(oldName: string) { changeSubject(oldName); }


// =====================================
// BREADCRUMB
// =====================================

  const settingsScreens: Screen[] = [
    "settings",
    "school-profile",
    "teacher-profile",
    "class-settings",
    "marks-settings",
  ];

  const breadcrumb = [

    {
      id: "manage-class",

      label: "Manage Class",

      onClick: () =>
        navigate("manage-class"),
    },

  ];

  if (
    settingsScreens.includes(screen)
  ) {

    breadcrumb.push({

      id: "settings",

      label: "Settings",

      onClick: () =>
        navigate("settings"),

    });

    const settingLabels:
      Partial<Record<Screen, string>> = {

      "school-profile":
        "School Profile",

      "teacher-profile":
        "Teacher Profile",

      "class-settings":
        "Class Settings",

      "marks-settings":
        "Marks Settings",

    };

    if (settingLabels[screen]) {

      breadcrumb.push({

        id: screen,

        label:
          settingLabels[screen] ?? "",

        onClick: () =>
          navigate(screen),

      });

    }

  } else if (
    screen !== "manage-class"
  ) {

    breadcrumb.push({

      id: "year",

      label: String(year),

      onClick: () =>
        navigate("academic-year"),

    });

    if (
      screen !== "academic-year"
    ) {

      breadcrumb.push({

        id: "class",

        label: className,

        onClick: () =>
          navigate("class-dashboard"),

      });

    }

    if (subjectName && !["academic-year","class-dashboard","subjects"].includes(screen)) {
      breadcrumb.push({id:"subject",label:subjectName,onClick:()=>navigate("subject-dashboard")});
    }
    if (screen === "pupils" || ["add-pupil","pupil-profile","all-work","incomplete-work","completed-work","notifications","performance-report"].includes(screen)) {
      breadcrumb.push({id:"pupils",label:"Pupils",onClick:()=>navigate("pupils")});
    }
    if (screen === "overall-performance") breadcrumb.push({id:"overall",label:"Performance",onClick:()=>navigate("overall-performance")});

  }


// =====================================
// SCREEN CONTENT
// =====================================


  const subjectRequests = joiningRequests.filter(r=>r.classId===classKey && r.academicYear===year && (subjectName ? r.subjectId===subjectName.trim().toLowerCase() : currentSubjects.some(s=>s.trim().toLowerCase()===r.subjectId)));
  const subjectPupils = currentPupils.map(p=>{
    const matches=subjectRequests.filter(r=>r.pupilId===p.id);
    const joiningStatus: ClassPupil["joiningStatus"] = matches.some(r=>r.status==="Joined")?"Joined":matches.some(r=>r.status==="Pending")?"Pending":"Not Invited";
    return {...p,joiningStatus,requestCount:matches.reduce((sum,r)=>sum+r.requestsSent,0)};
  });
  const visiblePupils = subjectName ? subjectPupils.filter(p=>subjectRequests.some(r=>r.pupilId===p.id && r.status!=="Removed")) : subjectPupils;
  const pupil = subjectPupils.find(p => p.id === pupilId);
  const joiningPupils = currentPupils.filter(p => joiningIds.includes(p.id));
  const classSettings = data.settings.classSettings[classKey];
  const marksSettings = resolveMarksSettings(data.settings.marksSettings, year, className);
  const passing = classSettings?.passingPercentage ?? 50;
  const activities: ResultActivity[] = [
    ...extra.worksheets.map(a => ({...a, activityType: "Worksheet" as const})),
    ...extra.quizzes.map(a => ({...a, activityType: "Quiz Test" as const})),
    ...extra.minis.map(a => ({...a, activityType: "Mini Quiz" as const})),
  ];
  const records = [...extra.papers, ...extra.online.map(r => ({...r, completed:r.status === "Finished"}))];
  const scoped = activities.filter(a => a.year === year && a.className === className && a.subjectName === subjectName);
  const common = {year,className,subjectName,pupils:subjectPupils.filter(p=>p.joiningStatus==="Joined"),defaultPassingPercentage:passing};
  const reportProps = {year,className,pupils:subjectPupils,activities:scoped,records,schoolProfile:data.settings.schoolProfile,teacherProfile:data.settings.teacherProfile,reportSettings:classSettings?.reportSettings};
  function updatePupils(pupils: ClassPupil[]) { if(data) save({...data,pupils:{...data.pupils,[classKey]:pupils}}); }
  function assign(a: WorksheetAssignment | QuizTestAssignment | MiniQuizAssignment) {
    if ("worksheetId" in a) saveExtra({...extra,worksheets:[...extra.worksheets,a],papers:[...extra.papers,...a.pupilIds.map(pupilId => ({assignmentId:a.id,pupilId,status:"Pending" as const,paperStatus:"Not Submitted" as const,marks:null,evidence:[],completed:false,submittedAt:null,reminderCount:0}))]});
    else { const online = [...extra.online,...a.pupilIds.map(pupilId => ({assignmentId:a.id,pupilId,status:"Pending" as const,marks:null,submittedAt:null,reminderCount:0,submissionId:null}))]; if ("miniQuizId" in a) saveExtra({...extra,minis:[...extra.minis,a],online}); else saveExtra({...extra,quizzes:[...extra.quizzes,a],online}); }
  }
  function updatePaper(record: WorksheetPupilRecord) { const papers=extra.papers.map(r=>r.assignmentId===record.assignmentId&&r.pupilId===record.pupilId?record:r); saveExtra({...extra,papers,worksheets:extra.worksheets.map(a=>({...a,completedCount:papers.filter(r=>r.assignmentId===a.id&&r.completed).length}))}); }
  function notify(id:string, ids:string[]) { const match=(r:{assignmentId:string;pupilId:string;reminderCount:number})=>r.assignmentId===id&&ids.includes(r.pupilId); saveExtra({...extra,papers:extra.papers.map(r=>match(r)?{...r,reminderCount:r.reminderCount+1}:r),online:extra.online.map(r=>match(r)?{...r,reminderCount:r.reminderCount+1}:r)}); }
  function viewRecord(record:PupilResultRecord, back:Screen) { const activity=activities.find(a=>a.id===record.assignmentId); const p=currentPupils.find(p=>p.id===record.pupilId); if(activity&&p){setSelection({activity,pupil:p,record});setReturnScreen(back);navigate("answered");} }
  function viewWork(item:PupilWorkItem) { if(item.record&&item.completed) viewRecord(item.record,screen); else setNotice("This activity has not been completed."); }
  function openMonitor(id:string,next:Screen){setAssignmentId(id);navigate(next);}
  function openReport(folder:"parent-report"|"analysis") {setReportPupil("");setReportSubject(overall?undefined:subjectName);setReportReturn(screen==="overall-performance"?"overall-performance":"report");navigate(folder);}
  const worksheet=extra.worksheets.find(a=>a.id===assignmentId);
  const quiz=extra.quizzes.find(a=>a.id===assignmentId);
  const mini=extra.minis.find(a=>a.id===assignmentId);
  const evidenceRecord=extra.papers.find(r=>r.assignmentId===assignmentId&&r.pupilId===evidenceId);
  const evidencePupil=currentPupils.find(p=>p.id===evidenceId);
  const workProps=pupil?{year,className,pupil,activities:scoped,records,onView:viewWork,onBack:()=>navigate("pupil-profile")}:null;

  if (!["manage-class","academic-year","class-dashboard","settings","school-profile","teacher-profile","class-settings","marks-settings","pupils","subjects","subject-dashboard","overall-performance"].includes(screen)) breadcrumb.push({id:screen,label:screen.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" "),onClick:()=>navigate(screen)});
  function renderScreen() {

    if (!data) return null;

    switch (screen) {


// =====================================
// MANAGE CLASS
// =====================================

      case "manage-class":

        return (

          <ManageClass

            years={data.years}

            onAddYear={addYear}
            onBack={() => window.location.assign("/")}
            classesByYear={data.classes}
            onRemoveYear={removeYear}
            onEditYear={editYear}

            onSelectYear={selectYear}

            onSettings={() =>
              navigate("settings")
            }

          />

        );


// =====================================
// ACADEMIC YEAR
// =====================================

      case "academic-year":

        return (

          <AcademicYear

            year={year}

            classes={currentClasses}
            schoolCode={data.settings.schoolProfile.schoolCode}
            // Production: pass existingClasses from the authorized school/year directory.

            onAddClass={addClass}
            onRemoveClass={removeClass}
            onEditClass={editClass}

            onSelectClass={selectClass}

            onBack={() =>
              navigate("manage-class")
            }

          />

        );


// =====================================
// CLASS DASHBOARD
// =====================================

      case "class-dashboard":
        return <SubjectList year={year} className={className} subjects={currentSubjects} onAddSubject={addSubject} onEditSubject={editSubject} onRemoveSubject={removeSubject} onOpenPupils={()=>{setSubjectName("");navigate("pupils");}} onSelectSubject={selectSubject} onBack={()=>navigate("academic-year")}/>;

// =====================================
// SETTINGS
// =====================================

      case "settings":

        return (

          <Settings

            onSchoolProfile={() =>
              navigate("school-profile")
            }

            onTeacherProfile={() =>
              navigate("teacher-profile")
            }

            onClassSettings={() =>
              navigate("class-settings")
            }

            onMarksSettings={() =>
              navigate("marks-settings")
            }

            onBack={() =>
              navigate("manage-class")
            }

          />

        );


// =====================================
// SCHOOL PROFILE
// =====================================

      case "school-profile":

        return (

          <SchoolProfile

            profile={
              data.settings.schoolProfile
            }

            onSave={(profile) => {

              save({

                ...data,

                settings: {

                  ...data.settings,

                  schoolProfile: profile,

                },

              });

            }}

            onBack={() =>
              navigate("settings")
            }

          />

        );


// =====================================
// TEACHER PROFILE
// =====================================

      case "teacher-profile":

        return (

          <TeacherProfile

            profile={
              data.settings.teacherProfile
            }

            onSave={(profile) => {

              save({

                ...data,

                settings: {

                  ...data.settings,

                  teacherProfile: profile,

                },

              });

            }}

            onBack={() =>
              navigate("settings")
            }

          />

        );


// =====================================
// CLASS SETTINGS
// =====================================

      case "class-settings":

        return (

          <ClassSettings

            years={data.years}

            classes={data.classes}

            settings={
              data.settings.classSettings
            }

            teacherName={
              data.settings.teacherProfile
                .teacherName
            }

            onSave={(
              selectedYear,
              oldClassName,
              settings
            ) => {

              if (
                settings.className !==
                oldClassName
              ) {

                const message =
                  "Class renaming will be enabled after full data migration is connected.";

                setError(message);

                throw new Error(message);

              }

              const key =
                JSON.stringify([
                  selectedYear,
                  oldClassName,
                ]);

              save({

                ...data,

                settings: {

                  ...data.settings,

                  classSettings: {

                    ...data.settings
                      .classSettings,

                    [key]: settings,

                  },

                },

              });

            }}

            onBack={() =>
              navigate("settings")
            }

          />

        );


// =====================================
// MARKS SETTINGS
// =====================================

      case "marks-settings":

        return (

          <MarksSettings

            years={data.years}

            classes={data.classes}

            settings={
              data.settings.marksSettings
            }

            onSave={(
              selectedYear,
              selectedClass,
              settings
            ) => {

              const key =
                JSON.stringify([
                  selectedYear,
                  selectedClass,
                ]);

              save({

                ...data,

                settings: {

                  ...data.settings,

                  marksSettings: {

                    ...data.settings
                      .marksSettings,

                    [key]: settings,

                  },

                },

              });

            }}

            onBack={() =>
              navigate("settings")
            }

          />

        );


// =====================================
// PUPIL LIST
// =====================================

      case "pupils":

        return (

          <PupilList

            year={year}

            className={className}

            pupils={visiblePupils}
            subjectName={subjectName || undefined}
            onAddPupil={subjectName ? undefined : () => navigate("add-pupil")}

            onSelectPupil={(p) => {setPupilId(p.id); navigate("pupil-profile");}}

            onSendRequest={id => setJoiningIds([id])}
            onSendBulkRequest={ids => setJoiningIds(Array.from(new Set(ids)))}

            onRemovePupil={(id) => {
              const matches = getTeacherJoiningRequests(TEACHER_ID).filter(r=>r.classId===classKey && r.academicYear===year && r.pupilId===id && r.status!=="Removed" && (!subjectName || r.subjectId===subjectName.trim().toLowerCase()));
              if (matches.some(r=>!r.subjectId)) throw new Error("Legacy membership requires migration before removal.");
              for (const sid of new Set(matches.map(r=>r.subjectId))) removePupilFromSubject(TEACHER_ID,classKey,sid,year,id);
              if (!subjectName) updatePupils(currentPupils.filter(p=>p.id!==id));
            }}
            onBack={()=>navigate(subjectName ? "subject-dashboard" : "class-dashboard")}

          />

        );


// =====================================
// SUBJECT LIST
// =====================================

      case "subjects":

        return (

          <SubjectList

            year={year}

            className={className}

            subjects={currentSubjects}

            onAddSubject={addSubject} onEditSubject={editSubject} onRemoveSubject={removeSubject}

            onOpenPupils={()=>{setSubjectName("");navigate("pupils");}} onSelectSubject={selectSubject}

            onBack={() =>
              navigate("class-dashboard")
            }

          />

        );


// =====================================
// SUBJECT DASHBOARD
// =====================================

      case "subject-dashboard":

        return (

          <SubjectDashboard

            year={year}

            className={className}

            subjectName={subjectName}

            onSelectFolder={(folder) => {setOverall(false); navigate(folder);}}

            onBack={() =>
              navigate("class-dashboard")
            }

          />

        );


// =====================================
// OVERALL PERFORMANCE
// =====================================

      case "add-pupil": return <AddPupil year={year} className={className} pupils={currentPupils} onSearchPupil={async code=>demoPupils.find(p=>p.pupilCode===code)??null} onAddPupil={p=>updatePupils([...currentPupils,p])} onSendRequest={id=>setJoiningIds([id])} onBack={()=>navigate("pupils")}/>;
      case "pupil-profile": return pupil?<PupilProfile year={year} className={className} pupil={pupil} onSelectFolder={navigate} onBack={()=>navigate("pupils")}/>:null;
      case "worksheet": return <WorksheetPage {...common} assignments={extra.worksheets} onSearchWorksheet={async code=>code===demoWorksheet.code?demoWorksheet:null} renderWorksheetPreview={demoPreview} onPrintWorksheet={()=>window.print()} onAssign={assign} onViewAssignment={a=>openMonitor(a.id,"monitor-worksheet")} onBack={()=>navigate("subject-dashboard")}/>;
      case "quiz-test": return <QuizTestPage {...common} assignments={extra.quizzes} onSearchQuizTest={async code=>code===demoQuiz.code?demoQuiz:null} renderQuizTestPreview={demoPreview} onAssign={assign} onViewAssignment={a=>openMonitor(a.id,"monitor-quiz")} onBack={()=>navigate("subject-dashboard")}/>;
      case "mini-quiz": return <MiniQuizPage {...common} assignments={extra.minis} onSearchMiniQuiz={async code=>code===demoMini.code?demoMini:null} renderMiniQuizPreview={demoPreview} onAssign={assign} onViewAssignment={a=>openMonitor(a.id,"monitor-mini")} onBack={()=>navigate("subject-dashboard")}/>;
      case "monitor-worksheet": return worksheet?<WorksheetMonitoring assignment={worksheet} pupils={currentPupils} records={extra.papers} onUpdateRecord={updatePaper} onNotify={notify} onEvidence={r=>setEvidenceId(r.pupilId)} onView={r=>viewRecord(r,"monitor-worksheet")} onBack={()=>navigate("worksheet")}/>:null;
      case "monitor-quiz": return quiz?<QuizTestMonitoring assignment={quiz} pupils={currentPupils} records={extra.online} onNotify={notify} onView={r=>viewRecord({...r,completed:r.status==="Finished"},"monitor-quiz")} onBack={()=>navigate("quiz-test")}/>:null;
      case "monitor-mini": return mini?<MiniQuizMonitoring assignment={mini} pupils={currentPupils} records={extra.online} onNotify={notify} onView={r=>viewRecord({...r,completed:r.status==="Finished"},"monitor-mini")} onBack={()=>navigate("mini-quiz")}/>:null;
      case "results": return <ResultsPage {...common} activities={scoped} records={records} onViewAnsweredActivity={s=>{setSelection(s);setReturnScreen("results");navigate("answered");}} onRemedialImprovement={(s,m)=>{setSelection(s);setFollowupMode(m);navigate("followup");}} onBack={()=>navigate("subject-dashboard")}/>;
      case "answered": return selection?<AnsweredActivity selection={selection} data={{assignmentId:selection.activity.id,pupilId:selection.pupil.id,questions:[],evidence:extra.papers.find(r=>r.assignmentId===selection.activity.id&&r.pupilId===selection.pupil.id)?.evidence??[]}} onBack={()=>navigate(returnScreen)}/>:null;
      case "followup": return selection?<RemedialImprovement selection={selection} mode={followupMode} defaultPassingPercentage={passing} onSearchActivity={async(type,code)=>{const r=type==="Worksheet"?demoWorksheet:type==="Quiz Test"?demoQuiz:demoMini;return code===r.code?{...r,activityType:type,totalMarks:"totalMarks" in r && typeof r.totalMarks === "number" ? r.totalMarks : null}:null;}} renderActivityPreview={demoPreview} onAssign={a=>{const base={...a,additionalInformation:[],completedCount:0};if(a.activityType==="Worksheet")assign({...base,worksheetId:a.resourceId,mode:"print-and-do"});else if(a.activityType==="Quiz Test")assign({...base,quizTestId:a.resourceId,durationMinutes:a.durationMinutes??10,mode:"online"});else assign({...base,miniQuizId:a.resourceId,gameType:a.gameType??"Memory Game",durationMinutes:a.durationMinutes??5,mode:"online"});}} onBack={()=>navigate("results")}/>:null;
      case "report":
      case "overall-performance": return <ReportDashboard year={year} className={className} subjectName={subjectName} onSelectFolder={openReport} onBack={()=>navigate("subject-dashboard")}/>;
      case "parent-report": return <OverallParentReport {...reportProps} subjectName={reportSubject} initialPupilId={reportPupil} marksSettings={marksSettings} onBack={()=>navigate(reportReturn)}/>;
      case "analysis": return <OverallAnalysis {...reportProps} subjectName={reportSubject} initialPupilId={reportPupil} onExportExcel={async data=>{const ExcelJS=await import("exceljs");const book=new ExcelJS.Workbook();const sheet=book.addWorksheet("Analysis");sheet.addRow([data.schoolName]);sheet.addRow([data.year,data.className,data.subjectName]);sheet.addRow(["Code","Activity Type","Learning Standard","Total Assigned","Done","Incomplete","Pass","Fail","Average"]);for(const r of [...data.rows,data.totals])sheet.addRow([r.code,r.activityType,r.learningStandard,r.totalAssigned,r.done,r.incomplete,r.pass,r.fail,r.average]);const buffer=await book.xlsx.writeBuffer();const url=URL.createObjectURL(new Blob([new Uint8Array(buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));const link=document.createElement("a");link.href=url;link.download="Analysis.xlsx";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}} onBack={()=>navigate(reportReturn)}/>;
      case "all-work": return workProps?<AllWork {...workProps}/>:null;
      case "completed-work": return workProps?<CompletedWork {...workProps}/>:null;
      case "incomplete-work": return workProps?<IncompleteWork {...workProps} onNotify={(id,ids)=>{saveExtra({...extra,papers:extra.papers.map(r=>r.pupilId===id&&ids.includes(r.assignmentId)?{...r,reminderCount:r.reminderCount+1}:r),online:extra.online.map(r=>r.pupilId===id&&ids.includes(r.assignmentId)?{...r,reminderCount:r.reminderCount+1}:r)});}}/>:null;
      case "notifications": return pupil?<Notifications year={year} className={className} pupil={pupil} notifications={extra.notifications} onSend={n=>saveExtra({...extra,notifications:[...extra.notifications,n]})} onRemind={id=>saveExtra({...extra,notifications:extra.notifications.map(n=>n.id===id?{...n,lastSentAt:new Date().toISOString(),readAt:null,reminderCount:n.reminderCount+1}:n)})} onBack={()=>navigate("pupil-profile")}/>:null;
      case "performance-report": return workProps?<PerformanceReport {...workProps} marksSettings={marksSettings} remarks={Object.fromEntries(Object.entries(extra.remarks).filter(([k])=>k.startsWith(pupilId+":" )).map(([k,v])=>[k.slice(pupilId.length+1),v]))} onSaveRemarks={(id,subject,remarks)=>saveExtra({...extra,remarks:{...extra.remarks,[id+":"+JSON.stringify([subject])]:remarks}})} onGenerateReport={(id,subject,_types)=>{setReportPupil(id);setReportSubject(subject??undefined);setReportReturn("performance-report");navigate("parent-report");}}/>:null;

      default:

        return null;

    }

  }


// =====================================
// MAIN LAYOUT
// =====================================

  return (

    <PortalLayout

      breadcrumb={

        <NavigationBreadcrumb
          items={breadcrumb}
        />

      }

    >

      {error && (

        <div
          role="alert"
          style={{
            margin: 12,
            padding: 12,
            color: "#991b1b",
            border: "1px solid #fca5a5",
            borderRadius: 8,
          }}
        >

          {error}

        </div>

      )}

      {notice && (

        <div
          role="status"
          style={{
            margin: 12,
            padding: 12,
            border: "1px solid #c4b5fd",
            borderRadius: 8,
          }}
        >

          {notice}

        </div>

      )}

      {renderScreen()}
      {joiningPupils.length > 0 && <PupilJoiningRequest
        key={JSON.stringify([classKey, joiningIds])}
        year={year}
        className={className}
        pupils={joiningPupils}
        teacherName={data.settings.teacherProfile.teacherName}
        schoolName={data.settings.schoolProfile.schoolName}
        subjects={subjectName ? [subjectName] : currentSubjects}
        requests={joiningRequests.filter(r => r.classId === classKey)}
        onSendRequest={(id, subjectId, selectedSubject)=>{
          const p = currentPupils.find(item=>item.id===id);
          if (!p || !joiningIds.includes(id)) throw new Error("Pupil not found in selection.");
          if ((subjectName && selectedSubject !== subjectName) || !currentSubjects.includes(selectedSubject) || subjectId !== selectedSubject.trim().toLowerCase()) throw new Error("Invalid subject.");
          const teacherName = data.settings.teacherProfile.teacherName.trim();
          const schoolName = data.settings.schoolProfile.schoolName.trim();
          if (!teacherName || !schoolName) throw new Error("Complete Teacher and School Profiles first.");
          sendJoiningRequest({teacherId:TEACHER_ID,teacherName,schoolName,pupilId:p.id,pupilCode:p.pupilCode,pupilName:p.name,classId:classKey,className,academicYear:year,subjectId,subjectName:selectedSubject});
        }}
        onClose={()=>setJoiningIds([])}
      />}
      {worksheet && evidenceRecord && evidencePupil && <WorksheetEvidence assignment={worksheet} pupil={evidencePupil} record={evidenceRecord} onSave={updatePaper} onClose={()=>setEvidenceId("")}/>}


    </PortalLayout>

  );

}
