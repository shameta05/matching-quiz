
import type {
  TeacherPortalData,
  TeacherId,
} from "./TeacherPortalTypes";

const STORAGE_PREFIX =
  "eduvels.teacher-portal.v1";

const STORAGE_VERSION = 1;


// =====================================
// STORAGE KEY
// =====================================

export function getTeacherStorageKey(
  teacherId: TeacherId
): string {
  if (!teacherId.trim()) {
    throw new Error(
      "Teacher ID is required."
    );
  }

  return `${STORAGE_PREFIX}.${encodeURIComponent(
    teacherId
  )}`;
}


// =====================================
// EMPTY PORTAL DATA
// =====================================

export function createEmptyPortalData(
  teacherId: TeacherId
): TeacherPortalData {

  return {
    version: STORAGE_VERSION,

    teacherId,

    years: [],

    classes: {},

    sharedClasses: {},
    classMemberships: {},
    legacyClassIds: {},

    pupils: {},

    subjects: {},

    settings: {
      schoolProfile: {
        schoolName: "",
        schoolCode: "",
        schoolAddress: "",
        schoolLogo: "",
      },

      teacherProfile: {
        teacherName: "",
        designation: "",
        contactNumber: "",
      },

      classSettings: {},

      marksSettings: {},
    },

    assignments: {
      worksheets: [],
      quizTests: [],
      miniQuizzes: [],
      followups: [],
    },

    pupilRecords: {
      worksheets: [],
      quizTests: [],
      miniQuizzes: [],
    },

    assignmentOwnership: {},

    answeredActivities: [],

    notifications: [],

    parentContacts: {},

    teacherRemarks: {},

    updatedAt:
      new Date().toISOString(),
  };
}


// =====================================
// BASIC STORAGE VALIDATION
// =====================================

function isObject(
  value: unknown
): value is Record<string, unknown> {

  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Keep legacy keys intact; shared IDs must be issued by the backend.
function withSharedClassDefaults(data: TeacherPortalData): TeacherPortalData {
  return {
    ...data,
    sharedClasses: data.sharedClasses ?? {},
    classMemberships: data.classMemberships ?? {},
    legacyClassIds: data.legacyClassIds ?? {},
    settings: {
      ...data.settings,
      schoolProfile: {
        ...data.settings.schoolProfile,
        schoolCode: data.settings.schoolProfile.schoolCode.toUpperCase().replace(/\s/g, ""),
      },
    },
  };
}

function validSharedFields(value: Record<string, unknown>, teacherId: TeacherId): boolean {
  const classes = value.sharedClasses;
  const memberships = value.classMemberships;
  const legacy = value.legacyClassIds;
  if (classes !== undefined && (!isObject(classes) || !Object.entries(classes).every(([id, r]) =>
    isObject(r) && r.classId === id && typeof r.schoolCode === "string" &&
    /^[A-Z0-9]+$/.test(r.schoolCode) && typeof r.academicYear === "number" &&
    Number.isInteger(r.academicYear) && r.academicYear >= 2000 && r.academicYear <= 2100 &&
    typeof r.className === "string" && typeof r.normalizedClassName === "string" &&
    (r.status === "Active" || r.status === "Archived") && typeof r.createdByTeacherId === "string" &&
    typeof r.createdAt === "string" && typeof r.updatedAt === "string"))) return false;
  if (memberships !== undefined && (!isObject(memberships) || !Object.entries(memberships).every(([id, r]) =>
    isObject(r) && r.membershipId === id && r.teacherId === teacherId && typeof r.classId === "string" &&
    (r.status === "Active" || r.status === "Removed") && typeof r.joinedAt === "string" &&
    (r.removedAt === null || typeof r.removedAt === "string")))) return false;
  if (legacy !== undefined && (!isObject(legacy) || !Object.values(legacy).every(id => typeof id === "string" && id.length > 0))) return false;
  return true;
}

export function isValidPortalData(
  value: unknown,
  teacherId: TeacherId
): value is TeacherPortalData {

  if (!isObject(value)) {
    return false;
  }

  if (
    value.version !== STORAGE_VERSION ||
    value.teacherId !== teacherId
  ) {
    return false;
  }

  if (
    !Array.isArray(value.years) ||
    !value.years.every(
      (year) =>
        typeof year === "number" &&
        Number.isInteger(year) &&
        year >= 2000 &&
        year <= 2100
    )
  ) {
    return false;
  }

  if (
    !isObject(value.classes) ||
    !isObject(value.pupils) ||
    !isObject(value.subjects) ||
    !isObject(value.settings) ||
    !isObject(value.assignments) ||
    !isObject(value.pupilRecords)
  ) {
    return false;
  }

  const settings = value.settings;

  if (
    !isObject(settings.schoolProfile) ||
    !isObject(settings.teacherProfile) ||
    !isObject(settings.classSettings) ||
    !isObject(settings.marksSettings)
  ) {
    return false;
  }

  const school = settings.schoolProfile;
  const teacher = settings.teacherProfile;

  if (
    ![
      school.schoolName,
      school.schoolCode,
      school.schoolAddress,
      school.schoolLogo,
      teacher.teacherName,
      teacher.designation,
      teacher.contactNumber,
    ].every(
      (field) => typeof field === "string"
    )
  ) {
    return false;
  }

  const assignments = value.assignments;

  if (
    !Array.isArray(assignments.worksheets) ||
    !Array.isArray(assignments.quizTests) ||
    !Array.isArray(assignments.miniQuizzes) ||
    !Array.isArray(assignments.followups)
  ) {
    return false;
  }

  const records = value.pupilRecords;

  if (
    !Array.isArray(records.worksheets) ||
    !Array.isArray(records.quizTests) ||
    !Array.isArray(records.miniQuizzes)
  ) {
    return false;
  }

  if (
    !Array.isArray(value.answeredActivities) ||
    !Array.isArray(value.notifications) ||
    !isObject(value.assignmentOwnership) ||
    !isObject(value.parentContacts) ||
    !isObject(value.teacherRemarks) ||
    typeof value.updatedAt !== "string" ||
    !Number.isFinite(
      Date.parse(value.updatedAt)
    )
  ) {
    return false;
  }

  return validSharedFields(value, teacherId);
}


// =====================================
// LOAD DATA
// =====================================

export function loadTeacherPortalData(
  teacherId: TeacherId
): TeacherPortalData {

  if (typeof window === "undefined") {
    return createEmptyPortalData(
      teacherId
    );
  }

  const key =
    getTeacherStorageKey(teacherId);

  const stored =
    window.localStorage.getItem(key);

  if (stored === null) {
    return createEmptyPortalData(
      teacherId
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error(
      "Saved Teacher Portal data cannot be read."
    );
  }

  if (
    !isValidPortalData(
      parsed,
      teacherId
    )
  ) {
    throw new Error(
      "Saved Teacher Portal data is invalid or incompatible."
    );
  }

  return withSharedClassDefaults(parsed);
}


// =====================================
// SAVE DATA
// =====================================

export function saveTeacherPortalData(
  teacherId: TeacherId,
  data: TeacherPortalData
): TeacherPortalData {

  if (typeof window === "undefined") {
    throw new Error(
      "Browser storage is unavailable."
    );
  }

  if (data.teacherId !== teacherId) {
    throw new Error(
      "Teacher data does not match."
    );
  }

  const updatedData: TeacherPortalData = {
    ...withSharedClassDefaults(data),

    version: STORAGE_VERSION,

    updatedAt:
      new Date().toISOString(),
  };

  if (
    !isValidPortalData(
      updatedData,
      teacherId
    )
  ) {
    throw new Error(
      "Invalid Teacher Portal data."
    );
  }

  try {
    window.localStorage.setItem(
      getTeacherStorageKey(teacherId),
      JSON.stringify(updatedData)
    );
  } catch {
    throw new Error(
      "Unable to save. Browser storage may be full or unavailable."
    );
  }

  return updatedData;
}


// =====================================
// UPDATE DATA
// =====================================

export function updateTeacherPortalData(
  teacherId: TeacherId,

  updater: (
    current: TeacherPortalData
  ) => TeacherPortalData

): TeacherPortalData {

  const current =
    loadTeacherPortalData(teacherId);

  const updated = updater(current);

  return saveTeacherPortalData(
    teacherId,
    updated
  );
}


// =====================================
// CHECK SAVED DATA
// =====================================

export function hasTeacherPortalData(
  teacherId: TeacherId
): boolean {

  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.localStorage.getItem(
      getTeacherStorageKey(teacherId)
    ) !== null
  );
}


// =====================================
// DEVELOPMENT BACKUP
// =====================================

export function exportTeacherPortalData(
  teacherId: TeacherId
): string {

  const data =
    loadTeacherPortalData(teacherId);

  return JSON.stringify(
    data,
    null,
    2
  );
}


// =====================================
// DEVELOPMENT RESTORE
// =====================================

export function importTeacherPortalData(
  teacherId: TeacherId,

  backup: string,

  replaceExisting = false

): TeacherPortalData {

  if (
    hasTeacherPortalData(teacherId) &&
    !replaceExisting
  ) {
    throw new Error(
      "Saved data already exists. Replacement requires confirmation."
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(backup);
  } catch {
    throw new Error(
      "Invalid backup file."
    );
  }

  if (
    !isValidPortalData(
      parsed,
      teacherId
    )
  ) {
    throw new Error(
      "Backup does not match this teacher or storage version."
    );
  }

  return saveTeacherPortalData(
    teacherId,
    parsed
  );
}
