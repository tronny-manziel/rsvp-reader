/**
 * Home Page - Main dashboard
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { TextInput } from '../components/TextInput';
import { Library } from '../components/Library';
import { Settings } from '../components/Settings';
import { useApp } from '../store/AppContext';
import { parseText, generateTitle } from '../utils/textProcessor';
import { saveDocument } from '../utils/storage';
import './Home.css';

export function Home() {
  const navigate = useNavigate();
  const { setCurrentDocument } = useApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleTextSubmit = useCallback(async (text) => {
    const words = parseText(text);
    const title = generateTitle(text);

    // Save to library
    const doc = {
      title,
      text,
      wordCount: words.length,
      currentIndex: 0
    };

    const id = await saveDocument(doc);

    setCurrentDocument({
      ...doc,
      id,
      words
    });

    navigate('/read');
  }, [navigate, setCurrentDocument]);

  const handleSelectDocument = useCallback(async (doc) => {
    const words = parseText(doc.text);

    setCurrentDocument({
      ...doc,
      words
    });

    navigate('/read');
  }, [navigate, setCurrentDocument]);

  return (
    <div className="home">
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />

      <main className="home-content">
        <div className="home-grid">
          <TextInput onSubmit={handleTextSubmit} />
          <Library onSelectDocument={handleSelectDocument} />
        </div>

        <section className="home-info">
          <h2>How It Works</h2>
          <div className="info-grid">
            <div className="info-card">
              <span className="info-number">1</span>
              <h3>Add Content</h3>
              <p>Paste text or upload a PDF document</p>
            </div>
            <div className="info-card">
              <span className="info-number">2</span>
              <h3>Start Reading</h3>
              <p>Words display one at a time at your focus point</p>
            </div>
            <div className="info-card">
              <span className="info-number">3</span>
              <h3>Speed Up</h3>
              <p>Adjust from 300 to 800+ WPM as you improve</p>
            </div>
          </div>

          <div className="technique-info">
            <h3>About RSVP</h3>
            <p>
              Rapid Serial Visual Presentation (RSVP) eliminates the eye movements
              (saccades) that slow down traditional reading. By displaying words at
              a fixed point with the Optimal Recognition Point (ORP) highlighted,
              your brain processes text faster without the physical scanning motion.
            </p>
          </div>
        </section>
      </main>

      <Settings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
