import Link from 'next/link'
import { ReactNode } from 'react'

export default function ProjectLayout({
  children,
  params,
}: {
  children: ReactNode
  params: { projectId: string }
}) {
  const { projectId } = params
  const base = `/admin/projects/${projectId}`

  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 20 }}>
        Project #{projectId}
      </h1>

      {/* ===== PROJECT TABS ===== */}
      <div style={tabs.wrapper}>
        <Link href={`${base}/cad`} style={tabs.tab}>
          📐 CAD
        </Link>
        <Link href={`${base}/max`} style={tabs.tab}>
          🧱 MAX
        </Link>
        <Link href={`${base}/elevation`} style={tabs.active}>
          🏗 Elevation
        </Link>
        <Link href={`${base}/views`} style={tabs.tab}>
          👁 Views
        </Link>
        <Link href={`${base}/settings`} style={tabs.tab}>
          ⚙ Settings
        </Link>
      </div>

      <div style={{ marginTop: 30 }}>{children}</div>
    </div>
  )
}

const tabs: any = {
  wrapper: {
    display: 'flex',
    gap: 12,
  },
  tab: {
    padding: '10px 16px',
    borderRadius: 8,
    background: '#e5e7eb',
    textDecoration: 'none',
    color: '#0f172a',
    fontWeight: 600,
  },
  active: {
    padding: '10px 16px',
    borderRadius: 8,
    background: '#2563eb',
    textDecoration: 'none',
    color: '#fff',
    fontWeight: 600,
  },
}

