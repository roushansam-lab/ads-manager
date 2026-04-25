'use client'
import Topbar from '@/components/dashboard/Topbar'
import { useState } from 'react'
import { Save, Eye, EyeOff, CheckCircle2, ExternalLink } from 'lucide-react'

export default function SettingsPage() {
  const [show, setShow] = useState(false)
  const [saved, setSaved] = useState(false)
  const [vals, setVals] = useState({
    META_APP_ID: '',
    META_ACCESS_TOKEN: '',
    META_AD_ACCOUNT_ID: '',
    META_PIXEL_ID: '',
    META_API_VERSION: 'v20.0',
  })

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const SETUP_STEPS = [
    { step: 1, label: 'Create Meta App', href: 'https://developers.facebook.com/apps/', desc: 'Go to Meta for Developers and create a new Business app' },
    { step: 2, label: 'Get Access Token', href: 'https://developers.facebook.com/tools/explorer/', desc: 'Use Graph API Explorer to generate a long-lived token with ads_management + ads_read permissions' },
    { step: 3, label: 'Find Ad Account ID', href: 'https://business.facebook.com/', desc: 'Business Settings → Ad Accounts → copy the ID (format: act_XXXXXXXXXX)' },
    { step: 4, label: 'Get Pixel ID', href: 'https://business.facebook.com/events_manager', desc: 'Events Manager → your pixel → copy the Pixel ID' },
    { step: 5, label: 'Paste below & save', href: '#', desc: 'Add all credentials below. Restart the dev server after saving to .env.local' },
  ]

  return (
    <>
      <Topbar title="Settings & API Setup" />
      <div className="p-6 max-w-3xl animate-fade-in">
        {/* Setup guide */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5 mb-6">
          <h2 className="text-sm font-semibold text-ink-primary mb-4">Meta API Setup Guide</h2>
          <div className="space-y-3">
            {SETUP_STEPS.map(s => (
              <div key={s.step} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">{s.step}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-ink-primary">{s.label}</p>
                    {s.href !== '#' && (
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:text-brand-600">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Credentials form */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-ink-primary">API Credentials</h2>
            <button onClick={() => setShow(s => !s)} className="flex items-center gap-1.5 text-xs text-ink-tertiary hover:text-ink-secondary">
              {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="text-xs text-ink-secondary bg-warning-light border border-warning/20 rounded-lg p-3 mb-4">
            These values go into your <code className="font-mono">.env.local</code> file in the project root. Restart the dev server after editing.
          </p>
          <div className="space-y-4">
            {Object.entries(vals).map(([key, val]) => (
              <div key={key}>
                <label className="text-xs font-medium text-ink-secondary block mb-1 font-mono">{key}</label>
                <input
                  type={show ? 'text' : 'password'}
                  value={val} onChange={e => setVals(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={key === 'META_AD_ACCOUNT_ID' ? 'act_XXXXXXXXXX' : key === 'META_API_VERSION' ? 'v20.0' : ''}
                  className="w-full px-3 py-2 text-sm font-mono border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 bg-surface-1"
                />
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3">
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors">
              {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Copied to clipboard' : 'Copy .env.local snippet'}
            </button>
          </div>
        </div>

        {/* Permissions checklist */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <h2 className="text-sm font-semibold text-ink-primary mb-4">Required Meta Permissions</h2>
          <div className="space-y-2">
            {[
              { perm: 'ads_management', desc: 'Create, edit, delete campaigns, ad sets, and ads' },
              { perm: 'ads_read', desc: 'Read campaign performance and insights data' },
              { perm: 'business_management', desc: 'Access Business Manager account data' },
              { perm: 'pages_read_engagement', desc: 'Required for some creative operations' },
            ].map(p => (
              <div key={p.perm} className="flex items-start gap-2.5 py-2 border-b border-surface-2 last:border-0">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <div>
                  <code className="text-xs font-mono font-medium text-ink-primary">{p.perm}</code>
                  <p className="text-xs text-ink-secondary mt-0.5">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
