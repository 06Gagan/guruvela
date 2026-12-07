// src/components/Layout/MainLayout.jsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ChatWidget from '../Chatbot/ChatWidget';
import RouteSEO from '../SEO/RouteSEO';

export default function MainLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50">
      <RouteSEO />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {!isHomePage && <ChatWidget />}
    </div>
  );
}
