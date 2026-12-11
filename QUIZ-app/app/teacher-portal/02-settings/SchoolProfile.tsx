
"use client";

import { useState, type ChangeEvent } from "react";

function normalizeSchoolCode(value: string): string {
  return value.toUpperCase().replace(/\s/g, "");
}

export type SchoolProfileData = {
  schoolName: string;
  schoolCode: string;
  schoolAddress: string;
  schoolLogo: string;
};

type Props = {
  profile: SchoolProfileData;
  onSave: (profile: SchoolProfileData) => void;
  onBack: () => void;
};

export default function SchoolProfile({
  profile,
  onSave,
  onBack,
}: Props) {
  const [data, setData] = useState<SchoolProfileData>({
    ...profile,
    schoolCode: normalizeSchoolCode(profile.schoolCode ?? ""),
  });

  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(
    field: keyof SchoolProfileData,
    value: string
  ) {
    setData((previous) => ({
      ...previous,
      [field]: field === "schoolCode" ? normalizeSchoolCode(value) : value,
    }));

    setSaved(false);
    setError("");
  }

  function uploadLogo(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";

    if (
      !["image/png", "image/jpeg", "image/webp"].includes(
        file.type
      )
    ) {
      setError("Select a PNG, JPG or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Maximum image size is 2 MB.");
      return;
    }

    setLoading(true);
    setError("");

    const reader = new FileReader();

    reader.onload = () => {
      update("schoolLogo", String(reader.result));
      setLoading(false);
    };

    reader.onerror = () => {
      setError("Unable to upload image.");
      setLoading(false);
    };

    reader.readAsDataURL(file);
  }

  function saveProfile() {
    if (!data.schoolName.trim()) {
      setError("Enter school name.");
      return;
    }

    const schoolCode = normalizeSchoolCode(data.schoolCode);
    if (!schoolCode) {
      setError("Enter school code.");
      return;
    }
    if (!/^[A-Z0-9]+$/.test(schoolCode)) {
      setError("School code must contain letters and numbers only.");
      return;
    }
    const next = {
      ...data,
      schoolName: data.schoolName.trim(),
      schoolCode,
      schoolAddress: data.schoolAddress.trim(),
    };
    try {
      onSave(next);
      setData(next);
      setError("");
      setSaved(true);
    } catch (err) {
      setSaved(false);
      setError(err instanceof Error ? err.message : "Unable to save profile.");
    }
  }

  return (
    <section className="school-profile">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>SCHOOL PROFILE</h1>

      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          saveProfile();
        }}
      >
        <div className="form-heading">
          School Information
        </div>

        <div className="form-content">
          <div className="logo-section">
            <label>School Logo</label>

            <div className="logo-preview">
              {data.schoolLogo ? (
                <img
                  src={data.schoolLogo}
                  alt="School logo"
                />
              ) : (
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9CA3AF"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V10l7-7 7 7v11" />
                  <path d="M9 21v-6h6v6" />
                  <circle cx="12" cy="9" r="1.5" />
                </svg>
              )}
            </div>

            <div className="logo-actions">
              <label
                className="upload-button"
                htmlFor="school-logo"
              >
                {data.schoolLogo
                  ? "Change Logo"
                  : "Upload Logo"}
              </label>

              <input
                id="school-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={uploadLogo}
                disabled={loading}
                hidden
              />

              {data.schoolLogo && (
                <button
                  type="button"
                  className="remove-button"
                  disabled={loading}
                  onClick={() =>
                    update("schoolLogo", "")
                  }
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="school-name">
              School Name
            </label>

            <input
              id="school-name"
              value={data.schoolName}
              onChange={(event) =>
                update(
                  "schoolName",
                  event.target.value
                )
              }
              required
            />
          </div>

          <div className="field">
            <label htmlFor="school-code">
              School Code (Compulsory) *
            </label>

            <input
              id="school-code"
              required
              autoCapitalize="characters"
              spellCheck={false}
              value={data.schoolCode}
              onChange={(event) =>
                update(
                  "schoolCode",
                  event.target.value
                )
              }
            />
          </div>

          <div className="field">
            <label htmlFor="school-address">
              School Address
            </label>

            <textarea
              id="school-address"
              rows={4}
              value={data.schoolAddress}
              onChange={(event) =>
                update(
                  "schoolAddress",
                  event.target.value
                )
              }
            />
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {saved && (
            <p className="success" role="status">
              ✓ Profile saved
            </p>
          )}

          <button
            type="submit"
            className="save-button"
            disabled={loading}
          >
            {loading ? "Loading..." : "Save Profile"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .school-profile {
          width: 100%;
          padding: 20px;
          box-sizing: border-box;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .back-button {
          background: #ffffff;
          color: #4c1d95;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          padding: 8px 16px;
          font-weight: 600;
          cursor: pointer;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .profile-form {
          border: 2px solid #173b79;
          border-radius: 12px;
          overflow: hidden;
        }

        .form-heading {
          padding: 14px 20px;
          background: #173b79;
          color: #ffffff;
          font-size: 16px;
          font-weight: 600;
        }

        .form-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .logo-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .logo-preview {
          width: 140px;
          height: 140px;
          border: 2px dashed #a78bfa;
          border-radius: 10px;
          background: #f9fafb;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .logo-preview img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .logo-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
        }

        .upload-button {
          background: #4c1d95;
          color: #ffffff;
          padding: 9px 18px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .remove-button {
          background: #ffffff;
          color: #b91c1c;
          border: 1px solid #b91c1c;
          border-radius: 6px;
          padding: 9px 18px;
          cursor: pointer;
          font-weight: 600;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        .field input,
        textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #9ca3af;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          padding: 12px;
          font-size: 15px;
          font-family: inherit;
        }

        textarea {
          resize: vertical;
        }

        .field input:focus,
        textarea:focus {
          outline: 2px solid #a78bfa;
          border-color: #7c3aed;
        }

        .save-button {
          width: 100%;
          padding: 12px;
          background: #065f46;
          color: #ffffff;
          border: 1px solid #34d399;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 13px;
        }

        .success {
          margin: 0;
          color: #15803d;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
        }
      `}</style>
    </section>
  );
}
