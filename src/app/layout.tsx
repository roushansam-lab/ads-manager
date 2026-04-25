import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/dashboard/Sidebar'
import ToastContainer from '@/components/ui/Toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata: Metadata = {
  title: 'MetaAds Manager — Dropshipping Command Center',
  description: 'Production Meta Ads management for dropshipping. Scale winners, kill losers, automate rules.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans bg-surface-1 text-ink-primary antialiased`}>
        <Sidebar />
        <div className="transition-all duration-300 min-h-screen" id="main-content"
          style={{ marginLeft: 'var(--sidebar-width, 224px)' }}>
          {children}
        </div>
        <ToastContainer />
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            function updateMargin() {
              const sidebar = document.querySelector('aside');
              if (sidebar) {
                document.getElementById('main-content').style.marginLeft = sidebar.offsetWidth + 'px';
              }
            }
            const obs = new MutationObserver(updateMargin);
            obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
            updateMargin();
          })()
        ` }} />
      </body>
    </html>
  )
}
