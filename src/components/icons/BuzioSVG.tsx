"use client";
export function BuzioSVG({ className = "" }: { className?: string }) {
  return (
    <svg width="32" height="40" viewBox="0 0 24 30" fill="none" className={className}>
      <path d="M12 0 C6 0 2 6 2 15 C2 24 6 30 12 30 C18 30 22 24 22 15 C22 6 18 0 12 0 Z" fill="currentColor"/>
      <path d="M12 2 L12 28 M9 4 L9 26 M15 4 L15 26" stroke="currentColor" strokeWidth="0.5" opacity="0.3"/>
      <ellipse cx="12" cy="15" rx="4" ry="15" fill="currentColor" opacity="0.1"/>
    </svg>
  );
}