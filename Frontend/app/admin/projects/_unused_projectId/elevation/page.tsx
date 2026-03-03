'use client'

export default function ElevationPage() {
  return (
    <div>
      <h2 style={{ fontSize: 26, marginBottom: 8 }}>Elevation Images</h2>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        Front / side / rear elevation images manage karega admin
      </p>

      <label
        style={{
          display: 'inline-block',
          padding: '12px 20px',
          background: '#16a34a',
          color: '#fff',
          borderRadius: 10,
          cursor: 'pointer',
          fontWeight: 600,
        }}
      >
        Upload Elevation Image
        <input type="file" accept="image/*" hidden />
      </label>
    </div>
  )
}


