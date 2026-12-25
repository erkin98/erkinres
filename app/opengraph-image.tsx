import { ImageResponse } from 'next/og'

import { ROLE } from '@/lib/content'

export const alt = `Erkin Qarayev, ${ROLE}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// The same raised window as on the site. The share image cannot read CSS variables, so the colours are repeated.
const bevel = {
  borderTop: '4px solid #ffffff',
  borderLeft: '4px solid #ffffff',
  borderRight: '4px solid #000000',
  borderBottom: '4px solid #000000',
  background: '#c0c0c0',
}

/** Minimise, maximise, close. */
const BUTTONS = ['M1 11h7', 'M1 2h11M1 1v11h11V1', 'M1.5 1.500l10 10M11.500 1.500l-10 10']

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', padding: '64px 80px', background: '#008080' }}>
        <div style={{ ...bevel, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              margin: 6,
              padding: '10px 12px 10px 24px',
              background: 'linear-gradient(90deg, #000080, #1084d0)',
              color: '#ffffff',
              fontSize: 32,
            }}
          >
            <div style={{ display: 'flex' }}>About</div>
            <div style={{ display: 'flex' }}>
              {BUTTONS.map((shape) => (
                <div key={shape} style={{ ...bevel, width: 54, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="26" height="26" viewBox="0 0 13 13">
                    <path d={shape} fill="none" stroke="#000000" strokeWidth="2" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '0 64px',
              color: '#000000',
            }}
          >
            {/* The renderer's font has no bold, so a stroke thickens the name. */}
            <div style={{ fontSize: 104, letterSpacing: '-0.02em', WebkitTextStroke: '3px #000000' }}>Erkin Qarayev</div>
            <div style={{ marginTop: 20, fontSize: 40 }}>{ROLE.split(': ')[0]}</div>
            <div style={{ marginTop: 10, fontSize: 40, color: '#0000a0' }}>{ROLE.split(': ')[1]}</div>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
