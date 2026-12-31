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
import { LeisurePage } from './pages/LeisurePage';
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
        fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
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
            {route === 'leisure' && <LeisurePage onNavigate={navigate} onStartFinancing={handleStartFinancing} />}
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

          <a href="https://wa.me/2349066260723?text=Hello%20Teslim%20Cosanostra%20Consult%2C%20I%20have%20an%20inquiry." target="_blank" rel="noopener noreferrer" aria-label="Chat with Teslim Cosanostra Consult on WhatsApp" title="WhatsApp for inquiries" className="fixed bottom-5 right-5 z-[60] flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] ring-2 ring-white/20 hover:scale-105 hover:bg-[#20bd5a] transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50">
            <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current" aria-hidden="true"><path d="M16.02 3C8.86 3 3.04 8.78 3.04 15.9c0 2.28.6 4.5 1.73 6.46L3 29l6.83-1.78a13.1 13.1 0 0 0 6.18 1.55h.01c7.16 0 12.98-5.79 12.98-12.9C29 8.75 23.18 3 16.02 3zm0 23.58a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-4.05 1.06 1.08-3.93-.26-.41a10.6 10.6 0 0 1-1.64-5.66c0-5.88 4.83-10.67 10.77-10.67 5.93 0 10.76 4.79 10.76 10.67 0 5.89-4.83 10.68-10.76 10.68zm5.9-7.99c-.32-.16-1.9-.93-2.2-1.04-.3-.11-.52-.16-.74.16-.22.32-.84 1.04-1.03 1.25-.19.21-.38.24-.7.08-.32-.16-1.35-.49-2.57-1.55-.95-.82-1.6-1.83-1.79-2.15-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.87.41-.3.32-1.14 1.11-1.14 2.7s1.17 3.13 1.33 3.35c.16.22 2.3 3.5 5.57 4.9.78.33 1.39.53 1.86.68.78.25 1.49.22 2.05.13.63-.1 1.9-.78 2.17-1.54.27-.76.27-1.41.19-1.54-.08-.13-.3-.21-.62-.37z"/></svg>
          </a>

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
