import React, { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import clsx from 'clsx';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { Container } from './Container';
import { useBreakpoint } from '../../hooks/useBreakpoint';

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const AppShell: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isDesktop } = useBreakpoint();

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Fixed header */}
      <Header onMenuToggle={handleMenuToggle} />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      {/* Main content area — offset by header height and sidebar width on desktop */}
      <div
        className={clsx(
          'flex min-h-screen flex-col pt-14',
          isDesktop && 'pl-60',
        )}
      >
        <main className="flex-1 py-6 sm:py-8">
          <Container>
            <Outlet />
          </Container>
        </main>

        <Footer />
      </div>
    </div>
  );
};

AppShell.displayName = 'AppShell';
