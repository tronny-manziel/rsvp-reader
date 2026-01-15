/**
 * IndexedDB storage for documents and settings
 */

import { openDB } from 'idb';

const DB_NAME = 'focus-reader-db';
const DB_VERSION = 1;

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Documents store
        if (!db.objectStoreNames.contains('documents')) {
          const docStore = db.createObjectStore('documents', {
            keyPath: 'id',
            autoIncrement: true
          });
          docStore.createIndex('createdAt', 'createdAt');
          docStore.createIndex('lastReadAt', 'lastReadAt');
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      }
    });
  }
  return dbPromise;
}

// Document operations

export async function saveDocument(doc) {
  const db = await getDB();
  const id = await db.put('documents', {
    ...doc,
    createdAt: doc.createdAt || Date.now(),
    lastReadAt: Date.now()
  });
  return id;
}

export async function getDocument(id) {
  const db = await getDB();
  return db.get('documents', id);
}

export async function getAllDocuments() {
  const db = await getDB();
  const docs = await db.getAll('documents');
  // Sort by last read date, most recent first
  return docs.sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0));
}

export async function deleteDocument(id) {
  const db = await getDB();
  return db.delete('documents', id);
}

export async function updateDocumentProgress(id, currentIndex) {
  const db = await getDB();
  const doc = await db.get('documents', id);
  if (doc) {
    doc.currentIndex = currentIndex;
    doc.lastReadAt = Date.now();
    await db.put('documents', doc);
  }
}

// Settings operations

const DEFAULT_SETTINGS = {
  minWpm: 300,
  maxWpm: 800,
  defaultWpm: 400,
  autoRampStep: 10,
  autoRampInterval: 10, // words
  backgroundColor: '#000000',
  textColor: '#ffffff',
  orpColor: '#ff0000',
  fontSize: 48,
  fontFamily: 'system-ui, -apple-system, sans-serif'
};

export async function getSettings() {
  const db = await getDB();
  const stored = await db.get('settings', 'userSettings');
  return { ...DEFAULT_SETTINGS, ...(stored?.value || {}) };
}

export async function saveSettings(settings) {
  const db = await getDB();
  await db.put('settings', {
    key: 'userSettings',
    value: settings
  });
}

export async function resetSettings() {
  const db = await getDB();
  await db.delete('settings', 'userSettings');
  return DEFAULT_SETTINGS;
}
