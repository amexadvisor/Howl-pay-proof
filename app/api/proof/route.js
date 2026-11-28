import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const amount = searchParams.get('amount') || '0.0000';
  const currency = searchParams.get('currency') || 'USDT';
  const user = searchParams.get('user') || 'N/A';
  const tx = searchParams.get('tx') || '';
  const shortTx = tx.length > 22 ? `${tx.slice(0, 12)}...${tx.slice(-8)}` : tx;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          background: 'linear-gradient(135deg, #090d16 0%, #0f172a 55%, #1e3a8a 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: Brand & Status Badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                fontWeight: 800,
              }}
            >
              🐺
            </div>
            <span style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Howl Pay
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              background: 'rgba(34, 197, 94, 0.18)',
              border: '2px solid #22c55e',
              color: '#4ade80',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            ✓ AUTO WITHDRAW SUCCESSFUL
          </div>
        </div>

        {/* Center: Paid Amount */}
        <div style={{ display: 'flex', flexDirection: 'column', margin: '10px 0' }}>
          <span style={{ fontSize: '22px', color: '#94a3b8', marginBottom: '6px' }}>
            Total Paid Amount
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
            <span style={{ fontSize: '76px', fontWeight: 900, color: '#ffffff' }}>
              {amount}
            </span>
            <span style={{ fontSize: '38px', fontWeight: 800, color: '#38bdf8' }}>
              {currency}
            </span>
          </div>
        </div>

        {/* Bottom Details Card */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            borderRadius: '20px',
            padding: '24px 32px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '18px', color: '#94a3b8' }}>Recipient User</span>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
              @{user}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '18px', color: '#94a3b8' }}>Network</span>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#38bdf8', marginTop: '4px' }}>
              BEP-20 (BSC)
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '18px', color: '#94a3b8' }}>Transaction Hash</span>
            <span style={{ fontSize: '24px', fontWeight: 600, color: '#cbd5e1', marginTop: '4px' }}>
              {shortTx || 'Verified On-Chain'}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
