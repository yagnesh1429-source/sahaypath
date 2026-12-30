import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MapPin, ShieldCheck } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { AgentActionProvider, useAgentAction } from './context/AgentActionContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import VoiceAgentWidget from './components/VoiceAgentWidget';
import DiscoverPage from './pages/DiscoverPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SavedSchemesPage from './pages/SavedSchemesPage';
import DocumentVaultPage from './pages/DocumentVaultPage';

function AppFooter() {
  const { filters } = useAgentAction();
  const stateName = filters.state || 'Andhra Pradesh';
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `MeeSeva CSC center near ${stateName}`
  )}`;

  return (
    <footer
      className="mt-8 border-t backdrop-blur-md no-print"
      style={{
        backgroundColor: 'var(--bg-navbar)',
        borderColor: 'var(--border-color)',
        color: 'var(--text-secondary)'
      }}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Safety Tip: Government welfare applications are free—never pay middlemen or share OTPs.
          </span>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sp-subtle inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold hover:border-[#D96B43] transition-colors"
        >
          <MapPin className="w-3.5 h-3.5 text-[#D96B43]" />
          <span>Find Nearest MeeSeva / CSC ({stateName})</span>
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AgentActionProvider>
            {/* Fixed Full-Screen Subtle India Cultural Map Watermark Layer */}
            <div
              className="fixed inset-0 z-0 pointer-events-none overflow-hidden no-print"
              style={{ backgroundColor: 'var(--bg-page)' }}
              aria-hidden="true"
            >
              <img
                src="/images/india-map-bg.png"
                alt=""
                className="india-watermark-img w-full h-full object-contain object-center select-none"
              />
            </div>

            {/* Main Foreground App Content */}
            <div className="relative z-10 min-h-screen flex flex-col sp-page">
              <Navbar />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<DiscoverPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                    path="/saved"
                    element={
                      <ProtectedRoute>
                        <SavedSchemesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents"
                    element={
                      <ProtectedRoute>
                        <DocumentVaultPage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </div>
              <AppFooter />
              <VoiceAgentWidget />
            </div>
          </AgentActionProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
