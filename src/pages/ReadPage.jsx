/**
 * Read Page - RSVP Reader interface
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Reader } from '../components/Reader';
import { useApp } from '../store/AppContext';

export function ReadPage() {
  const navigate = useNavigate();
  const { state } = useApp();
  const { currentDocument } = state;

  useEffect(() => {
    if (!currentDocument || !currentDocument.words || currentDocument.words.length === 0) {
      navigate('/');
    }
  }, [currentDocument, navigate]);

  if (!currentDocument || !currentDocument.words) {
    return null;
  }

  return (
    <Reader
      words={currentDocument.words}
      documentId={currentDocument.id}
      initialIndex={currentDocument.currentIndex || 0}
    />
  );
}
