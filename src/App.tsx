import React, { useState, useEffect } from 'react';
import { UserProfile, Resource, Booking, Incident } from './types';
import { storage } from './lib/storage';

// Common Components
import { JudgeQuickBar } from './components/common/JudgeQuickBar';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

// Views
import { LandingPage } from './components/landing/LandingPage';
import { ExploreResources } from './components/explore/ExploreResources';

// Dashboards
import { UserDashboard } from './components/dashboard/UserDashboard';
import { OwnerDashboard } from './components/dashboard/OwnerDashboard';
import { ManagerDashboard } from './components/dashboard/ManagerDashboard';
import { AdminDashboard } from './components/dashboard/AdminDashboard';

// Modals
import { BookingRequestModal } from './components/booking/BookingRequestModal';
import { DigitalEquipmentPassportModal } from './components/passport/DigitalEquipmentPassportModal';
import { CheckInOutModal } from './components/checkin/CheckInOutModal';
import { AIAssistantDrawer } from './components/ai/AIAssistantDrawer';
import { AuditLogViewerModal } from './components/audit/AuditLogViewerModal';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(storage.getCurrentUser());
  const [currentView, setCurrentView] = useState<'landing' | 'explore' | 'dashboard'>('landing');

  // Application Data States
  const [resources, setResources] = useState<Resource[]>(storage.getResources());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [incidents, setIncidents] = useState<Incident[]>(storage.getIncidents());

  // Modal Controllers
  const [selectedBookingResource, setSelectedBookingResource] = useState<Resource | null>(null);
  const [selectedPassportResource, setSelectedPassportResource] = useState<Resource | null>(null);
  const [checkInOutTarget, setCheckInOutTarget] = useState<{ booking: Booking; mode: 'checkin' | 'checkout' } | null>(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Sync state with storage
  const refreshState = () => {
    setResources([...storage.getResources()]);
    setBookings([...storage.getBookings()]);
    setIncidents([...storage.getIncidents()]);
    setCurrentUser({ ...storage.getCurrentUser() });
  };

  useEffect(() => {
    refreshState();
  }, []);

  const handleUserChange = (user: UserProfile) => {
    setCurrentUser(user);
    refreshState();
  };

  const handleOpenRequestAccess = (resource: Resource) => {
    setSelectedBookingResource(resource);
  };

  const handleOpenPassport = (resource: Resource) => {
    setSelectedPassportResource(resource);
  };

  const handleOpenCheckInOut = (booking: Booking, mode: 'checkin' | 'checkout') => {
    setCheckInOutTarget({ booking, mode });
  };

  const handleOpenCreateResource = () => {
    // If not already owner, auto-switch persona to owner to allow creating resource smoothly!
    if (currentUser.role !== 'owner' && currentUser.role !== 'admin' && currentUser.role !== 'manager') {
      const ownerUser = storage.switchPersona('owner');
      setCurrentUser(ownerUser);
    }
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 1. Hackathon Judge Quick Action Bar */}
      <JudgeQuickBar
        currentUser={currentUser}
        onUserChange={handleUserChange}
        onOpenAI={() => setAiDrawerOpen(true)}
        onNavigate={(view) => setCurrentView(view as any)}
      />

      {/* 2. Main Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view as any)}
        onOpenCreateResource={handleOpenCreateResource}
        onOpenAI={() => setAiDrawerOpen(true)}
        onOpenAudit={() => setAuditModalOpen(true)}
      />

      {/* 3. Primary View Routing */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            resources={resources}
            currentUser={currentUser}
            onNavigate={(view) => setCurrentView(view as any)}
            onRequestAccess={handleOpenRequestAccess}
            onOpenPassport={handleOpenPassport}
            onOpenCreateResource={handleOpenCreateResource}
            onOpenAI={() => setAiDrawerOpen(true)}
          />
        )}

        {currentView === 'explore' && (
          <ExploreResources
            resources={resources}
            currentUser={currentUser}
            onRequestAccess={handleOpenRequestAccess}
            onOpenPassport={handleOpenPassport}
            onOpenAI={() => setAiDrawerOpen(true)}
          />
        )}

        {currentView === 'dashboard' && (
          <>
            {currentUser.role === 'user' && (
              <UserDashboard
                currentUser={currentUser}
                bookings={bookings}
                onOpenCheckInOut={handleOpenCheckInOut}
                onOpenPassport={handleOpenPassport}
                onNavigate={(view) => setCurrentView(view as any)}
              />
            )}

            {currentUser.role === 'owner' && (
              <OwnerDashboard
                currentUser={currentUser}
                resources={resources}
                bookings={bookings}
                onOpenPassport={handleOpenPassport}
                onRefresh={refreshState}
              />
            )}

            {currentUser.role === 'manager' && (
              <ManagerDashboard
                currentUser={currentUser}
                incidents={incidents}
                onRefresh={refreshState}
              />
            )}

            {currentUser.role === 'admin' && (
              <AdminDashboard
                currentUser={currentUser}
                resources={resources}
                bookings={bookings}
                incidents={incidents}
                onOpenAudit={() => setAuditModalOpen(true)}
              />
            )}
          </>
        )}
      </main>

      {/* 4. Global Modals */}
      {selectedBookingResource && (
        <BookingRequestModal
          resource={selectedBookingResource}
          currentUser={currentUser}
          onClose={() => setSelectedBookingResource(null)}
          onBookingCreated={refreshState}
          onUserUpdated={handleUserChange}
        />
      )}

      {selectedPassportResource && (
        <DigitalEquipmentPassportModal
          resource={selectedPassportResource}
          onClose={() => setSelectedPassportResource(null)}
        />
      )}

      {checkInOutTarget && (
        <CheckInOutModal
          booking={checkInOutTarget.booking}
          mode={checkInOutTarget.mode}
          onClose={() => setCheckInOutTarget(null)}
          onSuccess={refreshState}
        />
      )}

      <AIAssistantDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        resources={resources}
        currentUser={currentUser}
        onRequestAccess={handleOpenRequestAccess}
      />

      <AuditLogViewerModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
      />

      {/* 5. Footer */}
      <Footer
        onNavigate={(view) => setCurrentView(view as any)}
        onOpenAudit={() => setAuditModalOpen(true)}
      />
    </div>
  );
};

