/**
 * RSVP Player hook - manages word playback with variable timing
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { wpmToMs } from '../utils/textProcessor';

export function useRSVPPlayer(words, options = {}) {
  const {
    initialWpm = 400,
    minWpm = 100,
    maxWpm = 1000,
    autoRamp = false,
    autoRampStep = 10,
    autoRampInterval = 10,
    onComplete,
    onProgressUpdate
  } = options;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(initialWpm);
  const [isAutoMode, setIsAutoMode] = useState(autoRamp);

  const timeoutRef = useRef(null);
  const wordsPlayedSinceRamp = useRef(0);
  const currentIndexRef = useRef(currentIndex);
  const wpmRef = useRef(wpm);
  const isAutoModeRef = useRef(isAutoMode);

  // Keep refs in sync with state
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    wpmRef.current = wpm;
  }, [wpm]);

  useEffect(() => {
    isAutoModeRef.current = isAutoMode;
  }, [isAutoMode]);

  const currentWord = words[currentIndex] || null;
  const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0;
  const isComplete = currentIndex >= words.length;

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Schedule next word with variable timing
  const scheduleNextWord = useCallback(() => {
    const idx = currentIndexRef.current;
    const currentWpm = wpmRef.current;

    if (idx >= words.length) {
      setIsPlaying(false);
      onComplete?.();
      return;
    }

    const word = words[idx];
    const baseInterval = wpmToMs(currentWpm);
    const pauseMultiplier = word?.pauseMultiplier || 1.0;
    const interval = Math.round(baseInterval * pauseMultiplier);

    timeoutRef.current = setTimeout(() => {
      const nextIndex = currentIndexRef.current + 1;

      // Auto ramp logic
      if (isAutoModeRef.current) {
        wordsPlayedSinceRamp.current++;
        if (wordsPlayedSinceRamp.current >= autoRampInterval) {
          wordsPlayedSinceRamp.current = 0;
          setWpm(current => Math.min(current + autoRampStep, maxWpm));
        }
      }

      if (nextIndex >= words.length) {
        setCurrentIndex(nextIndex);
        setIsPlaying(false);
        onComplete?.();
        return;
      }

      setCurrentIndex(nextIndex);
      onProgressUpdate?.(nextIndex);

      // Schedule the next word
      scheduleNextWord();
    }, interval);
  }, [words, autoRampStep, autoRampInterval, maxWpm, onComplete, onProgressUpdate]);

  // Start/stop playback
  useEffect(() => {
    if (isPlaying && !isComplete) {
      scheduleNextWord();
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isPlaying, isComplete, scheduleNextWord]);

  const play = useCallback(() => {
    if (!isComplete) {
      setIsPlaying(true);
    }
  }, [isComplete]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const seekTo = useCallback((index) => {
    const boundedIndex = Math.max(0, Math.min(index, words.length - 1));
    setCurrentIndex(boundedIndex);
    wordsPlayedSinceRamp.current = 0;
  }, [words.length]);

  const skipForward = useCallback((count = 10) => {
    seekTo(currentIndex + count);
  }, [currentIndex, seekTo]);

  const skipBackward = useCallback((count = 10) => {
    seekTo(currentIndex - count);
  }, [currentIndex, seekTo]);

  const restart = useCallback(() => {
    setCurrentIndex(0);
    wordsPlayedSinceRamp.current = 0;
    setIsPlaying(false);
  }, []);

  const adjustSpeed = useCallback((newWpm) => {
    const bounded = Math.max(minWpm, Math.min(newWpm, maxWpm));
    setWpm(bounded);
  }, [minWpm, maxWpm]);

  const toggleAutoMode = useCallback(() => {
    setIsAutoMode(prev => !prev);
    wordsPlayedSinceRamp.current = 0;
  }, []);

  return {
    currentWord,
    currentIndex,
    isPlaying,
    wpm,
    progress,
    isComplete,
    isAutoMode,
    totalWords: words.length,
    play,
    pause,
    togglePlay,
    seekTo,
    skipForward,
    skipBackward,
    restart,
    adjustSpeed,
    setWpm: adjustSpeed,
    toggleAutoMode,
    setIsAutoMode
  };
}
