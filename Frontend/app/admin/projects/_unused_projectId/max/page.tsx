'use client'

export default function MaxPage() {
  return (
    <div>
      <h2 style={{ fontSize: 26, marginBottom: 8 }}>MAX Files</h2>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        Admin yahan 3Ds MAX files upload, replace ya delete karega
      </p>

      <label
        style={{
          display: 'inline-block',
          padding: '12px 20px',
          background: '#2563eb',
          color: '#fff',
          borderRadius: 10,
          cursor: 'pointer',
          fontWeight: 600,
        }}
      >
        Upload MAX File
        <input type="file" hidden />
      </label>
    </div>
  )
}

