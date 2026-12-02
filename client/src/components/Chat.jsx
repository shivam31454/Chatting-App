import React from "react";
import { BellOff, Pin, Star } from "lucide-react";
import Avatar from "./Avatar";

const Chat = ({
  src,
  name,
  subText,
  time,
  count = 0,
  active = false,
  online = false,
  pinned = false,
  favorite = false,
  muted = false,
  icon = null,
}) => {
  return (
    <div
      className={`group relative flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-all ${
        active
          ? "bg-[#101B2D] border border-[#3B82F6]/35 shadow-[0_0_24px_rgba(59,130,246,0.18)]"
          : "hover:bg-[#101B2D]/60 border border-transparent"
      }`}
    >
      {active && (
        <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-gradient-to-b from-[#22D3EE] to-[#3B82F6]" />
      )}

      <Avatar
        src={src}
        name={name}
        size="md"
        online={online}
        icon={icon}
        ringClass={active ? "ring-[#101B2D]" : "ring-[#0A1020]"}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-[13px] font-semibold text-[#F1F5F9] truncate capitalize">
              {name}
            </h3>
            {pinned && (
              <Pin className="w-3 h-3 text-[#22D3EE] shrink-0 rotate-45" />
            )}
            {favorite && (
              <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
            )}
            {muted && (
              <BellOff className="w-3 h-3 text-[#64748B] shrink-0" />
            )}
          </div>
          {time && (
            <span
              className={`text-[10px] font-mono shrink-0 ${
                count > 0 ? "text-[#22D3EE]" : "text-[#64748B]"
              }`}
            >
              {time}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p
            className={`text-xs truncate ${
              count > 0 ? "text-[#F1F5F9] font-medium" : "text-[#94A3B8]"
            }`}
          >
            {subText || "No messages yet"}
          </p>

          {count > 0 && (
            <span className="shrink-0 min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#3B82F6] text-[10px] font-mono font-semibold text-white flex items-center justify-center shadow-[0_0_12px_rgba(59,130,246,0.45)] animate-pulse">
              {count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
