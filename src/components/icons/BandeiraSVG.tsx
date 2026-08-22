"use client";
export function BandeiraSVG({ className = "" }: { className?: string }) {
  return (
    <svg width="140" height="100" viewBox="0 0 140 100" fill="none" className={className}>
      <rect x="20" y="10" width="100" height="70" rx="2" stroke="#ff8608" strokeWidth="2" fill="none"/>
      <line x1="20" y1="10" x2="120" y2="80" stroke="#ff8608" strokeWidth="1" opacity="0.3"/>
      <circle cx="70" cy="45" r="15" stroke="#ff8608" strokeWidth="1.5" fill="none"/>
      <path d="M63 45 L70 35 L77 45 L70 55 Z" fill="#ff8608" opacity="0.4"/>
      <line x1="10" y1="10" x2="20" y2="10" stroke="#ff8608" strokeWidth="2"/>
      <line x1="10" y1="10" x2="10" y2="95" stroke="#ff8608" strokeWidth="2"/>
    </svg>
  );
}
