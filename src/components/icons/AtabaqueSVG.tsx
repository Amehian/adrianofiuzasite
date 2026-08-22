"use client";
export function AtabaqueSVG({ color = "currentColor", width = 120, height = 180, className = "" }: { color?: string; width?: number; height?: number; className?: string }) {
  return (
    <svg width={width} height={height} viewBox="0 0 120 180" fill="none" className={className}>
      <path d="M30 20 L90 20 L95 40 L25 40 Z" fill={color} stroke="#ff8608" strokeWidth="2"/>
      <path d="M25 40 L95 40 L90 160 L30 160 Z" fill={color} stroke="currentColor" strokeWidth="2"/>
      <path d="M35 60 L85 60 M30 80 L90 80 M25 100 L95 100 M25 120 L95 120" stroke="#ff8608" strokeWidth="2"/>
      <path d="M60 40 L60 160 M40 40 L40 160 M80 40 L80 160" stroke="currentColor" strokeWidth="1" opacity="0.5"/>
    </svg>
  );
}