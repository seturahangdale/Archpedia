'use client'
import { useState } from 'react'

export default function FeaturedManager() {
  const [items, setItems] = useState([
    { id: 1, name: 'Project 1' },
    { id: 2, name: 'Project 2' },
  ])

  return (
    <div>
      <h2 style={{ fontSize: 28, marginBottom: 10 }}>
        ❤️ Most Loved Floor Plans
      </h2>
      <p style={{ color: '#64748b', marginBottom: 30 }}>
        Control which projects appear as Featured on user website
      </p>

      <button
        onClick={() =>
          setItems([...items, { id: Date.now(), name: 'New Project' }])
        }
        style={{
          marginBottom: 20,
          padding: '10px 18px',
          borderRadius: 10,
          background: '#2563eb',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        ➕ Add Project
      </button>

      <div style={{ display: 'grid', gap: 15 }}>
        {items.map(item => (
          <div
            key={item.id}
            style={{
              background: '#fff',
              padding: 20,
              borderRadius: 14,
              boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{item.name}</span>

            <div style={{ display: 'flex', gap: 10 }}>
              <input type="file" />
              <button
                onClick={() =>
                  setItems(items.filter(i => i.id !== item.id))
                }
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
