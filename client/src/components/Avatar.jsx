import React, { useEffect, useState } from "react";
import { SERVER_URL, getInitials } from "../constants";

const DEFAULT_PIXABAY_PIC =
  "https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png";

const TONES = [
  "bg-[#3B82F6]/15 text-[#93C5FD] border-[#3B82F6]/30",
  "bg-[#22D3EE]/15 text-[#67E8F9] border-[#22D3EE]/30",
  "bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/30",
  "bg-[#0EA5E9]/15 text-[#7DD3FC] border-[#0EA5E9]/30",
  "bg-[#22C55E]/15 text-[#86EFAC] border-[#22C55E]/30",
];

const getToneClass = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TONES[Math.abs(hash) % TONES.length];
};

const sizeMap = {
  xs: "w-6 h-6 text-[10px]",
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-xs",
  lg: "w-12 h-12 text-sm",
  xl: "w-20 h-20 text-xl",
};

const dotSizeMap = {
  xs: "w-2 h-2",
  sm: "w-2.5 h-2.5",
  md: "w-2.5 h-2.5",
  lg: "w-3 h-3",
  xl: "w-3.5 h-3.5",
};

const Avatar = ({
  src,
  name = "",
  size = "md",
  online = false,
  icon = null,
  ringClass = "ring-[#0A1020]",
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const resolvedSrc =
    typeof src === "string" && src.startsWith("/") ? `${SERVER_URL}${src}` : src;

  const showImage =
    typeof resolvedSrc === "string" &&
    resolvedSrc.trim() !== "" &&
    resolvedSrc !== DEFAULT_PIXABAY_PIC &&
    !imgError;

  return (
    <div
      className={`relative shrink-0 inline-flex items-center justify-center rounded-full ${
        sizeMap[size] || sizeMap.md
      }`}
    >
      {showImage ? (
        <img
          src={resolvedSrc}
          alt={name || "avatar"}
          onError={() => setImgError(true)}
          className="w-full h-full rounded-full object-cover border border-[rgba(148,163,184,0.18)]"
        />
      ) : (
        <div
          className={`w-full h-full rounded-full flex items-center justify-center font-semibold tracking-tight border ${getToneClass(
            name
          )}`}
        >
          {icon || getInitials(name)}
        </div>
      )}

      {online && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 ${
            dotSizeMap[size] || dotSizeMap.md
          } rounded-full bg-[#22C55E] ring-2 ${ringClass}`}
        >
          <span className="absolute inset-0 rounded-full bg-[#22C55E] animate-ping opacity-60" />
        </span>
      )}
    </div>
  );
};

export default Avatar;
