'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export function useExamTimer(
  initialSeconds: number,
  onExpire: () => void
) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onExpireRef = useRef(onExpire);

  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setIsRunning(false);
          onExpireRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback((newSeconds?: number) => {
    setSeconds(newSeconds ?? initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const formatted = [hours, minutes, secs]
    .map(v => String(v).padStart(2, '0'))
    .join(':');

  const isWarning = seconds <= 300 && seconds > 60;
  const isCritical = seconds <= 60;
  const progressPercent = ((initialSeconds - seconds) / initialSeconds) * 100;

  return {
    seconds,
    formatted,
    start,
    pause,
    reset,
    isRunning,
    isWarning,
    isCritical,
    progressPercent,
  };
}
