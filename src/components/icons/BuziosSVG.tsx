"use client";
export function BuziosSVG({ className = "" }: { className?: string }) {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className={className}>
      <path d="M30 60 C30 30 45 15 60 15 C75 15 90 30 90 60 C90 90 75 105 60 105 C45 105 30 90 30 60 Z" fill="currentColor" opacity="0.8"/>
      <path d="M60 20 L60 100" stroke="rgba(255,134,8,0.5)" strokeWidth="1"/>
      <ellipse cx="60" cy="60" rx="20" ry="40" fill="currentColor" opacity="0.15"/>
      <circle cx="60" cy="60" r="3" fill="#ff8608"/>
    </svg>
  );
}
