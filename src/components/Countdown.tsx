import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'motion/react';

interface CountdownProps {
  targetDate: string;
  onComplete?: () => void;
}

export const Countdown: React.FC<CountdownProps> = ({ targetDate, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setIsExpired(true);
        if (onComplete) onComplete();
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  if (isExpired) return null;

  return (
    <div className="flex flex-wrap justify-center gap-4 py-8">
      <TimeUnit value={timeLeft.days} label="Hari" color="bg-blue-500" />
      <TimeUnit value={timeLeft.hours} label="Jam" color="bg-yellow-500" />
      <TimeUnit value={timeLeft.minutes} label="Menit" color="bg-orange-500" />
      <TimeUnit value={timeLeft.seconds} label="Detik" color="bg-red-500" />
    </div>
  );
};

const TimeUnit: React.FC<{ value: number; label: string; color: string }> = ({ value, label, color }) => (
  <motion.div
    initial={{ scale: 0.9, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex flex-col items-center"
  >
    <div className="bg-white/10 backdrop-blur-md rounded-2xl w-20 h-20 md:w-24 md:h-24 flex items-center justify-center text-4xl md:text-5xl font-black text-white border border-white/20 shadow-lg">
      {value.toString().padStart(2, '0')}
    </div>
    <span className="mt-3 font-bold text-blue-100 uppercase tracking-widest text-[10px] md:text-xs">{label}</span>
  </motion.div>
);
