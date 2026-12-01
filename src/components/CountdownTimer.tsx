import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

// Target: 6 December 2026, 5:00 PM IST (Asia/Kolkata = UTC+05:30)
const TARGET_TIMESTAMP_MS = new Date('2026-12-06T17:00:00+05:30').getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isArrived: boolean;
}

function getIndiaTimeRemaining(): TimeRemaining {
  const diff = TARGET_TIMESTAMP_MS - Date.now();
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isArrived: true,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isArrived: false,
  };
}

function formatTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

function CountdownUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#B89352]/25 bg-white/85 px-4 py-6 sm:px-6 sm:py-8 shadow-[0_8px_30px_rgba(23,42,58,0.04)] backdrop-blur-sm">
      <div className="relative h-14 sm:h-16 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-[#172A3A] tabular-nums"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[#5A6D7E]">
        {label}
      </span>
    </div>
  );
}

export function CountdownTimer() {
  const [remaining, setRemaining] = useState<TimeRemaining>(() => getIndiaTimeRemaining());

  useEffect(() => {
    setRemaining(getIndiaTimeRemaining());
    const interval = window.setInterval(() => {
      setRemaining(getIndiaTimeRemaining());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Format current IST clock subtly for reference
  const formattedTarget = '6th December 2026 · 5:00 PM IST (Asia/Kolkata)';

  if (remaining.isArrived) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#B89352]/40 bg-gradient-to-b from-[#FAFBFD] to-[#F3EDE2]/60 px-6 py-12 text-center shadow-[0_12px_36px_rgba(23,42,58,0.06)]">
        <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
          6th December 2026 · 5:00 PM IST
        </p>
        <h3 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#172A3A] text-balance">
          THE SPECIAL DAY IS HERE!
        </h3>
        <p className="mt-4 text-base sm:text-lg text-[#415668] max-w-xl mx-auto">
          Let's celebrate Aarav's beautiful milestone together.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        <CountdownUnit value={formatTwoDigits(remaining.days)} label="Days" />
        <CountdownUnit value={formatTwoDigits(remaining.hours)} label="Hours" />
        <CountdownUnit value={formatTwoDigits(remaining.minutes)} label="Minutes" />
        <CountdownUnit value={formatTwoDigits(remaining.seconds)} label="Seconds" />
      </div>
      <p className="mt-6 text-center text-xs sm:text-sm text-[#5A6D7E] tracking-wide">
        Counting down to {formattedTarget}
      </p>
    </div>
  );
}
