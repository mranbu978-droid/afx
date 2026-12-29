import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastViewport } from './components/common/Toast';
import { StellarXLogo } from './components/common/StellarXLogo';
import { PortalShell } from './components/navigation/PortalShell';
import { LandingPage } from './pages/landing/LandingPage';
import { LampAuthPage } from './pages/auth/LampAuthPage';
import { AdminSetupPage } from './pages/auth/AdminSetupPage';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { PythonLearningPage } from './pages/student/PythonLearningPage';
import { PracticePage } from './pages/student/PracticePage';
import { ProfilePage } from './pages/student/ProfilePage';
import {
  AchievementsPage,
  CommunityPage,
  LeaderboardPage,
} from './pages/student/AchievementsLeaderboardCommunity';
import {
  CoursesPage,
  GoalsPlannerPage,
  NotificationsCenterPage,
  ProgressAndLibraryPage,
  SettingsPage,
  SupportPage,
} from './pages/student/ProductivitySupportSettings';
import { AdminPortal } from './pages/admin/AdminPortal';
import { MentorPortal } from './pages/mentor/MentorPortal';

function SplashIntro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1100);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[150] bg-[#08090D] flex flex-col items-center justify-center gap-5 cursor-pointer"
      onClick={onDone}
    >
      <div className="animate-[pulse_1.4s_ease-in-out_infinite]">
        <StellarXLogo size="lg" />
      </div>
      <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#ffd36a]/85">
        Code. Learn. Grow.
      </p>
      <button
        type="button"
        onClick={onDone}
        className="mt-4 text-[11px] font-mono text-[#7c83a0] hover:text-white cursor-pointer"
      >
        Skip
      </button>
    </div>
  );
}

function AppRouter() {
  const { authReady, bootstrapChecked, bootstrapInitialized, profile, activeView, navigate, reducedMotion } = useAuth();
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('sx_splash_seen') && !window.location.hash;
  });

  const finishSplash = () => {
    sessionStorage.setItem('sx_splash_seen', '1');
    setShowSplash(false);
  };

  if (showSplash && !reducedMotion) {
    return <SplashIntro onDone={finishSplash} />;
  }

  if (!authReady || !bootstrapChecked) {
    return (
      <div className="min-h-screen bg-[#08090D] flex flex-col items-center justify-center gap-4">
        <StellarXLogo size="md" />
        <p className="text-xs font-mono text-[#8f98b8]">Connecting to StellarX...</p>
      </div>
    );
  }

  // Public / Auth views
  if (activeView === 'landing') return <LandingPage />;
  if (activeView === 'admin_setup') {
    return bootstrapInitialized ? <LampAuthPage mode="login" /> : <AdminSetupPage />;
  }
  if (activeView === 'login') return <LampAuthPage mode="login" />;
  if (activeView === 'signup') return <LampAuthPage mode="signup" />;
  if (activeView === 'forgot') return <LampAuthPage mode="forgot" />;

  // Require auth for all portal views
  if (!profile) {
    return bootstrapInitialized ? <LampAuthPage mode="login" /> : <AdminSetupPage />;
  }

  // Strict role-based frontend route guards (backed by Firestore rules)
  if (activeView.startsWith('admin_') && profile.role !== 'admin') {
    return (
      <PortalShell>
        <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-white">Access Restricted</h2>
          <p className="text-sm text-[#a6adc8]">This area requires administrator permissions.</p>
          <button
            type="button"
            onClick={() => navigate(profile.role === 'mentor' ? 'mentor_overview' : 'dashboard')}
            className="stellar-btn-primary px-4 py-2 rounded-xl text-sm cursor-pointer"
          >
            Return to Your Portal
          </button>
        </div>
      </PortalShell>
    );
  }

  if (activeView.startsWith('mentor_') && profile.role !== 'mentor' && profile.role !== 'admin') {
    return (
      <PortalShell>
        <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-white">Access Restricted</h2>
          <p className="text-sm text-[#a6adc8]">This area is reserved for authorized mentors.</p>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="stellar-btn-primary px-4 py-2 rounded-xl text-sm cursor-pointer"
          >
            Go to Student Dashboard
          </button>
        </div>
      </PortalShell>
    );
  }

  const renderContent = () => {
    if (activeView.startsWith('admin_')) return <AdminPortal view={activeView} />;
    if (activeView.startsWith('mentor_')) return <MentorPortal view={activeView} />;

    // Admin is an operations role, not a student — never render student learning/course views.
    if (profile.role === 'admin') {
      const adminAllowedSelfViews = new Set(['profile', 'edit_profile', 'security', 'notifications']);
      if (!adminAllowedSelfViews.has(activeView)) {
        return <AdminPortal view="admin_overview" />;
      }
    }

    switch (activeView) {
      case 'dashboard':
        return <StudentDashboard />;
      case 'courses':
        return <CoursesPage />;
      case 'learn':
        return <PythonLearningPage />;
      case 'practice':
        return <PracticePage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'leaderboard':
        return <LeaderboardPage />;
      case 'community':
        return <CommunityPage />;
      case 'progress':
        return <ProgressAndLibraryPage mode="progress" />;
      case 'saved_lessons':
        return <ProgressAndLibraryPage mode="saved" />;
      case 'history':
        return <ProgressAndLibraryPage mode="history" />;
      case 'certificates':
        return <ProgressAndLibraryPage mode="certificates" />;
      case 'goals':
        return <GoalsPlannerPage heading="Daily Goals" />;
      case 'planner':
        return <GoalsPlannerPage heading="Study Planner" />;
      case 'calendar':
        return <GoalsPlannerPage heading="Learning Calendar" />;
      case 'reminders':
        return <GoalsPlannerPage heading="Study Reminders" />;
      case 'notifications':
        return <NotificationsCenterPage />;
      case 'help':
        return <SupportPage mode="help" />;
      case 'report':
        return <SupportPage mode="report" />;
      case 'contact':
        return <SupportPage mode="contact" />;
      case 'profile':
        return <ProfilePage startEditing={false} />;
      case 'edit_profile':
        return <ProfilePage startEditing={true} />;
      case 'settings':
        return <SettingsPage section="settings" />;
      case 'security':
        return <SettingsPage section="security" />;
      case 'appearance':
        return <SettingsPage section="appearance" />;
      case 'sound':
        return <SettingsPage section="sound" />;
      case 'privacy':
        return <SettingsPage section="privacy" />;
      case 'about':
        return <SettingsPage section="about" />;
      default:
        return <StudentDashboard />;
    }
  };

  return <PortalShell>{renderContent()}</PortalShell>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
        <ToastViewport />
      </AuthProvider>
    </ErrorBoundary>
  );
}
