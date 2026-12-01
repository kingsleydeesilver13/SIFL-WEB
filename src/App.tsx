import React, { useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FloatingActions } from './components/FloatingActions';
import { FloatingNewsTicker } from './components/FloatingNewsTicker';
import { JambUpdatesModal } from './components/JambUpdatesModal';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RouterProvider, useRouter } from './lib/router';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { InnovationLabPage } from './pages/InnovationLabPage';
import { MockExamPage } from './pages/MockExamPage';
import { ParentCheckPage } from './pages/ParentCheckPage';
import {
  CertificatesPage,
  PaymentsDormantPage,
  SupportPage,
  VirtualClassPage,
} from './pages/PortalExtrasPages';
import { PracticeSpacePage } from './pages/PracticeSpacePage';
import { PutmePage } from './pages/PutmePage';
import { SiflLibraryPage } from './pages/SiflLibraryPage';
import { StoreHostelsPage } from './pages/StoreHostelsPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TutorDashboard } from './pages/TutorDashboard';

const PUBLIC_MODAL_ROUTES = new Set(['/', '/store', '/hostels', '/news-hub', '/innovation-lab', '/library', '/materials', '/putme']);

function AppRoutes() {
  const { path } = useRouter();
  const { pendingOnboarding } = useAuth();
  const [visitPopupDismissed, setVisitPopupDismissed] = useState(false);
  const [manualPopupOpen, setManualPopupOpen] = useState(false);

  const shouldAutoShowJambModal =
    !pendingOnboarding && !visitPopupDismissed && PUBLIC_MODAL_ROUTES.has(path);
  const isJambModalOpen = manualPopupOpen || shouldAutoShowJambModal;

  const closeJambModal = () => {
    setVisitPopupDismissed(true);
    setManualPopupOpen(false);
  };

  const renderPage = () => {
    if (pendingOnboarding) {
      return <AuthPage initialMode="login" />;
    }
    switch (path) {
      case '/':
        return <HomePage />;
      case '/store':
      case '/hostels':
        return <StoreHostelsPage />;
      case '/news-hub':
      case '/innovation-lab':
        return <InnovationLabPage />;
      case '/parent-check':
        return <ParentCheckPage />;
      case '/login':
        return <AuthPage initialMode="login" />;
      case '/signup':
        return <AuthPage initialMode="signup" />;
      case '/forgot-password':
        return <AuthPage initialMode="forgot" />;
      case '/dashboard':
        return <StudentDashboard />;
      case '/practice':
        return <PracticeSpacePage />;
      case '/putme':
        return <PutmePage />;
      case '/mock':
        return <MockExamPage />;
      case '/tutor':
        return <TutorDashboard />;
      case '/admin':
        return <AdminDashboard initialTab="overview" />;
      case '/primary-admin/add-student':
        return <AdminDashboard initialTab="add-student" />;
      case '/virtual-class':
        return <VirtualClassPage />;
      case '/library':
      case '/materials':
        return <SiflLibraryPage />;
      case '/certificates':
        return <CertificatesPage />;
      case '/support':
        return <SupportPage />;
      case '/payments':
        return <PaymentsDormantPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0F13] text-[#F5F5F7]">
      <Navbar />
      <FloatingNewsTicker onOpenJambUpdates={() => setManualPopupOpen(true)} />
      <OfflineIndicator />
      <main>{renderPage()}</main>
      <JambUpdatesModal open={isJambModalOpen} onClose={closeJambModal} />
      <CartDrawer />
      <FloatingActions />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppRoutes />
      </RouterProvider>
    </AuthProvider>
  );
}
