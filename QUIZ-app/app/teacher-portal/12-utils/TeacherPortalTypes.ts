
import type {
  SchoolProfileData,
} from "../02-settings/SchoolProfile";

import type {
  TeacherProfileData,
} from "../02-settings/TeacherProfile";

import type {
  ClassSettingsData,
} from "../02-settings/ClassSettings";

import type {
  MarksSettingsData,
  GradeRow,
} from "../02-settings/MarksSettings";

import type {
  ClassPupil,
  PupilJoiningStatus,
} from "../03-pupils/PupilList";

import type {
  PupilSearchResult,
} from "../03-pupils/AddPupil";

import type {
  PupilProfileFolder,
} from "../03-pupils/PupilProfile";

import type {
  SubjectFolder,
} from "../04-subjects/SubjectDashboard";

import type {
  AdditionalInfoItem,
  WorksheetResource,
  WorksheetAssignment,
} from "../05-worksheet/WorksheetPage";

import type {
  WorksheetStatus,
  PaperStatus,
  WorksheetEvidenceItem,
  WorksheetPupilRecord,
} from "../05-worksheet/WorksheetMonitoring";

import type {
  QuizTestResource,
  QuizTestAssignment,
} from "../06-quiz-test/QuizTestPage";

import type {
  QuizTestStatus,
  QuizTestPupilRecord,
} from "../06-quiz-test/QuizTestMonitoring";

import type {
  MiniQuizResource,
  MiniQuizAssignment,
} from "../07-mini-quiz/MiniQuizPage";

import type {
  MiniQuizStatus,
  MiniQuizPupilRecord,
} from "../07-mini-quiz/MiniQuizMonitoring";

import type {
  ResultActivityType,
  ResultActivity,
  PupilResultRecord,
  ResultOutcome,
  ResultSelection,
} from "../08-results/ResultsPage";

import type {
  AnswerStatus,
  AnsweredQuestion,
  AnsweredEvidence,
  AnsweredActivityData,
} from "../08-results/AnsweredActivity";

import type {
  FollowupMode,
  FollowupResource,
  FollowupAssignment,
} from "../08-results/RemedialImprovement";

import type {
  ReportFolder,
} from "../09-reports/ReportDashboard";

import type {
  AnalysisRow,
  AnalysisExportData,
} from "../09-reports/OverallAnalysis";

import type {
  PupilWorkStatus,
  PupilWorkRecord,
  PupilWorkItem,
  PupilWorkScope,
} from "../10-pupil-performance/AllWork";

import type {
  PupilNotification,
} from "../10-pupil-performance/Notifications";


// =====================================
// EXISTING COMPONENT TYPES
// =====================================

export type {
  SchoolProfileData,
  TeacherProfileData,
  ClassSettingsData,
  MarksSettingsData,
  GradeRow,

  ClassPupil,
  PupilJoiningStatus,
  PupilSearchResult,
  PupilProfileFolder,

  SubjectFolder,

  AdditionalInfoItem,

  WorksheetResource,
  WorksheetAssignment,
  WorksheetStatus,
  PaperStatus,
  WorksheetEvidenceItem,
  WorksheetPupilRecord,

  QuizTestResource,
  QuizTestAssignment,
  QuizTestStatus,
  QuizTestPupilRecord,

  MiniQuizResource,
  MiniQuizAssignment,
  MiniQuizStatus,
  MiniQuizPupilRecord,

  ResultActivityType,
  ResultActivity,
  PupilResultRecord,
  ResultOutcome,
  ResultSelection,

  AnswerStatus,
  AnsweredQuestion,
  AnsweredEvidence,
  AnsweredActivityData,

  FollowupMode,
  FollowupResource,
  FollowupAssignment,

  ReportFolder,
  AnalysisRow,
  AnalysisExportData,

  PupilWorkStatus,
  PupilWorkRecord,
  PupilWorkItem,
  PupilWorkScope,
  PupilNotification,
};


// =====================================
// ACADEMIC YEAR AND CLASS
// =====================================

export type AcademicYear = number;

export type ClassName = string;

export type SubjectName = string;

export type PupilId = string;

export type AssignmentId = string;

export type TeacherId = string;

// Shared class contracts for future authenticated backend integration.
// School codes identify schools; they do not authorize teacher access.
export type SchoolCode = string;
export type SharedClassId = string;
export type ClassMembershipId = string;
export type SharedClassStatus = "Active" | "Archived";
export type ClassMembershipStatus = "Active" | "Removed";

export type SharedClassRecord = {
  classId: SharedClassId;
  schoolCode: SchoolCode;
  academicYear: AcademicYear;
  className: ClassName;
  normalizedClassName: string;
  status: SharedClassStatus;
  createdByTeacherId: TeacherId; // Audit only; not ownership.
  createdAt: string;
  updatedAt: string;
};

export type TeacherClassMembership = {
  membershipId: ClassMembershipId;
  classId: SharedClassId;
  teacherId: TeacherId;
  status: ClassMembershipStatus;
  joinedAt: string;
  removedAt: string | null;
};

export type SharedClassesById = Record<SharedClassId, SharedClassRecord>;
export type TeacherClassMembershipsById = Record<ClassMembershipId, TeacherClassMembership>;

// Maps existing local class keys to backend-issued IDs without renaming old records.
export type LegacyClassIdMap = Record<string, SharedClassId>;

// Backend must enforce unique school/year/normalized-name combinations,
// verify school affiliation, and remove memberships rather than delete classes.


export type ClassContext = {
  year: AcademicYear;
  className: ClassName;
};

export type SubjectContext =
  ClassContext & {
    subjectName: SubjectName;
  };

export type PupilContext =
  ClassContext & {
    pupilId: PupilId;
  };


// =====================================
// CLASS RECORDS
// =====================================

export type AcademicYearList =
  AcademicYear[];

export type ClassesByYear =
  Record<number, ClassName[]>;

export type PupilsByClass =
  Record<string, ClassPupil[]>;

export type SubjectsByClass =
  Record<string, SubjectName[]>;


// =====================================
// SETTINGS
// =====================================

export type ClassSettingsMap =
  Record<string, ClassSettingsData>;

export type MarksSettingsMap =
  Record<string, MarksSettingsData>;

export type TeacherPortalSettings = {
  schoolProfile: SchoolProfileData;

  teacherProfile: TeacherProfileData;

  classSettings: ClassSettingsMap;

  marksSettings: MarksSettingsMap;
};


// =====================================
// ACTIVITY TYPES
// =====================================

export type ActivityType =
  ResultActivityType;

export type ActivityMode =
  | "print-and-do"
  | "online";

export type ActivityStatus =
  | "Pending"
  | "Received"
  | "Doing"
  | "Finished";

export type ActivityResource =
  | {
      activityType: "Worksheet";
      resource: WorksheetResource;
    }
  | {
      activityType: "Quiz Test";
      resource: QuizTestResource;
    }
  | {
      activityType: "Mini Quiz";
      resource: MiniQuizResource;
    };


// =====================================
// ASSIGNMENT RECORDS
// =====================================

export type PortalAssignment =
  | {
      activityType: "Worksheet";
      assignment: WorksheetAssignment;
    }
  | {
      activityType: "Quiz Test";
      assignment: QuizTestAssignment;
    }
  | {
      activityType: "Mini Quiz";
      assignment: MiniQuizAssignment;
    };

export type AssignmentCollections = {
  worksheets: WorksheetAssignment[];

  quizTests: QuizTestAssignment[];

  miniQuizzes: MiniQuizAssignment[];

  followups: FollowupAssignment[];
};


// =====================================
// PUPIL ACTIVITY RECORDS
// =====================================

export type PortalPupilRecord =
  | {
      activityType: "Worksheet";
      record: WorksheetPupilRecord;
    }
  | {
      activityType: "Quiz Test";
      record: QuizTestPupilRecord;
    }
  | {
      activityType: "Mini Quiz";
      record: MiniQuizPupilRecord;
    };

export type PupilRecordCollections = {
  worksheets: WorksheetPupilRecord[];

  quizTests: QuizTestPupilRecord[];

  miniQuizzes: MiniQuizPupilRecord[];
};


// =====================================
// ASSIGNMENT OWNERSHIP
// =====================================

export type AssignmentOwnership = {
  assignmentId: AssignmentId;

  assigningTeacherId: TeacherId;

  creatorTeacherId: TeacherId;

  resourceId: string;

  activityType: ActivityType;

  assignedAt: string;
};

export type AssignmentOwnershipMap =
  Record<string, AssignmentOwnership>;


// =====================================
// REMEDIAL AND IMPROVEMENT
// =====================================

export type FollowupLink = {
  assignmentId: AssignmentId;

  originalAssignmentId: AssignmentId;

  pupilId: PupilId;

  mode: FollowupMode;
};


// =====================================
// PARENT CONTACTS AND REMARKS
// =====================================

export type ParentContacts =
  Record<PupilId, string>;

export type TeacherRemarksMap =
  Record<string, string>;


// =====================================
// NAVIGATION
// =====================================

export type TeacherPortalPage =
  | "manage-class"

  | "academic-year"

  | "class-dashboard"

  | "settings"

  | "school-profile"

  | "teacher-profile"

  | "class-settings"

  | "marks-settings"

  | "pupil-list"

  | "add-pupil"

  | "pupil-profile"

  | "subject-list"

  | "subject-dashboard"

  | "worksheet"

  | "worksheet-monitoring"

  | "quiz-test"

  | "quiz-test-monitoring"

  | "mini-quiz"

  | "mini-quiz-monitoring"

  | "results"

  | "answered-activity"

  | "remedial-improvement"

  | "report-dashboard"

  | "parent-report"

  | "analysis"

  | "all-work"

  | "incomplete-work"

  | "completed-work"

  | "notifications"

  | "performance-report";

export type TeacherPortalNavigation = {
  page: TeacherPortalPage;

  year: AcademicYear | null;

  className: ClassName | null;

  subjectName: SubjectName | null;

  pupilId: PupilId | null;

  assignmentId: AssignmentId | null;

  activityType: ActivityType | null;

  followupMode: FollowupMode | null;
};


// =====================================
// COMPLETE TEACHER PORTAL DATA
// =====================================

export type TeacherPortalData = {
  version: number;

  teacherId: TeacherId;

  years: AcademicYearList;

  classes: ClassesByYear;

  // Optional until storage migration and backend integration are complete.
  sharedClasses?: SharedClassesById;
  classMemberships?: TeacherClassMembershipsById;
  legacyClassIds?: LegacyClassIdMap;

  pupils: PupilsByClass;

  subjects: SubjectsByClass;

  settings: TeacherPortalSettings;

  assignments: AssignmentCollections;

  pupilRecords: PupilRecordCollections;

  assignmentOwnership:
    AssignmentOwnershipMap;

  answeredActivities:
    AnsweredActivityData[];

  notifications:
    PupilNotification[];

  parentContacts:
    ParentContacts;

  teacherRemarks:
    TeacherRemarksMap;

  updatedAt: string;
};


// =====================================
// DATA KEYS
// =====================================

export function classKey(
  year: AcademicYear,
  className: ClassName
): string {
  return JSON.stringify([
    year,
    className,
  ]);
}

export function subjectKey(
  year: AcademicYear,
  className: ClassName,
  subjectName: SubjectName
): string {
  return JSON.stringify([
    year,
    className,
    subjectName,
  ]);
}

export function pupilKey(
  year: AcademicYear,
  className: ClassName,
  pupilId: PupilId
): string {
  return JSON.stringify([
    year,
    className,
    pupilId,
  ]);
}

export function pupilRecordKey(
  assignmentId: AssignmentId,
  pupilId: PupilId
): string {
  return JSON.stringify([
    assignmentId,
    pupilId,
  ]);
}

export function teacherRemarksKey(
  year: AcademicYear,
  className: ClassName,
  pupilId: PupilId,
  subjectName: SubjectName | null
): string {
  return JSON.stringify([
    year,
    className,
    pupilId,
    subjectName,
  ]);
}


// =====================================
// INITIAL NAVIGATION
// =====================================

export function createInitialNavigation():
  TeacherPortalNavigation {
  return {
    page: "manage-class",

    year: null,

    className: null,

    subjectName: null,

    pupilId: null,

    assignmentId: null,

    activityType: null,

    followupMode: null,
  };
}
