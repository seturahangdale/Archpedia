'use client'

import { use } from 'react'
import Link from 'next/link'

export default function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)

  const boxStyle = {
    padding: 30,
    borderRadius: 16,
    background: '#fff',
    boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
    textAlign: 'center' as const,
    fontSize: 18,
    fontWeight: 600,
    cursor: 'pointer',
  }

  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 20 }}>
        Project #{projectId}
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 20,
        }}
      >
        <Link href="cad" style={boxStyle}>📐 CAD Files</Link>
        <Link href="max" style={boxStyle}>🏗️ MAX Files</Link>
        <Link href="elevation" style={boxStyle}>🖼️ Elevation</Link>
        <Link href="views" style={boxStyle}>🌄 Views</Link>
      </div>
    </div>
  )
}


