'use client'

export default function CadPage() {
  return (
    <div>
      <h2 style={{ fontSize: 26, marginBottom: 8 }}>
        CAD Files
      </h2>

      <p style={{ color: '#64748b', marginBottom: 24 }}>
        Admin yahan CAD files upload, replace ya delete karega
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
        Upload CAD File
        <input
          type="file"
          accept=".dwg,.dxf"
          hidden
        />
      </label>
    </div>
  )
}
