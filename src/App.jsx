/**
 * Focus Reader - RSVP Speed Reading App
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import { Home } from './pages/Home';
import { ReadPage } from './pages/ReadPage';
import './App.css';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/read" element={<ReadPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
