
"use client";

import { useId, useRef, useEffect } from "react";

import type {
  ResultActivityType,
} from "../08-results/ResultsPage";

export const REPORT_ACTIVITY_TYPES:
  ResultActivityType[] = [
    "Worksheet",
    "Quiz Test",
    "Mini Quiz",
  ];

type Props = {
  value: ResultActivityType[];

  onChange: (
    value: ResultActivityType[]
  ) => void;

  disabled?: boolean;
};

export default function ReportActivitySelector({
  value,
  onChange,
  disabled = false,
}: Props) {
  const id = useId();

  const allRef =
    useRef<HTMLInputElement>(null);

  const selected =
    REPORT_ACTIVITY_TYPES.filter(
      (type) => value.includes(type)
    );

  const allSelected =
    selected.length ===
    REPORT_ACTIVITY_TYPES.length;

  const partiallySelected =
    selected.length > 0 &&
    !allSelected;

  useEffect(() => {
    if (allRef.current) {
      allRef.current.indeterminate =
        partiallySelected;
    }
  }, [partiallySelected]);

  function toggleAll() {
    onChange(
      allSelected
        ? []
        : [...REPORT_ACTIVITY_TYPES]
    );
  }

  function toggleType(
    type: ResultActivityType
  ) {
    const next = selected.includes(type)
      ? selected.filter(
          (item) => item !== type
        )
      : [...selected, type];

    onChange(
      REPORT_ACTIVITY_TYPES.filter(
        (item) => next.includes(item)
      )
    );
  }

  return (
    <fieldset
      className="activity-selector"
      disabled={disabled}
    >
      <legend>Activity Type</legend>

      <div className="checkbox-row">
        <label
          className="checkbox-label all-label"
          htmlFor={`${id}-all`}
        >
          <input
            ref={allRef}
            id={`${id}-all`}
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
          />

          <span>All</span>
        </label>

        {REPORT_ACTIVITY_TYPES.map(
          (type, index) => (
            <label
              key={type}
              className="checkbox-label"
              htmlFor={`${id}-${index}`}
            >
              <input
                id={`${id}-${index}`}
                type="checkbox"
                checked={
                  selected.includes(type)
                }
                onChange={() =>
                  toggleType(type)
                }
              />

              <span>{type}</span>
            </label>
          )
        )}
      </div>

      <style jsx>{`
        .activity-selector {
          border: none;
          padding: 0;
          margin: 0;
          min-width: 0;
          color: #111827;
        }

        legend {
          padding: 0;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 600;
        }

        .checkbox-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 18px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          user-select: none;
        }

        .all-label {
          font-weight: 700;
          color: #4c1d95;
        }

        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          margin: 0;
          accent-color: #4c1d95;
          cursor: pointer;
        }

        input:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 3px;
        }

        fieldset:disabled {
          opacity: 0.6;
        }

        fieldset:disabled label,
        input:disabled {
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .checkbox-row {
            gap: 14px;
          }

          .checkbox-label {
            font-size: 13px;
          }
        }
      `}</style>
    </fieldset>
  );
}
