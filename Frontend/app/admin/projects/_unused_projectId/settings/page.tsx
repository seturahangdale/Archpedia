'use client'

import { useState } from 'react'

export default function ProjectSettingsPage({ params }: any) {
  const [settings, setSettings] = useState({
    featured: false,
    trending: false,
    loved: false,
    interior: false,
  })

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const cardStyle = {
    background: '#fff',
    padding: 24,
    borderRadius: 20,
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
    marginBottom: 20,
  }

  const row = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    fontSize: 16,
    fontWeight: 500,
  }

  return (
    <div>
      <h2 style={{ fontSize: 28, marginBottom: 10 }}>
        Project Settings
      </h2>
      <p style={{ color: '#64748b', marginBottom: 30 }}>
        Control where this project appears on user website
      </p>

      <div style={cardStyle}>
        <div style={row}>
          <span>⭐ Featured Project</span>
          <input
            type="checkbox"
            checked={settings.featured}
            onChange={() => toggle('featured')}
          />
        </div>

        <div style={row}>
          <span>🔥 Trending Design</span>
          <input
            type="checkbox"
            checked={settings.trending}
            onChange={() => toggle('trending')}
          />
        </div>

        <div style={row}>
          <span>❤️ Most Loved Floor Plan</span>
          <input
            type="checkbox"
            checked={settings.loved}
            onChange={() => toggle('loved')}
          />
        </div>

        <div style={row}>
          <span>🛋️ Interior Design by Room</span>
          <input
            type="checkbox"
            checked={settings.interior}
            onChange={() => toggle('interior')}
          />
        </div>

        <button
          style={{
            marginTop: 20,
            padding: '12px 20px',
            background: '#2563eb',
            color: '#fff',
            borderRadius: 10,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
          }}
          onClick={() => {
            alert('Settings saved (demo)')
            console.log('Project Settings:', settings)
          }}
        >
          Save Settings
        </button>
      </div>
    </div>
  )
}
