'use client';

import { useState, useEffect } from 'react';

interface Props {
  title?: string;
  subtitle?: string;
  endsAt?: Date;
}

function pad(n: number) { return String(n).padStart(2, '0'); }

export default function DealCountdown({ title = '🔥 Deal of the Day', subtitle = 'Hurry! Limited time offer', endsAt }: Props) {
  const getTarget = () => {
    if (endsAt) return endsAt;
    const midnight = new Date();
    midnight.setHours(23, 59, 59, 0);
    return midnight;
  };

  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, getTarget().getTime() - Date.now());
      setTimeLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const units = [
    { val: timeLeft.h, label: 'HRS' },
    { val: timeLeft.m, label: 'MIN' },
    { val: timeLeft.s, label: 'SEC' },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
      <div>
        <p className="font-black text-white text-sm md:text-base">{title}</p>
        <p className="text-orange-200 text-xs">{subtitle}</p>
      </div>
      <div className="flex items-center gap-1.5">
        {units.map(({ val, label }, i) => (
          <div key={label} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-white/60 font-black text-lg">:</span>}
            <div className="bg-white/20 backdrop-blur rounded-lg px-3 py-1.5 text-center min-w-[3rem]">
              <p className="text-white font-black text-xl leading-none">{pad(val)}</p>
              <p className="text-orange-200 text-xs font-semibold">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
