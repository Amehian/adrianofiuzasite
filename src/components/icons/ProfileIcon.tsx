"use client";

import { useState } from "react";

interface ProfileIconProps {
  src?: string;
  fallback?: string;
  size?: number;
  className?: string;
}

export function ProfileIcon({
  src,
  fallback = "AF",
  size = 60,
  className = "",
}: ProfileIconProps) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError) {
    return (
      <div
        className={`rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${className}`}
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg, #ff8608, #628706)",
          color: "#1c0101",
          boxShadow: "0 0 15px rgba(255, 134, 8, 0.2)",
        }}
      >
        {fallback}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={fallback}
      className={`rounded-full object-cover shrink-0 border-2 border-[#ff8608]/40 ${className}`}
      style={{ width: size, height: size }}
      onError={() => setImgError(true)}
    />
  );
}
