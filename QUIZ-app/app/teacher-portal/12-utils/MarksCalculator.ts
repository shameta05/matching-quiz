
import type {
  MarksSettingsData,
  ResultActivity,
  PupilResultRecord,
  ResultOutcome,
} from "./TeacherPortalTypes";

import {
  getGradeResult,
  resolveMarksSettings,
} from "../02-settings/MarksSettings";

import {
  getResultOutcome,
} from "../08-results/ResultsPage";


// =====================================
// TYPES
// =====================================

export type MarksResult = {
  marks: number | null;

  totalMarks: number;

  passingMarks: number;

  percentage: number | null;

  outcome: ResultOutcome;

  grade: string;

  level: string;

  achievement: string;
};

export type PerformanceSummary = {
  assigned: number;

  done: number;

  incomplete: number;

  pass: number;

  fail: number;

  awaitingMarks: number;

  marked: number;

  earnedMarks: number;

  possibleMarks: number;

  percentage: number | null;

  average: number | null;

  grade: string;

  level: string;

  achievement: string;
};


// =====================================
// VALIDATION
// =====================================

export function isValidTotalMarks(
  totalMarks: number
): boolean {
  return (
    Number.isFinite(totalMarks) &&
    totalMarks > 0
  );
}

export function isValidMarks(
  marks: number | null,
  totalMarks: number
): marks is number {
  return (
    typeof marks === "number" &&
    Number.isFinite(marks) &&
    isValidTotalMarks(totalMarks) &&
    marks >= 0 &&
    marks <= totalMarks
  );
}

export function isValidPassingMarks(
  passingMarks: number,
  totalMarks: number
): boolean {
  return isValidMarks(
    passingMarks,
    totalMarks
  );
}


// =====================================
// PERCENTAGE
// =====================================

export function roundMarks(
  value: number
): number {
  return Math.round(
    (value + Number.EPSILON) * 100
  ) / 100;
}

export function calculatePercentage(
  marks: number | null,
  totalMarks: number
): number | null {

  if (
    !isValidMarks(
      marks,
      totalMarks
    )
  ) {
    return null;
  }

  return (
    marks / totalMarks
  ) * 100;
}

export function formatPercentage(
  percentage: number | null
): string {

  if (
    percentage === null ||
    !Number.isFinite(percentage)
  ) {
    return "—";
  }

  return `${roundMarks(percentage)}%`;
}


// =====================================
// PASSING MARKS
// =====================================

export function calculatePassingMarks(
  totalMarks: number,
  passingPercentage: number
): number | null {

  if (
    !isValidTotalMarks(totalMarks) ||
    !Number.isFinite(passingPercentage) ||
    passingPercentage < 0 ||
    passingPercentage > 100
  ) {
    return null;
  }

  return roundMarks(
    totalMarks *
    passingPercentage / 100
  );
}


// =====================================
// TEACHER MARKS SETTINGS
// =====================================

export function getTeacherMarksSettings(
  settings: Record<
    string,
    MarksSettingsData
  >,

  year: number,

  className: string
): MarksSettingsData {

  return resolveMarksSettings(
    settings,
    year,
    className
  );
}


// =====================================
// GRADE, LEVEL AND ACHIEVEMENT
// =====================================

export function calculateGrade(
  percentage: number | null,

  settings: MarksSettingsData
): {
  grade: string;
  level: string;
  achievement: string;
} {

  if (
    percentage === null ||
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    return {
      grade: "",
      level: "",
      achievement: "",
    };
  }

  const result = getGradeResult(
    percentage,
    settings
  );

  return {
    grade: result?.grade ?? "",
    level: result?.level ?? "",
    achievement:
      result?.achievement ?? "",
  };
}


// =====================================
// INDIVIDUAL ACTIVITY RESULT
// =====================================

export function calculateActivityResult(
  activity: ResultActivity,

  record: PupilResultRecord | null,

  settings: MarksSettingsData
): MarksResult {

  const validRecord =
    record &&
    record.assignmentId === activity.id &&
    activity.pupilIds.includes(
      record.pupilId
    )
      ? record
      : null;

  const outcome = validRecord
    ? getResultOutcome(
        activity,
        validRecord
      )
    : "Incomplete";

  const finalized =
    outcome === "Pass" ||
    outcome === "Fail";

  const marks =
    finalized && validRecord
      ? validRecord.marks
      : null;

  const percentage =
    calculatePercentage(
      marks,
      activity.totalMarks
    );

  const gradeResult =
    calculateGrade(
      percentage,
      settings
    );

  return {
    marks,

    totalMarks:
      activity.totalMarks,

    passingMarks:
      activity.passingMarks,

    percentage,

    outcome,

    ...gradeResult,
  };
}


// =====================================
// PERFORMANCE SUMMARY
// =====================================

export function calculatePerformance(
  activities: ResultActivity[],

  records: PupilResultRecord[],

  settings: MarksSettingsData,

  pupilId?: string
): PerformanceSummary {

  let assigned = 0;
  let done = 0;
  let incomplete = 0;

  let pass = 0;
  let fail = 0;
  let awaitingMarks = 0;
  let marked = 0;

  let earnedMarks = 0;
  let possibleMarks = 0;

  let percentageSum = 0;

  const recordMap = new Map<
    string,
    PupilResultRecord
  >();

  for (const record of records) {
    const key = JSON.stringify([
      record.assignmentId,
      record.pupilId,
    ]);

    recordMap.set(
      key,
      record
    );
  }

  const uniqueActivities =
    Array.from(
      new Map(
        activities.map(
          (activity) => [
            activity.id,
            activity,
          ]
        )
      ).values()
    );

  for (
    const activity
    of uniqueActivities
  ) {

    const pupilIds =
      Array.from(
        new Set(
          activity.pupilIds
        )
      ).filter(
        (id) =>
          !pupilId ||
          id === pupilId
      );

    for (
      const currentPupilId
      of pupilIds
    ) {

      assigned += 1;

      const key = JSON.stringify([
        activity.id,
        currentPupilId,
      ]);

      const record =
        recordMap.get(key) ??
        null;

      if (!record?.completed) {
        incomplete += 1;
        continue;
      }

      done += 1;

      const result =
        calculateActivityResult(
          activity,
          record,
          settings
        );

      if (
        result.outcome === "Pass"
      ) {
        pass += 1;
      } else if (
        result.outcome === "Fail"
      ) {
        fail += 1;
      } else {
        awaitingMarks += 1;
        continue;
      }

      if (
        result.marks === null ||
        result.percentage === null
      ) {
        continue;
      }

      marked += 1;

      earnedMarks += result.marks;

      possibleMarks +=
        activity.totalMarks;

      percentageSum +=
        result.percentage;
    }
  }

  const percentage =
    possibleMarks > 0
      ? (
          earnedMarks /
          possibleMarks
        ) * 100
      : null;

  const average =
    marked > 0
      ? percentageSum / marked
      : null;

  const gradeResult =
    calculateGrade(
      percentage,
      settings
    );

  return {
    assigned,
    done,
    incomplete,

    pass,
    fail,
    awaitingMarks,
    marked,

    earnedMarks:
      roundMarks(earnedMarks),

    possibleMarks:
      roundMarks(possibleMarks),

    percentage,

    average,

    ...gradeResult,
  };
}


// =====================================
// COMPLETION RATE
// =====================================

export function calculateCompletionRate(
  done: number,

  assigned: number
): number | null {

  if (
    !Number.isInteger(done) ||
    !Number.isInteger(assigned) ||
    assigned <= 0 ||
    done < 0 ||
    done > assigned
  ) {
    return null;
  }

  return (
    done / assigned
  ) * 100;
}


// =====================================
// PASS RATE
// =====================================

export function calculatePassRate(
  pass: number,

  fail: number
): number | null {

  if (
    !Number.isInteger(pass) ||
    !Number.isInteger(fail) ||
    pass < 0 ||
    fail < 0
  ) {
    return null;
  }

  const marked =
    pass + fail;

  if (marked === 0) {
    return null;
  }

  return (
    pass / marked
  ) * 100;
}


// =====================================
// RESULT COLOURS
// =====================================

export function getResultColor(
  outcome: ResultOutcome
): string {

  switch (outcome) {

    case "Pass":
      return "#15803d";

    case "Fail":
      return "#b91c1c";

    case "Incomplete":
      return "#b45309";

    case "Awaiting Marks":
      return "#64748b";

    default:
      return "#64748b";
  }
}
