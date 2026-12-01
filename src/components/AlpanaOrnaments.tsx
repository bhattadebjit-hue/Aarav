import React from 'react';

export function AlpanaLotusDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <div className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#B89352]/60" />
      <svg
        width="44"
        height="28"
        viewBox="0 0 44 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#B89352] shrink-0"
      >
        <path
          d="M22 3C24.5 8.5 26 13.2 22 19C18 13.2 19.5 8.5 22 3Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M22 19C26.5 14.5 31.5 11.5 36 12C33.5 16.8 28.5 19.5 22 19Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M22 19C17.5 14.5 12.5 11.5 8 12C10.5 16.8 15.5 19.5 22 19Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M12 22.5C16.2 21 27.8 21 32 22.5"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="22" cy="24.5" r="1.3" fill="currentColor" />
        <circle cx="6" cy="18.5" r="1.1" fill="currentColor" opacity="0.65" />
        <circle cx="38" cy="18.5" r="1.1" fill="currentColor" opacity="0.65" />
      </svg>
      <div className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#B89352]/60" />
    </div>
  );
}

export function AlpanaCornerOrnament({
  position = 'top-left',
  className = '',
}: {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const rotation =
    position === 'top-right'
      ? 'rotate-90'
      : position === 'bottom-right'
        ? 'rotate-180'
        : position === 'bottom-left'
          ? '-rotate-90'
          : '';

  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`text-[#B89352]/55 pointer-events-none ${rotation} ${className}`}
    >
      <path d="M2 44V10C2 5.58172 5.58172 2 10 2H44" stroke="currentColor" strokeWidth="1" />
      <path d="M8 34V14C8 10.6863 10.6863 8 14 8H34" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 3" />
      <path
        d="M14 14C17 14 19 16 19 19C16 19 14 17 14 14Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="9" cy="9" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function ShankhaMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`text-[#B89352] ${className}`}
    >
      <path
        d="M8 22C8 14.5 14 8 21.5 8C25.5 8 28.5 10.5 28.5 14C28.5 17.5 25.5 19.5 22 19.5C19.5 19.5 17.5 17.8 17.5 15.8C17.5 14 19 12.8 20.8 12.8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M8 22C8 25.5 11.2 28 15.5 28C21 28 26.5 24 28.5 18"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path d="M5.5 25L10.5 20" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="14.5" cy="18.5" r="1" fill="currentColor" />
    </svg>
  );
}
