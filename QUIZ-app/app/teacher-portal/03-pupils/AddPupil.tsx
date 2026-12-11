"use client";

import { useRef, useState } from "react";
import type { ClassPupil } from "./PupilList";

export type PupilSearchResult = {
  id: string;
  name: string;
  pupilCode: string;
};

type Props = {
  year: number;
  className: string;
  pupils: ClassPupil[];
  onSearchPupil: (
    pupilCode: string
  ) => Promise<PupilSearchResult | null>;
  onAddPupil: (
    pupil: ClassPupil
  ) => Promise<void> | void;
  onBack: () => void;
  onSendRequest: (pupilId: string) => void;
};

export default function AddPupil({
  year,
  className,
  pupils,
  onSearchPupil,
  onAddPupil,
  onBack,
  onSendRequest,
}: Props) {
  const [code, setCode] = useState("");

  const [result, setResult] =
    useState<PupilSearchResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const searchVersion = useRef(0);
  const addingLock = useRef(false);

  const existingPupil = result ? pupils.find(
    (pupil) => pupil.id === result.id ||
      pupil.pupilCode.toUpperCase() === result.pupilCode.toUpperCase()
  ) : undefined;
  const alreadyAdded = Boolean(existingPupil);
  const requestLabel = existingPupil?.joiningStatus === "Not Invited"
    ? "Send Joining Request" : "Manage Requests";

  function updateCode(value: string) {
    searchVersion.current += 1;

    setCode(value);
    setResult(null);
    setError("");
    setAdded(false);
    setLoading(false);
  }

  async function searchPupil() {
    const pupilCode = code.trim().toUpperCase();

    if (!pupilCode) {
      setError("Enter pupil code.");
      return;
    }

    const version = ++searchVersion.current;

    setLoading(true);
    setResult(null);
    setError("");
    setAdded(false);

    try {
      const pupil = await onSearchPupil(pupilCode);

      if (version !== searchVersion.current) return;

      if (!pupil) {
        setError("Pupil code not found.");
        return;
      }

      setResult(pupil);
    } catch {
      if (version === searchVersion.current) {
        setError(
          "Unable to search. Please try again."
        );
      }
    } finally {
      if (version === searchVersion.current) {
        setLoading(false);
      }
    }
  }

  async function addPupil() {
    if (
      !result ||
      alreadyAdded ||
      added ||
      addingLock.current
    ) {
      return;
    }

    addingLock.current = true;
    setAdding(true);
    setError("");

    try {
      await onAddPupil({
        id: result.id,
        name: result.name,
        pupilCode: result.pupilCode,
        joiningStatus: "Not Invited",
        requestCount: 0,
      });

      setAdded(true);
    } catch {
      setError(
        "Unable to add pupil. Please try again."
      );
    } finally {
      addingLock.current = false;
      setAdding(false);
    }
  }

  function clearSearch() {
    searchVersion.current += 1;

    setCode("");
    setResult(null);
    setError("");
    setAdded(false);
    setLoading(false);
  }

  return (
    <section className="add-pupil">
      <div className="top-row">
        <button
          type="button"
          className="outline-button"
          onClick={onBack}
          disabled={adding}
        >
          ← Back
        </button>
      </div>

      <h1>ADD PUPIL</h1>

      <div className="search-panel">
        <div className="panel-heading">
          PUPIL CODE
        </div>

        <div className="panel-content">
          <form
            className="search-row"
            onSubmit={(event) => {
              event.preventDefault();
              searchPupil();
            }}
          >
            <input
              type="text"
              value={code}
              placeholder="Enter pupil code"
              aria-label="Pupil code"
              autoComplete="off"
              spellCheck={false}
              disabled={adding}
              onChange={(event) =>
                updateCode(event.target.value)
              }
            />

            <button
              type="submit"
              className="search-button"
              disabled={
                loading || adding || !code.trim()
              }
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 5 5" />
              </svg>

              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {result && (
            <div className="pupil-preview">
              <div className="pupil-information">
                <div className="avatar">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                  </svg>
                </div>

                <div className="pupil-details">
                  <span className="small-label">
                    Pupil Name
                  </span>

                  <h2 dir="auto">{result.name}</h2>

                  <span className="pupil-code">
                    {result.pupilCode}
                  </span>
                </div>
              </div>

              <div className="class-information">
                <div className="information-row">
                  <span>Academic Year</span>
                  <strong>{year}</strong>
                </div>

                <div className="information-row">
                  <span>Class</span>
                  <strong dir="auto">
                    {className}
                  </strong>
                </div>
              </div>

              {added ? (
                <div className="success-panel">
                  <strong role="status">
                    ✓ Pupil added to class
                  </strong>

                  <span>
                    Joining Status: {existingPupil?.joiningStatus ?? "Not Invited"}
                  </span>

                  <div className="success-actions">
                    {existingPupil && <button type="button" className="request-button" onClick={() => onSendRequest(existingPupil.id)}>{requestLabel}</button>}
                    <button
                      type="button"
                      className="outline-button"
                      onClick={clearSearch}
                    >
                      + Add Another Pupil
                    </button>

                    <button
                      type="button"
                      className="search-button"
                      onClick={onBack}
                    >
                      View Pupil List
                    </button>
                  </div>
                </div>
              ) : alreadyAdded ? (
                <>
                  <div className="duplicate-message">
                    This pupil is already in this class.
                  </div>
                  <div className="success-actions">
                    <button type="button" className="outline-button" onClick={onBack}>View Pupil List</button>
                    {existingPupil && <button type="button" className="request-button" onClick={() => onSendRequest(existingPupil.id)}>{requestLabel}</button>}
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="add-button"
                  disabled={adding}
                  onClick={addPupil}
                >
                  {adding
                    ? "Adding..."
                    : "+ Add to Class"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .add-pupil {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .outline-button {
          padding: 9px 16px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-weight: 600;
          cursor: pointer;
        }

        .search-panel {
          border: 2px solid #4c1d95;
          border-radius: 12px;
          overflow: hidden;
        }

        .panel-heading {
          padding: 15px 20px;
          background: #4c1d95;
          color: #ffffff;
          font-size: 17px;
          font-weight: 700;
          text-align: center;
        }

        .panel-content {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .search-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .search-row input {
          flex: 1;
          min-width: 0;
          padding: 12px 14px;
          border: 1px solid #94a3b8;
          border-radius: 7px;
          background: #ffffff;
          color: #111827;
          font-size: 15px;
          text-align: center;
          font-family: inherit;
        }

        .search-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border: 1px solid #a78bfa;
          border-radius: 7px;
          background: #4c1d95;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .pupil-preview {
          border: 2px solid #173b79;
          border-radius: 10px;
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .pupil-information {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .avatar {
          width: 72px;
          height: 72px;
          flex-shrink: 0;
          border: 1px solid #a78bfa;
          border-radius: 50%;
          background: #ede9fe;
          color: #4c1d95;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pupil-details {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .small-label {
          color: #6b7280;
          font-size: 13px;
        }

        h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .pupil-code {
          color: #4c1d95;
          font-size: 14px;
          font-weight: 600;
        }

        .class-information {
          border: 1px solid #94a3b8;
          border-radius: 7px;
          overflow: hidden;
        }

        .information-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: stretch;
          font-size: 14px;
        }

        .information-row + .information-row {
          border-top: 1px solid #94a3b8;
        }

        .information-row span {
          padding: 12px;
          background: #f3f4f6;
          border-right: 1px solid #94a3b8;
        }

        .information-row strong {
          padding: 12px;
          text-align: center;
          overflow-wrap: anywhere;
        }

        .add-button {
          width: 100%;
          padding: 13px;
          border: 1px solid #34d399;
          border-radius: 8px;
          background: #065f46;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .success-panel {
          padding: 16px;
          border: 1px solid #34d399;
          border-radius: 8px;
          background: #ecfdf5;
          color: #065f46;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
        }

        .success-panel span {
          font-size: 13px;
        }

        .success-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .request-button {
          padding: 12px 20px;
          border: 1px solid #34d399;
          border-radius: 7px;
          background: #065f46;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .duplicate-message {
          padding: 12px;
          border: 1px solid #f59e0b;
          border-radius: 7px;
          background: #fffbeb;
          color: #92400e;
          font-size: 14px;
          text-align: center;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 14px;
          text-align: center;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 2px;
        }

        @media (max-width: 600px) {
          .add-pupil {
            padding: 14px;
          }

          .panel-content {
            padding: 14px;
          }

          .pupil-preview {
            padding: 14px;
          }

          .search-row {
            flex-wrap: wrap;
          }

          .search-row input {
            flex-basis: 100%;
          }

          .search-row .search-button {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
