/**
 * RSVP Reader Component - Main reading interface
 */

import { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { WordDisplay } from './WordDisplay';
import { Controls } from './Controls';
import { useRSVPPlayer } from '../hooks/useRSVPPlayer';
import { useFullscreen } from '../hooks/useFullscreen';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useApp } from '../store/AppContext';
import { updateDocumentProgress } from '../utils/storage';
import './Reader.css';

export function Reader({ words, documentId, initialIndex = 0 }) {
  const navigate = useNavigate();
  const { state } = useApp();
  const { settings } = state;
  const containerRef = useRef(null);

  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const handleProgressUpdate = useCallback((index) => {
    if (documentId) {
      updateDocumentProgress(documentId, index);
    }
  }, [documentId]);

  const handleComplete = useCallback(() => {
    if (documentId) {
      updateDocumentProgress(documentId, words.length);
    }
  }, [documentId, words.length]);

  const player = useRSVPPlayer(words, {
    initialWpm: settings.defaultWpm,
    minWpm: settings.minWpm,
    maxWpm: settings.maxWpm,
    autoRampStep: settings.autoRampStep,
    autoRampInterval: settings.autoRampInterval,
    onProgressUpdate: handleProgressUpdate,
    onComplete: handleComplete
  });

  // Set initial position
  useEffect(() => {
    if (initialIndex > 0 && initialIndex < words.length) {
      player.seekTo(initialIndex);
    }
  }, []);

  // Save progress when leaving
  useEffect(() => {
    return () => {
      if (documentId && player.currentIndex > 0) {
        updateDocumentProgress(documentId, player.currentIndex);
      }
    };
  }, [documentId, player.currentIndex]);

  const handleExit = useCallback(() => {
    if (isFullscreen) {
      document.exitFullscreen?.();
    }
    navigate('/');
  }, [navigate, isFullscreen]);

  const handleToggleFullscreen = useCallback(() => {
    toggleFullscreen(containerRef.current);
  }, [toggleFullscreen]);

  useKeyboardShortcuts({
    onTogglePlay: player.togglePlay,
    onSkipBackward: () => player.skipBackward(10),
    onSkipForward: () => player.skipForward(10),
    onSkipBackwardLarge: () => player.skipBackward(50),
    onSkipForwardLarge: () => player.skipForward(50),
    onSpeedUp: () => player.adjustSpeed(player.wpm + 50),
    onSpeedDown: () => player.adjustSpeed(player.wpm - 50),
    onToggleFullscreen: handleToggleFullscreen,
    onToggleAutoMode: player.toggleAutoMode,
    onRestart: player.restart,
    onEscape: handleExit
  });

  return (
    <div
      ref={containerRef}
      className="reader"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      <button
        className="exit-btn"
        onClick={handleExit}
        title="Exit (Esc)"
      >
        <X size={24} />
      </button>

      <div className="reader-content">
        <WordDisplay word={player.currentWord} settings={settings} />

        {player.isComplete && (
          <div className="completion-message">
            <h2>Reading Complete!</h2>
            <p>You've finished {words.length} words</p>
            <button className="restart-btn" onClick={player.restart}>
              Read Again
            </button>
          </div>
        )}
      </div>

      <Controls
        isPlaying={player.isPlaying}
        wpm={player.wpm}
        progress={player.progress}
        isAutoMode={player.isAutoMode}
        isFullscreen={isFullscreen}
        currentIndex={player.currentIndex}
        totalWords={player.totalWords}
        onTogglePlay={player.togglePlay}
        onSkipBackward={() => player.skipBackward(10)}
        onSkipForward={() => player.skipForward(10)}
        onSpeedChange={player.setWpm}
        onToggleAutoMode={player.toggleAutoMode}
        onToggleFullscreen={handleToggleFullscreen}
        onRestart={player.restart}
        minWpm={settings.minWpm}
        maxWpm={settings.maxWpm}
      />

      <div className="shortcuts-hint">
        <span>Space: Play/Pause</span>
        <span>←/→: Skip</span>
        <span>↑/↓: Speed</span>
        <span>F: Fullscreen</span>
        <span>A: Auto</span>
      </div>
    </div>
  );
}
