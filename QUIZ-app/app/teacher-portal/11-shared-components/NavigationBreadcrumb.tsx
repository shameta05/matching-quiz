
"use client";

export type BreadcrumbItem = {
  id: string;
  label: string;
  onClick?: () => void;
};

type Props = {
  items: BreadcrumbItem[];
};

export default function NavigationBreadcrumb({
  items,
}: Props) {
  if (!items.length) {
    return null;
  }

  return (
    <nav
      className="navigation-breadcrumb"
      aria-label="Breadcrumb"
    >
      <ol>

        <li
          className="home-icon"
          aria-hidden="true"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10l9-7 9 7"/>
            <path d="M5 9v12h14V9"/>
            <path d="M9 21v-8h6v8"/>
          </svg>
        </li>

        {items.map((item, index) => {
          const isLast =
            index === items.length - 1;

          return (
            <li
              key={item.id}
              className="breadcrumb-item"
            >

              {index > 0 && (
                <svg
                  className="separator"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 6l6 6-6 6"/>
                </svg>
              )}

              {isLast ? (
                <span
                  className="current-page"
                  aria-current="page"
                  dir="auto"
                >
                  {item.label}
                </span>
              ) : item.onClick ? (
                <button
                  type="button"
                  className="breadcrumb-link"
                  onClick={item.onClick}
                  dir="auto"
                >
                  {item.label}
                </button>
              ) : (
                <span
                  className="breadcrumb-text"
                  dir="auto"
                >
                  {item.label}
                </span>
              )}

            </li>
          );
        })}

      </ol>

      <style jsx>{`
        .navigation-breadcrumb {
          width: 100%;
          min-width: 0;
          color: #4c1d95;
          font-size: 13px;
          line-height: 1.6;
        }

        ol {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .home-icon {
          display: flex;
          align-items: center;
          color: #4c1d95;
          flex-shrink: 0;
          margin-right: 3px;
        }

        .breadcrumb-item {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
          max-width: 100%;
        }

        .separator {
          color: #64748b;
          flex-shrink: 0;
        }

        .breadcrumb-link {
          border: none;
          padding: 3px 0;
          background: transparent;
          color: #6d28d9;
          font: inherit;
          font-weight: 500;
          text-align: start;
          text-decoration: underline;
          text-underline-offset: 3px;
          overflow-wrap: anywhere;
          cursor: pointer;
        }

        .breadcrumb-link:hover {
          color: #30145e;
        }

        .breadcrumb-link:focus-visible {
          outline: 2px solid #7c3aed;
          outline-offset: 3px;
          border-radius: 3px;
        }

        .breadcrumb-text {
          color: #64748b;
          overflow-wrap: anywhere;
        }

        .current-page {
          color: #30145e;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        @media (max-width: 600px) {
          .navigation-breadcrumb {
            font-size: 12px;
          }

          ol,
          .breadcrumb-item {
            gap: 5px;
          }
        }

        @media print {
          .navigation-breadcrumb {
            display: none;
          }
        }
      `}</style>

    </nav>
  );
}
