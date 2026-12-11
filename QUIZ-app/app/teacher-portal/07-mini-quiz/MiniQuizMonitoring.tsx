
"use client";

import QuizTestMonitoring from
  "../06-quiz-test/QuizTestMonitoring";

import type {
  QuizTestStatus,
  QuizTestPupilRecord,
} from "../06-quiz-test/QuizTestMonitoring";

import type {
  QuizTestAssignment,
} from "../06-quiz-test/QuizTestPage";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

import type {
  MiniQuizAssignment,
} from "./MiniQuizPage";

export type MiniQuizStatus = QuizTestStatus;

export type MiniQuizPupilRecord =
  QuizTestPupilRecord;

type Props = {
  assignment: MiniQuizAssignment;
  pupils: ClassPupil[];
  records: MiniQuizPupilRecord[];

  onNotify: (
    assignmentId: string,
    pupilIds: string[]
  ) => Promise<void> | void;

  onView: (
    record: MiniQuizPupilRecord
  ) => void;

  onBack: () => void;
};

export default function MiniQuizMonitoring({
  assignment,
  pupils,
  records,
  onNotify,
  onView,
  onBack,
}: Props) {

  const {
    miniQuizId,
    gameType,
    ...details
  } = assignment;

  const displayAssignment:
    QuizTestAssignment = {
      ...details,
      quizTestId: miniQuizId,
    };

  const assignmentRecords =
    records.filter(
      (record) =>
        record.assignmentId === assignment.id &&
        assignment.pupilIds.includes(
          record.pupilId
        )
    );

  async function notifyPupils(
    assignmentId: string,
    pupilIds: string[]
  ) {
    if (assignmentId !== assignment.id) {
      throw new Error(
        "Invalid Mini Quiz assignment."
      );
    }

    const eligibleIds = [
      ...new Set(pupilIds),
    ].filter((pupilId) => {
      if (
        !assignment.pupilIds.includes(
          pupilId
        )
      ) {
        return false;
      }

      const record =
        assignmentRecords.find(
          (item) =>
            item.pupilId === pupilId
        );

      return record?.status !== "Finished";
    });

    if (!eligibleIds.length) {
      throw new Error(
        "No eligible pupils selected."
      );
    }

    await onNotify(
      assignment.id,
      eligibleIds
    );
  }

  function viewSubmission(
    record: QuizTestPupilRecord
  ) {
    if (
      record.assignmentId !== assignment.id ||
      !assignment.pupilIds.includes(
        record.pupilId
      ) ||
      record.status !== "Finished" ||
      !record.submissionId
    ) {
      return;
    }

    onView(record);
  }

  return (
    <QuizTestMonitoring
      key={assignment.id}
      assignment={displayAssignment}
      pupils={pupils}
      records={assignmentRecords}
      onNotify={notifyPupils}
      onView={viewSubmission}
      onBack={onBack}
    />
  );
}
