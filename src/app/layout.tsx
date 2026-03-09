import { Outfit } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata = {
  title: 'SuperGestão - Inventário & Finanças',
  description: 'Sistema completo de gestão de estoque e análise financeira para supermercados',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={outfit.className}>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <header className="topbar">
              <div className="user-info">
                <span>Administrador</span>
                <div className="avatar">A</div>
              </div>
            </header>
            <div className="content-wrapper animate-fade-in">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
