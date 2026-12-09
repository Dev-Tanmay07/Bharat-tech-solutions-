import { lazy, Suspense } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { RouterProvider, useRouter } from './lib/router';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { LaptopsPage } from './pages/LaptopsPage';
import { LaptopDetailPage } from './pages/LaptopDetailPage';
import { AccessoriesPage } from './pages/AccessoriesPage';
import { AccessoryDetailPage } from './pages/AccessoryDetailPage';
import { RepairPage } from './pages/RepairPage';
import { RentPage } from './pages/RentPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage, type LegalPageKey } from './pages/LegalPage';
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function RouteSwitch() {
  const { pathname } = useRouter();
  const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  if (cleanPath === '/admin') {
    return (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    );
  }

  let pageContent: React.ReactNode;

  if (cleanPath === '/') {
    pageContent = <HomePage />;
  } else if (cleanPath === '/laptops') {
    pageContent = <LaptopsPage />;
  } else if (cleanPath.startsWith('/laptops/brand/')) {
    const brandSlug = cleanPath.replace('/laptops/brand/', '');
    pageContent = <LaptopsPage brandSlugParam={brandSlug} />;
  } else if (cleanPath.startsWith('/laptops/category/')) {
    const categorySlug = cleanPath.replace('/laptops/category/', '');
    pageContent = <LaptopsPage categorySlugParam={categorySlug} />;
  } else if (cleanPath.startsWith('/laptops/')) {
    const slug = cleanPath.replace('/laptops/', '');
    pageContent = <LaptopDetailPage slug={slug} />;
  } else if (cleanPath === '/accessories') {
    pageContent = <AccessoriesPage />;
  } else if (cleanPath.startsWith('/accessories/')) {
    const slug = cleanPath.replace('/accessories/', '');
    pageContent = <AccessoryDetailPage slug={slug} />;
  } else if (cleanPath === '/repair') {
    pageContent = <RepairPage />;
  } else if (cleanPath === '/rent') {
    pageContent = <RentPage />;
  } else if (cleanPath === '/about') {
    pageContent = <AboutPage />;
  } else if (cleanPath === '/contact') {
    pageContent = <ContactPage />;
  } else if (
    cleanPath === '/privacy-policy' ||
    cleanPath === '/terms-and-conditions' ||
    cleanPath === '/warranty-policy' ||
    cleanPath === '/return-and-refund-policy' ||
    cleanPath === '/shipping-policy' ||
    cleanPath === '/faq'
  ) {
    const key = cleanPath.slice(1) as LegalPageKey;
    pageContent = <LegalPage pageKey={key} />;
  } else {
    pageContent = <HomePage />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <motion.main
        key={cleanPath}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        {pageContent}
      </motion.main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <StoreProvider>
          <RouteSwitch />
          <ToastContainer />
        </StoreProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
