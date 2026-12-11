
"use client";

import type { ReactNode } from "react";

type Props = {
  children: ReactNode;

  breadcrumb?: ReactNode;

  showHeader?: boolean;
};

export default function PortalLayout({
  children,
  breadcrumb,
  showHeader = true,
}: Props) {
  return (
    <div className="teacher-portal-layout">

      {showHeader && (
        <header className="portal-header">

          <div className="brand">

            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 10l10-5 10 5-10 5-10-5z"/>
              <path d="M6 12v5c4 3 8 3 12 0v-5"/>
              <path d="M22 10v6"/>
            </svg>

            <span className="brand-name">
              eduvels
            </span>

          </div>

          <span className="portal-name">
            Teacher Portal
          </span>

        </header>
      )}

      {breadcrumb && (
        <div className="breadcrumb-area">
          {breadcrumb}
        </div>
      )}

      <main className="portal-content">
        {children}
      </main>

      <style jsx>{`
        .teacher-portal-layout {
          width: 100%;
          min-width: 0;
          min-height: 100%;
          box-sizing: border-box;
          background: #ffffff;
          color: #111827;
          font-family:
            Arial,
            "Noto Sans Tamil",
            "Noto Sans",
            sans-serif;
        }

        .portal-header {
          width: 100%;
          box-sizing: border-box;
          min-height: 70px;
          padding: 16px 24px;
          background: #30145e;
          border-bottom: 3px solid #7c3aed;
          color: #ffffff;

          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-name {
          font-size: 29px;
          font-weight: 700;
          letter-spacing: 0.3px;
        }

        .portal-name {
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
        }

        .breadcrumb-area {
          width: 100%;
          box-sizing: border-box;
          padding: 13px 24px;
          background: #f1ecfa;
          border-bottom: 1px solid #ddd6fe;
          color: #4c1d95;
        }

        .portal-content {
          width: 100%;
          min-width: 0;
          max-width: 1440px;
          margin: 0 auto;
          box-sizing: border-box;
          background: #ffffff;
        }

        @media (max-width: 600px) {
          .portal-header {
            min-height: 60px;
            padding: 12px 15px;
          }

          .brand-name {
            font-size: 24px;
          }

          .brand svg {
            width: 28px;
            height: 28px;
          }

          .portal-name {
            font-size: 12px;
          }

          .breadcrumb-area {
            padding: 10px 12px;
          }
        }

        @media print {
          .portal-header,
          .breadcrumb-area {
            display: none;
          }

          .portal-content {
            max-width: none;
            margin: 0;
          }
        }
      `}</style>

    </div>
  );
}

