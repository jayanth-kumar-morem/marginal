import { ImageResponse } from 'next/og';

export const alt = "Marginal: pay only for what you didn't already know";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The card a link to Marginal unfurls into. Drawn in code, so it needs no asset. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          color: 'white',
          // Satori takes the colour and the gradients as separate properties: a bare colour inside
          // `background`'s image list is refused at build time.
          backgroundColor: '#070a14',
          backgroundImage:
            'radial-gradient(60% 60% at 15% 10%, rgba(255,32,78,0.45), transparent 70%), radial-gradient(50% 50% at 90% 30%, rgba(0,34,77,0.9), transparent 70%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600 }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FF204E" strokeWidth="2.25" strokeLinecap="round">
            <path d="M3 20C6.5 20 9 16 11 11.5 13 7 15.5 4 21 4" />
          </svg>
          Marginal
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>
            Pay only for what you didn&apos;t already know.
          </div>
          <div style={{ fontSize: 30, color: 'rgba(255,255,255,0.7)' }}>
            A private marketplace for research, tips and data.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
