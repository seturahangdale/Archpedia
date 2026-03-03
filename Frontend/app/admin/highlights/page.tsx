'use client'
import Link from 'next/link'

const Card = ({ href, title, desc, icon }: any) => (
  <Link
    href={href}
    style={{
      background: '#fff',
      padding: 30,
      borderRadius: 20,
      boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
      textDecoration: 'none',
      color: '#0f172a',
      transition: '0.3s',
    }}
  >
    <div style={{ fontSize: 36 }}>{icon}</div>
    <h3 style={{ marginTop: 10 }}>{title}</h3>
    <p style={{ color: '#64748b' }}>{desc}</p>
  </Link>
)

export default function AdminHighlights() {
  return (
    <div>
      <h1 style={{ fontSize: 32, marginBottom: 30 }}>Highlights Manager</h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 30,
        }}
      >
        <Card
          href="/admin/highlights/featured"
          title="Featured Projects"
          desc="Manage homepage featured projects"
          icon="⭐"
        />
        <Card
          href="/admin/highlights/trending"
          title="Trending Designs"
          desc="Manage trending section"
          icon="🔥"
        />
        <Card
          href="/admin/highlights/loved"
          title="Most Loved Plans"
          desc="Manage loved floor plans"
          icon="❤️"
        />
        <Card
          href="/admin/highlights/interior"
          title="Interior by Room"
          desc="Manage interior sections"
          icon="🛋️"
        />
      </div>
    </div>
  )
}
