import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Nagpur Smart Civic-Pulse | AI-Powered Urban Grievance Portal',
  description: 'Report. Track. Improve Nagpur. AI-powered municipal grievance redressal system for Nagpur Municipal Corporation & Wanadongri.',
  keywords: ['Nagpur', 'Wanadongri', 'Smart City', 'Civic Grievance', 'Potholes', 'NMC', 'Municipal Corporation', 'AI Urban Intelligence'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
