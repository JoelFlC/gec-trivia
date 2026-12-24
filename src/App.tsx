import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { tts } from './audio/tts';
import { AdventurePage } from './pages/AdventurePage';
import { CareerPage } from './pages/CareerPage';
import { DocumentPage } from './pages/DocumentPage';
import { HomePage } from './pages/HomePage';
import { ProfileDetailPage } from './pages/ProfileDetailPage';
import { ProfileSelectorPage } from './pages/ProfileSelectorPage';
import { StudyHubPage } from './pages/StudyHubPage';
import { StudySessionPage } from './pages/StudySessionPage';
import { VersusGamePage } from './pages/VersusGamePage';
import { VersusSetupPage } from './pages/VersusSetupPage';
import { selectActiveProfile, useAppStore } from './store/useAppStore';

function ProfilePreferencesSync() {
  const activeProfile = useAppStore(selectActiveProfile);
  const scale = activeProfile?.textScale ?? 'md';
  const preferredVoiceURI = activeProfile?.preferredVoiceURI ?? '';
  const ttsRate = activeProfile?.ttsRate ?? 'normal';

  useEffect(() => {
    tts.init();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-scale', scale);
  }, [scale]);

  useEffect(() => {
    tts.setPreferences({ preferredVoiceURI, rateMode: ttsRate });
  }, [preferredVoiceURI, ttsRate]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProfilePreferencesSync />
      <HashRouter>
        <Routes>
          <Route path="/perfiles" element={<ProfileSelectorPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/perfil" element={<ProfileDetailPage />} />
          <Route path="/documento" element={<DocumentPage />} />
          <Route path="/estudio" element={<StudyHubPage />} />
          <Route path="/estudio/:target" element={<StudySessionPage />} />
          <Route path="/aventura" element={<AdventurePage />} />
          <Route path="/carrera" element={<CareerPage />} />
          <Route path="/versus" element={<VersusSetupPage />} />
          <Route path="/versus/jugar" element={<VersusGamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}
