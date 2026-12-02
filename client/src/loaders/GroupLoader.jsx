import React from "react";

const GroupLoader = () => {
  return (
    <div className="flex items-center gap-2 animate-pulse">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-7 w-20 rounded-full bg-[#101B2D] shrink-0"
        />
      ))}
    </div>
  );
};

export default GroupLoader;
