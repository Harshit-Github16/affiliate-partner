import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './globals.css';
import AppProviders from '@/components/providers/AppProviders';
import GsapMotionProvider from '@/components/providers/GsapMotionProvider';

export const metadata = {
  title: 'GrowPartner — Affiliate & Influencer Partnership Platform',
  description: 'Multi-tenant affiliate and influencer partnership management SaaS platform.',
  icons: { icon: [{ url: '/brand/favicon.png?v=2', type: 'image/png', sizes: '64x64' }] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans min-h-screen">
        <AppProviders>
          <GsapMotionProvider>{children}</GsapMotionProvider>
        </AppProviders>
      </body>
    </html>
  );
}
