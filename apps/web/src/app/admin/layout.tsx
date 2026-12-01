import type { Metadata, Viewport } from 'next';
import '../globals.css';
import { ToastProvider } from '@/components/admin/ui';
import { AuthProvider } from '@/lib/admin/auth';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  title: { default: 'Backoffice · Kafe Atsabe', template: '%s · Backoffice' },
  robots: { index: false, follow: false },
  icons: { icon: '/brand/favicon-64.png', apple: '/brand/apple-touch-icon.png' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-script="latin" className={fontVariables}>
      <body className="min-h-screen bg-cream-deep/40 antialiased">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
