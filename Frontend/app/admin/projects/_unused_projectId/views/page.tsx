'use client'

export default function ViewsPage() {
  return (
    <div>
      <h2 style={{ fontSize: 26, marginBottom: 8 }}>Project Views</h2>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        Site views, renders aur walkthrough images yahan upload hongi
      </p>

      <label
        style={{
          display: 'inline-block',
          padding: '12px 20px',
          background: '#9333ea',
          color: '#fff',
          borderRadius: 10,
          cursor: 'pointer',
          fontWeight: 600,
        }}
      >
        Upload View
        <input type="file" accept="image/*" hidden />
      </label>
    </div>
  )
}


