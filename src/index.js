import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';

let wasmReady = false;
let cachedFont = null;

async function getFontBuffer() {
  if (cachedFont) return cachedFont;
  // Fetch a clean open-source TTF font (Roboto Regular)
  const fontUrl =
    'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Regular.ttf';
  const resp = await fetch(fontUrl);
  if (!resp.ok) {
    throw new Error(`Font fetch failed: ${resp.status}`);
  }
  const buf = await resp.arrayBuffer();
  cachedFont = new Uint8Array(buf);
  return cachedFont;
}

export default {
  async fetch(request) {
    try {
      if (!wasmReady) {
        await initWasm(resvgWasm);
        wasmReady = true;
      }

      const fontBuffer = await getFontBuffer();

      const url = new URL(request.url);
      const amount = escapeXml(url.searchParams.get('amount') || '0.0000');
      const currency = escapeXml(url.searchParams.get('currency') || 'USDT');
      const user = escapeXml(url.searchParams.get('user') || 'N/A');
      const rawTx = url.searchParams.get('tx') || '';
      const shortTx = escapeXml(
        rawTx.length > 22 ? `${rawTx.slice(0, 12)}...${rawTx.slice(-8)}` : rawTx || 'Verified On-Chain'
      );

      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  <rect x="2" y="2" width="1196" height="626" rx="26" fill="none" stroke="#2563eb" stroke-width="4" stroke-opacity="0.6"/>

  <rect x="56" y="48" width="52" height="52" rx="14" fill="#2563eb"/>
  <text x="82" y="84" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
  <text x="124" y="84" font-family="Roboto, sans-serif" font-size="32" font-weight="bold" fill="#ffffff">Howl Pay</text>

  <rect x="815" y="48" width="329" height="48" rx="24" fill="#16a34a" fill-opacity="0.22" stroke="#22c55e" stroke-width="2"/>
  <text x="979" y="79" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <text x="56" y="185" font-family="Roboto, sans-serif" font-size="24" fill="#94a3b8">Total Paid Amount</text>
  <text x="56" y="275" font-family="Roboto, sans-serif" font-size="78" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${56 + amount.length * 44 + 18}" y="275" font-family="Roboto, sans-serif" font-size="38" font-weight="bold" fill="#38bdf8">${currency}</text>

  <rect x="56" y="355" width="1088" height="210" rx="22" fill="#0f172a" fill-opacity="0.88" stroke="#94a3b8" stroke-opacity="0.25" stroke-width="2"/>

  <text x="96" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Recipient User</text>
  <text x="96" y="458" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#f8fafc">@${user}</text>

  <text x="470" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Network</text>
  <text x="470" y="458" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#38bdf8">BEP-20 (BSC)</text>

  <text x="760" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Transaction Hash</text>
  <text x="760" y="458" font-family="Roboto, sans-serif" font-size="24" font-weight="bold" fill="#cbd5e1">${shortTx}</text>

  <text x="96" y="530" font-family="Roboto, sans-serif" font-size="18" fill="#64748b">Verified Automated Payout Receipt</text>
</svg>`;

      const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1200 },
        font: {
          fontBuffers: [fontBuffer],
          defaultFontFamily: 'Roboto',
          sansSerifFamily: 'Roboto',
        },
      });
      const pngData = resvg.render();
      const pngBuffer = pngData.asPng();

      return new Response(pngBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } catch (err) {
      return new Response(`Worker error: ${err.message}`, { status: 500 });
    }
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
