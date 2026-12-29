import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { MotionConfig } from 'framer-motion';
import { auth, db, ensureUserDocuments, testConnection } from './lib/firebase';
import { loadPublicCatalog } from './lib/db';
import { BRIT_PROPERTIES, DEFAULT_CMS_BLOCKS } from './data/catalog';
import { ADMIN_EMAIL, type CmsBlock, type FinancingPrefill, type PropertyItem, type RouteView, type UserProfile } from './types/domain';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { PaymentModal, type PaymentModalRequest } from './components/PaymentModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ConsultingPage } from './pages/ConsultingPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { HighbridgePage } from './pages/HighbridgePage';
import { InsurancePage } from './pages/InsurancePage';
import { TechPage } from './pages/TechPage';
import { FinancingPage } from './pages/FinancingPage';
import { ContactPage } from './pages/ContactPage';
import { PortalPage } from './pages/PortalPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [route, setRoute] = useState<RouteView>(() => (window.history.state?.teslimRoute as RouteView) || 'home');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [financingPrefill, setFinancingPrefill] = useState<FinancingPrefill | null>(null);

  const [properties, setProperties] = useState<PropertyItem[]>(BRIT_PROPERTIES);
  const [cmsBlocks, setCmsBlocks] = useState<Record<string, CmsBlock>>(DEFAULT_CMS_BLOCKS);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const [paymentRequest, setPaymentRequest] = useState<PaymentModalRequest | null>(null);
  const [portalRefreshTick, setPortalRefreshTick] = useState(0);

  const refreshCatalog = useCallback(async () => {
    const data = await loadPublicCatalog();
    setProperties(data.properties);
    setCmsBlocks(data.cmsBlocks);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setIsAdmin(false);
        return;
      }

      await ensureUserDocuments(fbUser);

      let adminFlag = Boolean(
        fbUser.emailVerified && fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
      );
      if (!adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
          adminFlag = adminDoc.exists();
        } catch {
          adminFlag = false;
        }
      }

      setUser({
        uid: fbUser.uid,
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Client',
        email: fbUser.email || '',
        role: adminFlag ? 'admin' : 'customer',
      });
      setIsAdmin(adminFlag);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!window.history.state?.teslimRoute) window.history.replaceState({ ...(window.history.state || {}), teslimRoute: route }, '', window.location.href);
    const handlePopState = (event: PopStateEvent) => {
      const previousRoute = (event.state?.teslimRoute as RouteView) || 'home';
      setRoute(previousRoute);
      setSelectedPropertyId(event.state?.selectedPropertyId || null);
      setFinancingPrefill(event.state?.financingPrefill || null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigate(target: RouteView) {
    window.history.pushState({ ...(window.history.state || {}), teslimRoute: target, selectedPropertyId: target === 'properties' ? selectedPropertyId : null }, '', window.location.href);
    setRoute(target);
    if (target !== 'properties') setSelectedPropertyId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openAuth(reason?: string) {
    setAuthReason(reason);
    setAuthModalOpen(true);
  }

  function handleSelectProperty(propertyId: string) {
    window.history.pushState({ ...(window.history.state || {}), teslimRoute: 'properties', selectedPropertyId: propertyId }, '', window.location.href);
    setSelectedPropertyId(propertyId);
    setRoute('properties');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartFinancing(prefill: FinancingPrefill) {
    window.history.pushState({ ...(window.history.state || {}), teslimRoute: 'financing', financingPrefill: prefill }, '', window.location.href);
    setFinancingPrefill(prefill);
    setRoute('financing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-[#070707] text-[#F6F4EE]">
          <Navbar
            route={route}
            onNavigate={navigate}
            user={user}
            isAdmin={isAdmin}
            onOpenAuth={() => openAuth()}
          />

          <main className="flex-1">
            {route === 'home' && (
              <HomePage
                properties={properties}
                cmsBlocks={cmsBlocks}
                onNavigate={navigate}
                onSelectProperty={handleSelectProperty}
              />
            )}
            {route === 'about' && (
              <AboutPage cmsBlocks={cmsBlocks} onNavigate={navigate} />
            )}
            {route === 'consulting' && <ConsultingPage user={user} />}
            {route === 'properties' && (
              <PropertiesPage
                properties={properties}
                initialSelectedId={selectedPropertyId}
                user={user}
                onRequireAuth={() => openAuth('Sign in to book inspections or reserve Brit Properties plots.')}
                onOpenPayment={(req) => setPaymentRequest(req)}
                onStartFinancing={handleStartFinancing}
              />
            )}
            {route === 'highbridge' && (
              <HighbridgePage
                user={user}
                onRequireAuth={() => openAuth('Sign in to submit Highbridge Group investment applications.')}
                onOpenPayment={(req) => setPaymentRequest(req)}
                onStartFinancing={handleStartFinancing}
              />
            )}
            {route === 'insurance' && (
              <InsurancePage
                user={user}
                onRequireAuth={() => openAuth('Sign in to apply for Heirs Insurance cover.')}
                onOpenPayment={(req) => setPaymentRequest(req)}
              />
            )}
            {route === 'tech' && (
              <TechPage
                user={user}
                onRequireAuth={() => openAuth('Sign in to order Visibyl packages or request a sector quotation.')}
                onOpenPayment={(req) => setPaymentRequest(req)}
                onStartFinancing={handleStartFinancing}
              />
            )}
            {route === 'financing' && (
              <FinancingPage
                user={user}
                prefill={financingPrefill}
                onRequireAuth={() => openAuth('Sign in to submit a BNPL application or create a Pay Small Small plan.')}
                onOpenPayment={(req) => setPaymentRequest(req)}
                onGoPortal={() => navigate('portal')}
              />
            )}
            {route === 'contact' && <ContactPage user={user} />}
            {route === 'portal' && (
              <PortalPage
                user={user}
                isAdmin={isAdmin}
                onRequireAuth={() => openAuth()}
                onNavigate={navigate}
                onOpenPayment={(req) => setPaymentRequest(req)}
                refreshTick={portalRefreshTick}
              />
            )}
            {route === 'admin' && (
              <AdminPage
                user={user}
                isAdmin={isAdmin}
                properties={properties}
                cmsBlocks={cmsBlocks}
                onNavigate={navigate}
                onRefreshCatalog={() => void refreshCatalog()}
              />
            )}
          </main>

          <Footer onNavigate={navigate} isAdmin={isAdmin} />

          <AuthModal
            open={authModalOpen}
            reason={authReason}
            onClose={() => setAuthModalOpen(false)}
          />

          <PaymentModal
            request={paymentRequest}
            user={user}
            onClose={() => setPaymentRequest(null)}
            onRequireAuth={() => openAuth('Sign in to record and complete your payment securely.')}
            onPaymentRecorded={() => setPortalRefreshTick((t) => t + 1)}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
