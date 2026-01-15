/**
 * Playback Controls Component
 */

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Maximize,
  Minimize,
  Zap,
  RotateCcw
} from 'lucide-react';
import './Controls.css';

export function Controls({
  isPlaying,
  wpm,
  progress,
  isAutoMode,
  isFullscreen,
  currentIndex,
  totalWords,
  onTogglePlay,
  onSkipBackward,
  onSkipForward,
  onSpeedChange,
  onToggleAutoMode,
  onToggleFullscreen,
  onRestart,
  minWpm = 100,
  maxWpm = 1000
}) {
  return (
    <div className="controls">
      <div className="controls-row progress-row">
        <div className="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="progress-text">
            {currentIndex} / {totalWords} ({Math.round(progress)}%)
          </span>
        </div>
      </div>

      <div className="controls-row main-controls">
        <div className="control-group left">
          <button
            className="control-btn"
            onClick={onRestart}
            title="Restart (R)"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        <div className="control-group center">
          <button
            className="control-btn"
            onClick={onSkipBackward}
            title="Skip Back 10 (←)"
          >
            <SkipBack size={24} />
          </button>

          <button
            className="control-btn play-btn"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Pause size={32} /> : <Play size={32} />}
          </button>

          <button
            className="control-btn"
            onClick={onSkipForward}
            title="Skip Forward 10 (→)"
          >
            <SkipForward size={24} />
          </button>
        </div>

        <div className="control-group right">
          <button
            className={`control-btn ${isAutoMode ? 'active' : ''}`}
            onClick={onToggleAutoMode}
            title="Auto Speed Ramp (A)"
          >
            <Zap size={20} />
          </button>

          <button
            className="control-btn"
            onClick={onToggleFullscreen}
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
        </div>
      </div>

      <div className="controls-row speed-row">
        <span className="wpm-label">{wpm} WPM</span>
        <input
          type="range"
          className="speed-slider"
          min={minWpm}
          max={maxWpm}
          step={10}
          value={wpm}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
        />
        <div className="speed-labels">
          <span>{minWpm}</span>
          <span>{maxWpm}</span>
        </div>
      </div>
    </div>
  );
}
