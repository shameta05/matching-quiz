
"use client";

import AllWork, {
  type PupilWorkProps,
  type PupilWorkItem,
} from "./AllWork";

type Props = PupilWorkProps;

export default function CompletedWork(
  props: Props
) {
  function viewCompletedActivity(
    item: PupilWorkItem
  ) {
    if (!item.completed) {
      return;
    }

    if (
      item.pupil.id !== props.pupil.id
    ) {
      return;
    }

    if (
      item.activity.year !== props.year ||
      item.activity.className !==
        props.className
    ) {
      return;
    }

    if (
      !item.activity.pupilIds.includes(
        props.pupil.id
      )
    ) {
      return;
    }

    props.onView(item);
  }

  return (
    <AllWork
      {...props}
      key={JSON.stringify([
        props.year,
        props.className,
        props.pupil.id,
      ])}
      scope="completed"
      onView={viewCompletedActivity}
    />
  );
}
