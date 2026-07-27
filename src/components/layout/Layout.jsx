// src/components/layout/Layout.jsx

import { Outlet } from 'react-router-dom';

import AnnouncementBar from './AnnouncementBar.jsx';
import Navbar from './Navbar.jsx';
import MobileMenu from './MobileMenu.jsx';
import Footer from './Footer.jsx';
import ScrollTop from '../shared/ScrollTop.jsx';
import WhatsAppButton from '../shared/WhatsAppButton.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import BuyNowModal from '../checkout/BuyNowModal.jsx';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-white transition-colors duration-300 dark:bg-[#0b0b0f]">
      <AnnouncementBar />
      <Navbar />
      <MobileMenu />
      <CartDrawer />
      <BuyNowModal />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <ScrollTop />
      <WhatsAppButton />
    </div>
  );
}

export default Layout;