'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export function useDrillTimer(
  secondsPerQuestion: number,
  onTimeUp: () => void
) {
  const [remaining, setRemaining] = useState(secondsPerQuestion);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onTimeUpRef = useRef(onTimeUp);

  onTimeUpRef.current = onTimeUp;

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 0.1) {
          clearInterval(intervalRef.current!);
          onTimeUpRef.current();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const start = useCallback(() => {
    setRemaining(secondsPerQuestion);
    setStartTime(Date.now());
    setIsRunning(true);
  }, [secondsPerQuestion]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const restart = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRemaining(secondsPerQuestion);
    setStartTime(Date.now());
    setIsRunning(true);
  }, [secondsPerQuestion]);

  const getElapsedMs = useCallback(() => {
    return Date.now() - startTime;
  }, [startTime]);

  const progressPercent = (remaining / secondsPerQuestion) * 100;

  return {
    remaining: Math.max(0, Math.round(remaining * 10) / 10),
    isRunning,
    start,
    stop,
    restart,
    getElapsedMs,
    progressPercent,
  };
}
