import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './styles.css';
import Home from './pages/Home';
import Guest from './pages/Guest';
import Led from './pages/Led';
import Admin from './pages/Admin';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/chia-se" element={<Guest />} />
        <Route path="/led" element={<Led />} />
        <Route path="/led/cho" element={<Led welcomeOnly />} />
        <Route path="/duyet" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
