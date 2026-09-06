import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import { SBHNotice } from '@/components/SBHNotice';
import { CustomNotice } from '@/components/CustomNotice';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hostel Kitchen | Midnight Kitchen',
  description: 'Good Food. Great Vibes. / Late Nights. Big Bites.',
};

export const revalidate = 60; // Revalidate layout every 60 seconds

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: settings } = await supabase.from('settings').select('*').single();

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} min-h-screen flex flex-col antialiased transition-colors duration-500`}>
        <Providers initialSettings={settings}>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
          <CustomNotice />
          <SBHNotice />
        </Providers>
      </body>
    </html>
  );
}
