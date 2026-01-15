/**
 * Text Input Component - Paste text or upload files
 */

import { useState, useRef } from 'react';
import { FileText, Upload, AlertCircle, Loader } from 'lucide-react';
import { extractTextFromPDF } from '../utils/pdfExtractor';
import './TextInput.css';

export function TextInput({ onSubmit }) {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleTextChange = (e) => {
    setText(e.target.value);
    setError(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsLoading(true);

    try {
      if (file.type === 'application/pdf') {
        const result = await extractTextFromPDF(file);

        if (!result.text || result.text.split(' ').length < 10) {
          setError('This PDF appears to be scanned or contains no readable text. Try a different file.');
          setIsLoading(false);
          return;
        }

        setText(result.text);
      } else if (file.type === 'text/plain') {
        const content = await file.text();
        setText(content);
      } else {
        setError('Please upload a PDF or TXT file.');
      }
    } catch (err) {
      console.error('File processing error:', err);
      setError('Failed to process file. Please try again or paste text directly.');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please enter some text to read.');
      return;
    }

    const wordCount = trimmed.split(/\s+/).length;
    if (wordCount < 10) {
      setError('Please enter at least 10 words.');
      return;
    }

    onSubmit(trimmed);
  };

  return (
    <div className="text-input">
      <div className="input-header">
        <FileText size={24} />
        <h2>Add Content</h2>
      </div>

      <textarea
        className="text-area"
        placeholder="Paste your text here..."
        value={text}
        onChange={handleTextChange}
        rows={8}
      />

      <div className="input-actions">
        <div className="file-upload">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={handleFileUpload}
            id="file-input"
            hidden
          />
          <label htmlFor="file-input" className="upload-btn">
            {isLoading ? (
              <Loader size={20} className="spinner" />
            ) : (
              <Upload size={20} />
            )}
            <span>{isLoading ? 'Processing...' : 'Upload PDF or TXT'}</span>
          </label>
        </div>

        <button
          className="start-btn"
          onClick={handleSubmit}
          disabled={!text.trim() || isLoading}
        >
          Begin Reading
        </button>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {text && (
        <div className="word-count">
          {text.trim().split(/\s+/).length} words
        </div>
      )}
    </div>
  );
}
