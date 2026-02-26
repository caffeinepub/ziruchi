import { ReactNode } from 'react';
import Header from './Header';
import BottomNav from './BottomNav';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-luxury-black flex flex-col max-w-md mx-auto relative">
      <Header />
      <main className="flex-1 main-content">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
