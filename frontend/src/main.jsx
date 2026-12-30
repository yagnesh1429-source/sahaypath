import React from 'react';
import ReactDOM from 'react-dom/client';
import { LanguageProvider } from './context/LanguageContext';
import EntranceVideo from './EntranceVideo';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <EntranceVideo />
      <App />
    </LanguageProvider>
  </React.StrictMode>
);
