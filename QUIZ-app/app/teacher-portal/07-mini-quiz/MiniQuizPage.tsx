
"use client";

import type { ReactNode } from "react";

import QuizTestPage from "../06-quiz-test/QuizTestPage";

import type {
  QuizTestAssignment,
  QuizTestResource,
} from "../06-quiz-test/QuizTestPage";

import type {
  ClassPupil,
} from "../03-pupils/PupilList";

export type MiniQuizResource = {
  id: string;
  code: string;
  title: string;
  gameType: string;
  totalMarks: number;
  durationMinutes: number;
};

export type MiniQuizAssignment =
  Omit<QuizTestAssignment, "quizTestId"> & {
    miniQuizId: string;
    gameType: string;
  };

type Props = {
  year: number;
  className: string;
  subjectName: string;
  pupils: ClassPupil[];
  assignments: MiniQuizAssignment[];
  defaultPassingPercentage?: number;

  onSearchMiniQuiz: (
    code: string
  ) => Promise<MiniQuizResource | null>;

  renderMiniQuizPreview: (
    quiz: MiniQuizResource
  ) => ReactNode;

  onAssign: (
    assignment: MiniQuizAssignment
  ) => Promise<void> | void;

  onViewAssignment: (
    assignment: MiniQuizAssignment
  ) => void;

  onBack: () => void;
};

import { useRef } from "react";

export default function MiniQuizPage({
  year,
  className,
  subjectName,
  pupils,
  assignments,
  defaultPassingPercentage = 50,
  onSearchMiniQuiz,
  renderMiniQuizPreview,
  onAssign,
  onViewAssignment,
  onBack,
}: Props) {
  const resourceCache = useRef(
    new Map<string, MiniQuizResource>()
  );

  async function searchMiniQuiz(
    code: string
  ): Promise<QuizTestResource | null> {
    const result = await onSearchMiniQuiz(
      code.trim().toUpperCase()
    );

    if (!result) {
      return null;
    }

    resourceCache.current.set(
      result.id,
      result
    );

    return {
      id: result.id,
      code: result.code,
      title: result.title,
      totalMarks: result.totalMarks,
      durationMinutes: result.durationMinutes,
    };
  }

  function renderPreview(
    quiz: QuizTestResource
  ): ReactNode {
    const original =
      resourceCache.current.get(quiz.id);

    if (!original) {
      return (
        <p>Mini Quiz preview unavailable.</p>
      );
    }

    return renderMiniQuizPreview(original);
  }

  async function assignMiniQuiz(
    assignment: QuizTestAssignment
  ) {
    const {
      quizTestId,
      ...details
    } = assignment;

    const original =
      resourceCache.current.get(quizTestId);

    if (!original) {
      throw new Error(
        "Mini Quiz resource unavailable."
      );
    }

    const miniQuizAssignment:
      MiniQuizAssignment = {
        ...details,
        miniQuizId: original.id,
        gameType: original.gameType,
      };

    await onAssign(miniQuizAssignment);
  }

  const displayAssignments:
    QuizTestAssignment[] =
    assignments.map((assignment) => {
      const {
        miniQuizId,
        gameType,
        ...details
      } = assignment;

      return {
        ...details,
        quizTestId: miniQuizId,
      };
    });

  function viewAssignment(
    assignment: QuizTestAssignment
  ) {
    const original = assignments.find(
      (item) => item.id === assignment.id
    );

    if (original) {
      onViewAssignment(original);
    }
  }

  return (
    <QuizTestPage
      activityType="Mini Quiz"
      year={year}
      className={className}
      subjectName={subjectName}
      pupils={pupils}
      assignments={displayAssignments}
      defaultPassingPercentage={
        defaultPassingPercentage
      }
      onSearchQuizTest={searchMiniQuiz}
      renderQuizTestPreview={renderPreview}
      onAssign={assignMiniQuiz}
      onViewAssignment={viewAssignment}
      onBack={onBack}
    />
  );
}
