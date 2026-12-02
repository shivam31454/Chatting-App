import React from "react";
import { Users } from "lucide-react";

const GroupIcon = ({
  groupName,
  clickFun,
  active = false,
  isCreate = false,
  icon = null,
}) => {
  return (
    <button
      type="button"
      onClick={clickFun}
      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition active:scale-[0.97] border ${
        isCreate
          ? "border-dashed border-[rgba(148,163,184,0.25)] text-[#94A3B8] hover:border-[#3B82F6]/60 hover:text-[#22D3EE] hover:bg-[#3B82F6]/10"
          : active
          ? "bg-[#3B82F6]/20 border-[#3B82F6]/50 text-[#F1F5F9] shadow-[0_0_16px_rgba(59,130,246,0.2)]"
          : "bg-[#101B2D]/80 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:bg-[#111D30] hover:text-[#F1F5F9]"
      }`}
    >
      {icon || <Users className="w-3.5 h-3.5 text-[#3B82F6]" />}
      <span className="max-w-[96px] truncate capitalize">
        {groupName || "Group"}
      </span>
    </button>
  );
};

export default GroupIcon;
