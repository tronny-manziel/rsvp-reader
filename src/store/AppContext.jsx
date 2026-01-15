/**
 * Global application state context
 */

import { createContext, useContext, useReducer, useEffect } from 'react';
import { getSettings, saveSettings } from '../utils/storage';

const AppContext = createContext(null);

const initialState = {
  settings: {
    minWpm: 300,
    maxWpm: 800,
    defaultWpm: 400,
    autoRampStep: 10,
    autoRampInterval: 10,
    backgroundColor: '#000000',
    textColor: '#ffffff',
    orpColor: '#ff0000',
    fontSize: 48,
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  settingsLoaded: false,
  currentDocument: null,
  isReading: false
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload, settingsLoaded: true };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload }
      };

    case 'SET_CURRENT_DOCUMENT':
      return { ...state, currentDocument: action.payload };

    case 'SET_READING':
      return { ...state, isReading: action.payload };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load settings on mount
  useEffect(() => {
    getSettings().then(settings => {
      dispatch({ type: 'SET_SETTINGS', payload: settings });
    });
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (state.settingsLoaded) {
      saveSettings(state.settings);
    }
  }, [state.settings, state.settingsLoaded]);

  const value = {
    state,
    dispatch,
    updateSettings: (updates) => {
      dispatch({ type: 'UPDATE_SETTINGS', payload: updates });
    },
    setCurrentDocument: (doc) => {
      dispatch({ type: 'SET_CURRENT_DOCUMENT', payload: doc });
    },
    setReading: (isReading) => {
      dispatch({ type: 'SET_READING', payload: isReading });
    }
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
