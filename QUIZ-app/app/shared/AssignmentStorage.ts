"use client";

export type AssignmentType =
  | "Worksheet"
  | "Quiz Test"
  | "Mini Quiz";

export type AssignmentTarget = {
  academicYear: number;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  pupilIds: string[];
};

export type SharedAssignment = AssignmentTarget & {
  id: string;
  resourceId: string;
  resourceCode: string;
  resourceTitle: string;
  learningStandard?: string;
  activityType: AssignmentType;

  creatorTeacherId: string;
  assigningTeacherId: string;
  teacherName: string;
  schoolName: string;

  totalMarks: number | null;
  durationMinutes: number | null;
  assignedAt: string;
  dueDate: string | null;

  status: "Active" | "Archived";
};

export type AssignmentInput = Omit<
  SharedAssignment,
  "id" | "assignedAt" | "status"
>;

const STORAGE_KEY = "eduvels.assignments.v1";
const EVENT_NAME = "eduvels:assignments-changed";

// LOAD ALL ASSIGNMENTS

export function loadAssignments(): SharedAssignment[] {
  if (typeof window === "undefined") return [];

  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) return [];

  const records = JSON.parse(raw);

  if (!Array.isArray(records)) {
    throw new Error("Invalid assignment storage.");
  }

  return records;
}

// SAVE ASSIGNMENTS

function saveAssignments(records: SharedAssignment[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(records)
  );

  window.dispatchEvent(new Event(EVENT_NAME));
}

// PUBLISH ASSIGNMENT

export function publishAssignment(
  input: AssignmentInput
): SharedAssignment {
  if (
    !input.resourceId ||
    !input.resourceCode.trim() ||
    !input.resourceTitle.trim() ||
    !input.assigningTeacherId ||
    !input.creatorTeacherId ||
    !input.classId ||
    !input.subjectId
  ) {
    throw new Error("Assignment details are incomplete.");
  }

  const records = loadAssignments();

  const existing = records.find(
    (item) =>
      item.resourceId === input.resourceId &&
      item.activityType === input.activityType &&
      item.assigningTeacherId === input.assigningTeacherId &&
      item.academicYear === input.academicYear &&
      item.classId === input.classId &&
      item.subjectId === input.subjectId &&
      item.status === "Active"
  );

  // Prevent duplicate assignments.

  if (existing) {
    if (
      input.learningStandard !== undefined &&
      existing.learningStandard !== input.learningStandard
    ) {
      const updated = {
        ...existing,
        learningStandard: input.learningStandard
      };

      saveAssignments(
        records.map(item =>
          item.id === existing.id ? updated : item
        )
      );

      return updated;
    }

    return existing;
  }

  const assignment: SharedAssignment = {
    ...input,
    pupilIds: [...new Set(input.pupilIds)],
    id: crypto.randomUUID(),
    assignedAt: new Date().toISOString(),
    status: "Active",
  };

  saveAssignments([...records, assignment]);

  return assignment;
}

// TEACHER ASSIGNMENTS

export function getTeacherAssignments(
  teacherId: string
): SharedAssignment[] {
  return loadAssignments().filter(
    (item) =>
      item.assigningTeacherId === teacherId &&
      item.status === "Active"
  );
}

// CLASS AND SUBJECT ASSIGNMENTS

export function getSubjectAssignments(
  teacherId: string,
  academicYear: number,
  classId: string,
  subjectId: string,
  activityType?: AssignmentType
): SharedAssignment[] {
  return getTeacherAssignments(teacherId).filter(
    (item) =>
      item.academicYear === academicYear &&
      item.classId === classId &&
      item.subjectId === subjectId &&
      (!activityType ||
        item.activityType === activityType)
  );
}

// PUPIL ASSIGNMENTS

export function getPupilAssignments(
  pupilId: string,
  activityType?: AssignmentType
): SharedAssignment[] {
  return loadAssignments().filter(
    (item) =>
      item.status === "Active" &&
      item.pupilIds.includes(pupilId) &&
      (!activityType ||
        item.activityType === activityType)
  );
}

// FIND ASSIGNMENT

export function getAssignmentById(
  assignmentId: string
): SharedAssignment | null {
  return (
    loadAssignments().find(
      (item) => item.id === assignmentId
    ) ?? null
  );
}

// ARCHIVE ASSIGNMENT

export function archiveAssignment(
  assignmentId: string,
  teacherId: string
) {
  const records = loadAssignments();

  const assignment = records.find(
    (item) => item.id === assignmentId
  );

  if (
    !assignment ||
    assignment.assigningTeacherId !== teacherId
  ) {
    throw new Error("Assignment not found.");
  }

  saveAssignments(
    records.map((item) =>
      item.id === assignmentId
        ? { ...item, status: "Archived" as const }
        : item
    )
  );
}

// LIVE SYNCHRONISATION

export function subscribeToAssignments(
  callback: () => void
): () => void {
  function handleStorage(event: StorageEvent) {
    if (
      event.key === STORAGE_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", handleStorage);
  };
}
export function publishQuizToClasses(
  resource: {
    id: string;
    code: string;
    title: string;
    learningStandard?: string;
    activityType: "Quiz Test" | "Mini Quiz";
    teacherId: string;
    teacherName: string;
    schoolName: string;
    totalMarks: number | null;
    durationMinutes: number | null;
  },
  targets: AssignmentTarget[]
) {
  return targets.map((target) =>
    publishAssignment({
      ...target,
      resourceId: resource.id,
      resourceCode: resource.code,
      resourceTitle: resource.title,
      learningStandard: resource.learningStandard,
      activityType: resource.activityType,
      creatorTeacherId: resource.teacherId,
      assigningTeacherId: resource.teacherId,
      teacherName: resource.teacherName,
      schoolName: resource.schoolName,
      totalMarks: resource.totalMarks,
      durationMinutes: resource.durationMinutes,
      dueDate: null,
    })
  );
}