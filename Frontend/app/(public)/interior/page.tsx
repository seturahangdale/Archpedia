'use client'
import Grid from '../featured/page'

export default function InteriorPage() {
  return (
    <div style={{ padding: '40px 60px' }}>
      <h1 style={{ fontSize: 32 }}>🛋 Interior Design by Room</h1>
      <p style={{ color: '#64748b', marginBottom: 30 }}>
        Interior concepts curated by professionals
      </p>

      <Grid
        projects={[
          {
            id: 4,
            title: 'Modern Living Room',
            image:
              'https://images.unsplash.com/photo-1600585154154-7122b9f0d4c1?w=800',
          },
        ]}
      />
    </div>
  )
}
