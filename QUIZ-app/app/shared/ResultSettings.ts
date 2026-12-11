export type ResultSettings = {
  enablePassFail: boolean;
  passingPercentage: number;
};

export type ResultStatus =
  | "PASS"
  | "FAIL"
  | "Pending"
  | null;

export function calculateResultStatus(
  marks: number | null,
  totalMarks: number,
  settings: ResultSettings,
  released: boolean
): ResultStatus {
  if (!released || marks === null) {
    return "Pending";
  }

  if (!settings.enablePassFail) {
    return null;
  }

  if (
    !Number.isFinite(marks) ||
    !Number.isFinite(totalMarks) ||
    totalMarks <= 0 ||
    !Number.isFinite(settings.passingPercentage) ||
    settings.passingPercentage < 0 ||
    settings.passingPercentage > 100
  ) {
    return null;
  }

  const percentage = (marks / totalMarks) * 100;

  return percentage >= settings.passingPercentage
    ? "PASS"
    : "FAIL";
}
