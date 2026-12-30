import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import Layout from '@/components/Layout';
import HubProvider from '@/components/hub/HubProvider';
import Home from '@/pages/Home';
import HomeLighter from '@/pages/HomeLighter';
import ModuleSectionsPowerUp from '@/components/hub/ModuleSectionsPowerUp';
import MyLearning from '@/pages/MyLearning';
import ModulePlayer from '@/pages/ModulePlayer';
import CourseComplete from '@/pages/CourseComplete';
import SoundLibrary from '@/pages/SoundLibrary';
import VideoLibrary from '@/pages/VideoLibrary';
import PlayActivities from '@/pages/PlayActivities';
import PilotClubs from '@/pages/PilotClubs';
import PilotSession from '@/pages/PilotSession';
import PowerUpGames from '@/pages/PowerUpGames';
import MyProgress from '@/pages/MyProgress';
import Scenarios from '@/pages/Scenarios';
import SoundDetail from '@/pages/SoundDetail';
import Resources from '@/pages/Resources';
import Assessment from '@/pages/Assessment';
import Coach from '@/pages/Coach';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Render the main app (prototype mode — no login required)
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route element={<HubProvider />}>
          <Route path="/" element={<Home />} />
          {/* Preview only: other home pages to compare. Keep the chosen one at "/" and remove the rest. */}
          <Route path="/home-power-up" element={<Home Sections={ModuleSectionsPowerUp} />} />
          <Route path="/home-lighter" element={<HomeLighter />} />
          <Route path="/learning" element={<MyLearning />} />
          <Route path="/learning/complete" element={<CourseComplete />} />
          <Route path="/learning/:moduleId/:screenId?" element={<ModulePlayer />} />
          <Route path="/sounds" element={<SoundLibrary />} />
          <Route path="/sounds/:entryId" element={<SoundDetail />} />
          <Route path="/scenarios" element={<Scenarios />} />
          <Route path="/play" element={<PlayActivities />} />
          <Route path="/pilot" element={<PilotClubs />} />
          <Route path="/pilot/games" element={<PowerUpGames />} />
          <Route path="/pilot/:sessionId" element={<PilotSession />} />
          <Route path="/coach" element={<Coach />} />
          <Route path="/videos" element={<VideoLibrary />} />
          <Route path="/progress" element={<MyProgress />} />
        </Route>
        <Route path="/resources" element={<Resources />} />
        <Route path="/assessment" element={<Assessment />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App