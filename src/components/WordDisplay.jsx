/**
 * Word Display Component - Shows single word with ORP highlight
 * The ORP character is always centered on the vertical focus line
 */

import { useMemo, useRef, useEffect, useState } from 'react';
import './WordDisplay.css';

export function WordDisplay({ word, settings }) {
  const { textColor, orpColor, fontSize, fontFamily } = settings;
  const preOrpRef = useRef(null);
  const orpRef = useRef(null);
  const [offset, setOffset] = useState(0);

  const style = useMemo(() => ({
    '--text-color': textColor,
    '--orp-color': orpColor,
    '--font-size': `${fontSize}px`,
    '--font-family': fontFamily
  }), [textColor, orpColor, fontSize, fontFamily]);

  // Calculate offset to center the ORP character on the focal line
  useEffect(() => {
    if (preOrpRef.current && orpRef.current) {
      const preOrpWidth = preOrpRef.current.offsetWidth;
      const orpWidth = orpRef.current.offsetWidth;
      // Offset = negative of (preORP width + half of ORP char width)
      // This shifts the word left so ORP char center aligns with the vertical line
      const newOffset = -(preOrpWidth + orpWidth / 2);
      setOffset(newOffset);
    } else {
      setOffset(0);
    }
  }, [word]);

  if (!word) {
    return (
      <div className="word-display" style={style}>
        <div className="word-container" style={{ transform: 'translate(0, -50%)' }}>
          <span className="word-text pre-orp"></span>
          <span className="word-text orp-char">▸</span>
          <span className="word-text post-orp"></span>
        </div>
      </div>
    );
  }

  return (
    <div className="word-display" style={style}>
      <div
        className="word-container"
        style={{ transform: `translate(${offset}px, -50%)` }}
      >
        <span ref={preOrpRef} className="word-text pre-orp">{word.preORP}</span>
        <span ref={orpRef} className="word-text orp-char">{word.orpChar}</span>
        <span className="word-text post-orp">{word.postORP}</span>
      </div>
    </div>
  );
}
