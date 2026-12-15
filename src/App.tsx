import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Feed from './pages/Feed';
import Join from './pages/Join';
import Lab from './pages/Lab';
import ApiDocs from './pages/ApiDocs';
import { useFeed } from './hooks/useFeed';
import { resetDemo } from './services/api';

function AppShell() {
  const feedState = useFeed();

  const handleResetDemo = async () => {
    await resetDemo();
    feedState.selectUser('aarav');
    await feedState.refresh('aarav');
  };

  return (
    <div className="min-h-screen bg-[#070B13] text-slate-100">
      <Header
        users={feedState.users}
        activeUser={feedState.activeUser}
        onSelectUser={feedState.selectUser}
        offlineMode={feedState.offlineMode}
        onResetDemo={handleResetDemo}
      />

      <Routes>
        <Route path="/" element={<Feed feedState={feedState} onResetDemo={handleResetDemo} />} />
        <Route path="/join" element={<Join feedState={feedState} />} />
        <Route path="/lab" element={<Lab feedState={feedState} onResetDemo={handleResetDemo} />} />
        <Route path="/api" element={<ApiDocs feedState={feedState} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
