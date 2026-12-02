import React from "react";
import { Download, FileText } from "lucide-react";
import { SERVER_URL } from "../constants";

const ShowMedia = ({ mediaType = "", mediaUrl = "", mediaName = "file" }) => {
  const previewMediaTypes = ["image", "video", "audio"];
  const safeType = mediaType || "";
  const safeName = mediaName || "file";
  const resolvedUrl =
    typeof mediaUrl === "string" && mediaUrl.startsWith("/")
      ? `${SERVER_URL}${mediaUrl}`
      : mediaUrl;

  return (
    <div className="space-y-1.5">
      {safeType.includes("image") && (
        <a
          href={resolvedUrl}
          download={safeName}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-xl border border-[rgba(148,163,184,0.18)]"
        >
          <img
            title={safeName}
            alt={safeName}
            src={resolvedUrl}
            className="max-h-72 w-auto object-cover hover:opacity-95 transition"
          />
        </a>
      )}

      {safeType.includes("video") && (
        <div className="space-y-1">
          <video
            controls
            className="max-w-full max-h-64 rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#070B14]"
          >
            <source src={resolvedUrl} type={safeType} />
          </video>
          <p className="text-[11px] font-mono text-white/75 truncate">
            {safeName}
          </p>
        </div>
      )}

      {safeType.includes("audio") && (
        <audio controls className="max-w-[260px]">
          <source src={resolvedUrl} type={safeType} />
        </audio>
      )}

      {!previewMediaTypes.some((type) => safeType.includes(type)) && (
        <a
          target="_blank"
          rel="noreferrer"
          download={safeName}
          title={safeName}
          href={resolvedUrl}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#070B14]/45 border border-[rgba(148,163,184,0.16)] hover:bg-[#070B14]/70 transition text-xs text-[#F1F5F9]"
        >
          <FileText className="w-4 h-4 text-[#22D3EE] shrink-0" />
          <span className="truncate max-w-[180px] font-medium">{safeName}</span>
          <Download className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 ml-auto" />
        </a>
      )}
    </div>
  );
};

export default ShowMedia;
