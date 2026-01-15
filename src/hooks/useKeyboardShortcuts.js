/**
 * Keyboard shortcuts hook for RSVP reader
 */

import { useEffect } from 'react';

export function useKeyboardShortcuts(handlers, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e) => {
      // Ignore if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          handlers.onTogglePlay?.();
          break;

        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) {
            handlers.onSkipBackwardLarge?.();
          } else {
            handlers.onSkipBackward?.();
          }
          break;

        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) {
            handlers.onSkipForwardLarge?.();
          } else {
            handlers.onSkipForward?.();
          }
          break;

        case 'ArrowUp':
          e.preventDefault();
          handlers.onSpeedUp?.();
          break;

        case 'ArrowDown':
          e.preventDefault();
          handlers.onSpeedDown?.();
          break;

        case 'KeyF':
          e.preventDefault();
          handlers.onToggleFullscreen?.();
          break;

        case 'KeyA':
          e.preventDefault();
          handlers.onToggleAutoMode?.();
          break;

        case 'KeyR':
          e.preventDefault();
          handlers.onRestart?.();
          break;

        case 'Escape':
          handlers.onEscape?.();
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers, enabled]);
}
