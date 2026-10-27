import { useState } from "react";

export default function StagingBadge() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <>
      <style>{`
        .staging-badge {
          position: fixed;
          bottom: 18px;
          right: 18px;
          z-index: 9999;

          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 15px;

          background: rgba(23, 50, 79, 0.94);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);

          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 10px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);

          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          white-space: nowrap;
          user-select: none;
          cursor: pointer;

          transition: background 0.2s ease,
                      transform 0.2s ease;
        }

        .staging-badge:hover {
          background: rgba(30, 65, 100, 0.98);
          transform: translateY(-2px);
        }

        .staging-badge__dot {
          width: 8px;
          height: 8px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #fbbf24;
          box-shadow: 0 0 8px rgba(251, 191, 36, 0.6);
        }

        @media (max-width: 767px) {
          .staging-badge {
            top: 12px;
            right: 12px;
            bottom: auto;
            padding: 8px 12px;
            font-size: 10px;
            border-radius: 8px;
          }
        }
      `}</style>

      <button
        type="button"
        className="staging-badge"
        onClick={() => setIsVisible(false)}
        title="Klik untuk sembunyikan"
        aria-label="Sembunyikan indikator staging"
      >
        <span className="staging-badge__dot" />
        <span>STAGING ENVIRONMENT</span>
        <span aria-hidden="true" style={{ opacity: 0.6, fontSize: 14 }}>
          ×
        </span>
      </button>
    </>
  );
}
