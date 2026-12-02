import React from "react";

const ChatsLoader = () => {
  return (
    <div role="status" className="flex flex-col gap-1.5 px-2 py-2 animate-pulse">
      {[0, 1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#101B2D]/40"
        >
          <div className="w-10 h-10 rounded-full bg-[#101B2D] shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-28 rounded-full bg-[#101B2D]" />
            <div className="h-2.5 w-44 rounded-full bg-[#101B2D]/60" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default ChatsLoader;
