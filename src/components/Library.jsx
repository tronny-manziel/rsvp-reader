/**
 * Library Component - Saved documents list
 */

import { useState, useEffect } from 'react';
import { BookOpen, Trash2, Play, Clock } from 'lucide-react';
import { getAllDocuments, deleteDocument } from '../utils/storage';
import './Library.css';

export function Library({ onSelectDocument }) {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDocuments = async () => {
    setIsLoading(true);
    try {
      const docs = await getAllDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (confirm('Delete this document?')) {
      await deleteDocument(id);
      loadDocuments();
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="library">
        <div className="library-header">
          <BookOpen size={24} />
          <h2>Your Library</h2>
        </div>
        <div className="library-loading">Loading...</div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="library">
        <div className="library-header">
          <BookOpen size={24} />
          <h2>Your Library</h2>
        </div>
        <div className="library-empty">
          <p>No saved documents yet.</p>
          <p className="hint">Documents you read will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="library">
      <div className="library-header">
        <BookOpen size={24} />
        <h2>Your Library</h2>
        <span className="doc-count">{documents.length}</span>
      </div>

      <div className="document-list">
        {documents.map((doc) => {
          const progress = doc.wordCount > 0
            ? Math.round((doc.currentIndex / doc.wordCount) * 100)
            : 0;
          const isComplete = progress >= 100;

          return (
            <div
              key={doc.id}
              className="document-card"
              onClick={() => onSelectDocument(doc)}
            >
              <div className="doc-info">
                <h3 className="doc-title">{doc.title}</h3>
                <div className="doc-meta">
                  <span className="doc-words">{doc.wordCount} words</span>
                  <span className="doc-date">
                    <Clock size={12} />
                    {formatDate(doc.lastReadAt)}
                  </span>
                </div>
              </div>

              <div className="doc-progress">
                <div className="progress-bar-small">
                  <div
                    className="progress-fill-small"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className={`progress-label ${isComplete ? 'complete' : ''}`}>
                  {isComplete ? 'Complete' : `${progress}%`}
                </span>
              </div>

              <div className="doc-actions">
                <button
                  className="action-btn play"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDocument(doc);
                  }}
                >
                  <Play size={16} />
                </button>
                <button
                  className="action-btn delete"
                  onClick={(e) => handleDelete(doc.id, e)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
