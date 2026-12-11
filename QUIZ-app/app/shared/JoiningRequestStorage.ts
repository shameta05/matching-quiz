
"use client";

// EDUVELS — Shared Joining Request Storage
// Local demonstration only.
// Replace with backend API during production integration.

const STORAGE_KEY = "eduvels.joining-requests.v1";
const CHANGE_EVENT = "eduvels:joining-requests-changed";

export type JoiningStatus =
  | "Pending"
  | "Joined"
  | "Declined"
  | "Removed";

export interface JoiningRequest {
  id: string;

  teacherId: string;
  teacherName: string;
  schoolName: string;

  pupilId: string;
  pupilCode: string;
  pupilName: string;

  classId: string;
  className: string;

  subjectId: string;
  subjectName: string;

  academicYear: number;

  status: JoiningStatus;
  requestsSent: number;

  createdAt: string;
  lastSentAt: string;
  respondedAt?: string;
  removedAt?: string;

  read: boolean;
}

export type JoiningRequestInput = Omit<
  JoiningRequest,
  | "id"
  | "status"
  | "requestsSent"
  | "createdAt"
  | "lastSentAt"
  | "respondedAt"
  | "removedAt"
  | "read"
  | "subjectId"
  | "subjectName"
> & {
  subjectId?: string;
  subjectName?: string;
};


// =====================================
// NORMALISE PUPIL CODE
// =====================================

function normaliseCode(code: string): string {
  return code.trim().toUpperCase();
}


// =====================================
// NORMALISE SUBJECT
// =====================================

function normaliseSubject(value: string): string {
  return value.trim().toLowerCase();
}


// =====================================
// LOAD JOINING REQUESTS
// =====================================

export function loadJoiningRequests(): JoiningRequest[] {
  if (typeof window === "undefined") {
    return [];
  }

  const stored = window.localStorage.getItem(
    STORAGE_KEY
  );

  if (!stored) {
    return [];
  }

  const parsed: unknown = JSON.parse(stored);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid joining request data.");
  }

  return (parsed as JoiningRequest[]).map(
    (request) => ({
      ...request,

      subjectId:
        request.subjectId || "",

      subjectName:
        request.subjectName || "Not specified",
    })
  );
}


// =====================================
// SAVE JOINING REQUESTS
// =====================================

function saveJoiningRequests(
  requests: JoiningRequest[]
): void {

  if (typeof window === "undefined") {
    throw new Error(
      "Browser storage is unavailable."
    );
  }

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(requests)
  );

  window.dispatchEvent(
    new Event(CHANGE_EVENT)
  );
}


// =====================================
// SEND OR RESEND REQUEST
// =====================================

export function sendJoiningRequest(
  input: JoiningRequestInput
): JoiningRequest {

  if (
    !input.teacherId.trim() ||
    !input.pupilCode.trim() ||
    !input.classId.trim()
  ) {
    throw new Error(
      "Missing joining request details."
    );
  }

  const requests = loadJoiningRequests();

  const pupilCode = normaliseCode(
    input.pupilCode
  );

  const subjectId =
    input.subjectId?.trim() || "";

  const subjectName =
    input.subjectName?.trim() ||
    "Not specified";

  const existing = requests.find(
    (request) =>
      request.teacherId === input.teacherId &&

      normaliseCode(request.pupilCode) ===
        pupilCode &&

      request.classId === input.classId &&

      request.academicYear ===
        input.academicYear &&

      (
        request.subjectId && subjectId
          ? request.subjectId === subjectId
          : normaliseSubject(request.subjectName) ===
            normaliseSubject(subjectName)
      )
  );

  const now = new Date().toISOString();

  if (existing?.status === "Joined") {
    throw new Error(
      "Pupil has already joined this class and subject."
    );
  }

  if (existing) {

    const updated: JoiningRequest = {
      ...existing,
      ...input,

      pupilCode,
      subjectId,
      subjectName,

      status: "Pending",

      requestsSent:
        existing.requestsSent + 1,

      lastSentAt: now,

      respondedAt: undefined,
      removedAt: undefined,

      read: false,
    };

    saveJoiningRequests(
      requests.map((request) =>
        request.id === existing.id
          ? updated
          : request
      )
    );

    return updated;
  }

  const newRequest: JoiningRequest = {
    ...input,

    id: crypto.randomUUID(),

    pupilCode,

    subjectId,
    subjectName,

    status: "Pending",

    requestsSent: 1,

    createdAt: now,
    lastSentAt: now,

    read: false,
  };

  saveJoiningRequests([
    newRequest,
    ...requests,
  ]);

  return newRequest;
}


// =====================================
// GET REQUESTS FOR A PUPIL
// =====================================

export function getPupilJoiningRequests(
  pupilCode: string
): JoiningRequest[] {

  return loadJoiningRequests()
    .filter(
      (request) =>
        normaliseCode(request.pupilCode) ===
        normaliseCode(pupilCode)
    )
    .sort(
      (a, b) =>
        Date.parse(b.lastSentAt) -
        Date.parse(a.lastSentAt)
    );
}


// =====================================
// GET REQUESTS FOR A TEACHER
// =====================================

export function getTeacherJoiningRequests(
  teacherId: string
): JoiningRequest[] {

  return loadJoiningRequests().filter(
    (request) =>
      request.teacherId === teacherId
  );
}


// =====================================
// GET REQUESTS BY SUBJECT
// =====================================

export function getSubjectJoiningRequests(
  teacherId: string,
  classId: string,
  subjectId: string,
  academicYear: number
): JoiningRequest[] {

  return loadJoiningRequests().filter(
    (request) =>
      request.teacherId === teacherId &&
      request.classId === classId &&
      request.subjectId === subjectId &&
      request.academicYear === academicYear
  );
}


// =====================================
// GET ACTIVE SUBJECT MEMBERSHIPS
// =====================================

export function getActivePupilMemberships(
  pupilCode: string
): JoiningRequest[] {

  return getPupilJoiningRequests(
    pupilCode
  ).filter(
    (request) =>
      request.status === "Joined"
  );
}


// =====================================
// ACCEPT OR DECLINE REQUEST
// =====================================

export function respondToJoiningRequest(
  requestId: string,
  pupilCode: string,
  response: "Joined" | "Declined"
): JoiningRequest {

  const requests = loadJoiningRequests();

  const existing = requests.find(
    (request) =>
      request.id === requestId &&

      normaliseCode(request.pupilCode) ===
        normaliseCode(pupilCode)
  );

  if (!existing) {
    throw new Error(
      "Joining request not found."
    );
  }

  if (existing.status !== "Pending") {
    throw new Error(
      "This request is no longer pending."
    );
  }

  const updated: JoiningRequest = {
    ...existing,

    status: response,

    respondedAt:
      new Date().toISOString(),

    removedAt: undefined,

    read: true,
  };

  saveJoiningRequests(
    requests.map((request) =>
      request.id === requestId
        ? updated
        : request
    )
  );

  return updated;
}


// =====================================
// MARK REQUEST AS READ
// =====================================

export function markJoiningRequestAsRead(
  requestId: string,
  pupilCode: string
): void {

  const requests = loadJoiningRequests();

  saveJoiningRequests(
    requests.map((request) =>
      request.id === requestId &&

      normaliseCode(request.pupilCode) ===
        normaliseCode(pupilCode)

        ? {
            ...request,
            read: true,
          }

        : request
    )
  );
}


// =====================================
// UNREAD REQUEST COUNT
// =====================================

export function getUnreadJoiningRequestCount(
  pupilCode: string
): number {

  return getPupilJoiningRequests(
    pupilCode
  ).filter(
    (request) =>
      !request.read &&
      request.status === "Pending"
  ).length;
}


// =====================================
// REMOVE PUPIL FROM ONE SUBJECT ONLY
// =====================================

export function removePupilFromSubject(
  teacherId: string,
  classId: string,
  subjectId: string,
  academicYear: number,
  pupilId: string
): void {

  if (
    !teacherId.trim() ||
    !classId.trim() ||
    !subjectId.trim() ||
    !pupilId.trim()
  ) {
    throw new Error(
      "Missing subject membership details."
    );
  }

  const requests = loadJoiningRequests();

  const matches = (
    request: JoiningRequest
  ): boolean =>
    request.teacherId === teacherId &&
    request.classId === classId &&
    request.subjectId === subjectId &&
    request.academicYear === academicYear &&
    request.pupilId === pupilId &&
    request.status !== "Removed";

  if (!requests.some(matches)) {
    throw new Error(
      "Subject membership not found."
    );
  }

  const now = new Date().toISOString();

  saveJoiningRequests(
    requests.map((request) =>
      matches(request)
        ? {
            ...request,

            status: "Removed",

            removedAt: now,

            read: true,
          }
        : request
    )
  );
}


// =====================================
// REMOVE JOINING REQUEST
// Preserve existing membership record
// =====================================

export function removeJoiningRequest(
  requestId: string,
  teacherId: string
): void {

  const requests = loadJoiningRequests();

  const existing = requests.find(
    (request) =>
      request.id === requestId &&
      request.teacherId === teacherId
  );

  if (!existing) {
    throw new Error(
      "Joining request not found."
    );
  }

  if (existing.status === "Removed") {
    return;
  }

  const now = new Date().toISOString();

  saveJoiningRequests(
    requests.map((request) =>
      request.id === requestId &&
      request.teacherId === teacherId

        ? {
            ...request,

            status: "Removed",

            removedAt: now,

            read: true,
          }

        : request
    )
  );
}


// =====================================
// LISTEN FOR AUTOMATIC UPDATES
// =====================================

export function subscribeToJoiningRequests(
  callback: () => void
): () => void {

  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (
    event: StorageEvent
  ) => {

    if (
      event.key === STORAGE_KEY ||
      event.key === null
    ) {
      callback();
    }
  };

  const handleChange = () => {
    callback();
  };

  window.addEventListener(
    "storage",
    handleStorage
  );

  window.addEventListener(
    CHANGE_EVENT,
    handleChange
  );

  return () => {

    window.removeEventListener(
      "storage",
      handleStorage
    );

    window.removeEventListener(
      CHANGE_EVENT,
      handleChange
    );
  };
}
