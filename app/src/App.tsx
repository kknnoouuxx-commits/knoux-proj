import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from '@/components/SplashScreen';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import UploadZone from '@/components/upload/UploadZone';
import { useProjectStore } from '@/store/useProjectStore';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const loadDemoProject = useProjectStore((state: any) => state.loadDemoProject);
  const currentProject = useProjectStore((state: any) => state.currentProject);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  const handleUploadClick = () => {
    setShowUpload(true);
  };

  const handleDemoClick = async () => {
    await loadDemoProject();
  };

  const handleUploadComplete = () => {
    setShowUpload(false);
  };

  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem('knoux-splash-seen');
    if (hasSeenSplash) {
      setShowSplash(false);
    } else {
      sessionStorage.setItem('knoux-splash-seen', 'true');
    }
  }, []);

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            showUpload ? (
              <div className="min-h-screen bg-black flex items-center justify-center p-4">
                <div className="w-full max-w-2xl">
                  <button
                    onClick={() => setShowUpload(false)}
                    className="mb-4 text-gray-400 hover:text-white flex items-center gap-2"
                  >
                    ← العودة
                  </button>
                  <UploadZone
                    onUploadComplete={handleUploadComplete}
                    onDemoClick={handleDemoClick}
                  />
                </div>
              </div>
            ) : currentProject ? (
              <Navigate to={`/project/${currentProject.id}`} replace />
            ) : (
              <LandingPage
                onUploadClick={handleUploadClick}
                onDemoClick={handleDemoClick}
              />
            )
          }
        />
        
        <Route path="/project/:projectId" element={<Dashboard />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
