import React from "react";

const Logo = ({ size = "md" }) => {
  const dims = size === "sm" ? "w-8 h-8" : "w-9 h-9";
  return (
    <div
      className={`${dims} relative rounded-xl bg-gradient-to-br from-[#3B82F6]/25 via-[#2563EB]/15 to-[#22D3EE]/15 border border-[#3B82F6]/35 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.2)]`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mbLogoGrad" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <path
          d="M4.5 7.25C4.5 5.45507 5.95507 4 7.75 4H16.25C18.0449 4 19.5 5.45507 19.5 7.25V13.75C19.5 15.5449 18.0449 17 16.25 17H10L5.5 20.25V17H7.75C5.95507 17 4.5 15.5449 4.5 13.75V7.25Z"
          stroke="url(#mbLogoGrad)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 10.5H15.5"
          stroke="#F1F5F9"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M8.5 13.25H12.5"
          stroke="#22D3EE"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export default Logo;
