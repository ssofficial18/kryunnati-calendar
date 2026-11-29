import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { SidebarContent } from '@/components/layout/sidebar';
import { ThemeApplier } from '@/components/layout/theme-applier';
import { Toaster } from '@/components/ui/toaster';
import { ReminderManager } from '@/components/events/reminder-manager';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'KRYUNNATI Calendar',
  description: 'Schedule your days, track your goals, and stay focused.',
  openGraph: {
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased">
        <ThemeApplier />
        <ReminderManager />
        <div className="flex min-h-screen">
          <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r bg-card lg:block">
            <SidebarContent />
          </aside>
          <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
            <Header />
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
