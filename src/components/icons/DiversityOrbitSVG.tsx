"use client";
export function DiversityOrbitSVG({ className = "" }: { className?: string }) {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className={className}>
      <circle cx="50" cy="50" r="40" stroke="#ff8608" strokeWidth="1" strokeDasharray="4 4"/>
      <circle cx="50" cy="50" r="25" stroke="#628706" strokeWidth="1" strokeDasharray="3 3"/>
      <circle cx="50" cy="10" r="6" fill="#ff8608" opacity="0.8"/>
      <circle cx="90" cy="50" r="6" fill="#628706" opacity="0.8"/>
      <circle cx="50" cy="90" r="6" fill="#ff8608" opacity="0.8"/>
      <circle cx="10" cy="50" r="6" fill="#628706" opacity="0.8"/>
      <circle cx="50" cy="50" r="8" fill="currentColor" opacity="0.6"/>
    </svg>
  );
}
