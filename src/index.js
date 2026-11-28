import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';

let wasmReady = false;
let cachedFont = null;

async function getFontBuffer() {
  if (cachedFont) return cachedFont;
  const fontUrl =
    'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Regular.ttf';
  const resp = await fetch(fontUrl);
  if (!resp.ok) throw new Error(`Font fetch failed: ${resp.status}`);
  const buf = await resp.arrayBuffer();
  cachedFont = new Uint8Array(buf);
  return cachedFont;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/[\r\n\s]+/g, '');
}

async function getImageDataUri(imgUrl) {
  if (!imgUrl) return null;
  try {
    const resp = await fetch(imgUrl, {
      headers: { 'User-Agent': 'HowlPayProofWorker/1.0' },
    });
    if (!resp.ok) return null;
    const rawMime = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    const mime = rawMime.startsWith('image/') ? rawMime : 'image/jpeg';
    const buf = await resp.arrayBuffer();
    if (!buf.byteLength) return null;
    const b64 = arrayBufferToBase64(buf);
    return `data:${mime};base64,${b64}`;
  } catch {
    return null;
  }
}

const howlingWolfSvg = `
<g transform="translate(880, 110) scale(0.45) rotate(12)" opacity="0.22">
  <path fill="#60a5fa" d="M79.9 0C35.8 0 0 35.8 0 79.9v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V79.9C677.6 35.8 641.8 0 597.7 0H79.9zM425.1 358.5c62.6-46.5 145.5-74.4 226.1-74.4 38.9 0 77.7 3.8 115.5 11.4l11.4-34.3c-44.8-8.8-90.5-13.3-136.4-13.3-92.2 0-185.8 31.7-259.1 85.9l-24.1 17.8-16.8-22.7c-42.6-57.8-103.7-98.5-170.7-116.3l-7.9 36.2c73.6 19.5 140.4 64.3 189.5 126.9l9.7 12.4 6.9-15.2c35.9-79.6 102.3-137.1 184.1-155.5l6.8-36.5C374.6 151 299.2 214.9 251.9 302.5l-11.8 21.7 21.4-14.4c108.2-72.8 251.4-76 363-8.4l15.2 9.4-5.1-17.5c-26-89.1-95.3-158.5-183.9-184.6l-5.7-36.6c115.4 35.9 205.3 125.7 241.3 240.9l9.2 29.5 30.7-9.7c73-23.1 149.6-35.3 226.8-35.3 246.3 0 446.3 200 446.3 446.3v246.3C1194.7 971.4 994.7 1171.4 748.4 1171.4H502.1c-246.3 0-446.3-200-446.3-446.3V478.8c0-246.3 200-446.3 446.3-446.3H79.9C35.8 32.5 0 68.3 0 112.4v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V112.4C677.6 68.3 641.8 32.5 597.7 32.5H425.1z"/>
</g>`;

const usdtLogoBadge = `
<g transform="translate(56, 212)">
  <circle cx="24" cy="24" r="24" fill="#26a17b"/>
  <rect x="12" y="12" width="24" height="5" rx="2.5" fill="#ffffff"/>
  <rect x="21.5" y="15" width="5" height="22" rx="2" fill="#ffffff"/>
  <ellipse cx="24" cy="24" rx="14" ry="4.2" fill="none" stroke="#ffffff" stroke-width="2.4"/>
</g>`;

const bep20Badge = `
<g transform="translate(470, 405)">
  <rect x="0" y="0" width="215" height="62" rx="14" fill="#1e293b" stroke="#f0b90b" stroke-width="2"/>
  <polygon points="32,14 42,24 38,28 32,22 26,28 22,24" fill="#f0b90b"/>
  <polygon points="32,48 22,38 26,34 32,40 38,34 42,38" fill="#f0b90b"/>
  <polygon points="16,31 22,25 26,29 22,33 26,37 22,41" fill="#f0b90b"/>
  <polygon points="48,31 42,25 38,29 42,33 38,37 42,41" fill="#f0b90b"/>
  <rect x="29" y="28" width="6" height="6" transform="rotate(45 32 31)" fill="#f0b90b"/>
  <text x="60" y="28" font-family="Roboto, sans-serif" font-size="13" font-weight="bold" fill="#f0b90b">BEP-20</text>
  <text x="60" y="47" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc">BNB Chain</text>
</g>`;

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

      const logoUrl = url.searchParams.get('logo') || '';
      const userLogoUrl = url.searchParams.get('user_logo') || '';

      const logoDataUri = await getImageDataUri(logoUrl);
      const userLogoDataUri = await getImageDataUri(userLogoUrl);

      const safeLogoUri = logoDataUri ? escapeXml(logoDataUri) : '';
      const safeUserLogoUri = userLogoDataUri ? escapeXml(userLogoDataUri) : '';
      const userInitial = escapeXml((user.replace(/^@/, '')[0] || 'U').toUpperCase());

      const botAvatarElement = safeLogoUri
        ? `
          <clipPath id="botAvatarClip">
            <circle cx="82" cy="74" r="28"/>
          </clipPath>
          <image href="${safeLogoUri}" xlink:href="${safeLogoUri}" x="54" y="46" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#botAvatarClip)"/>
          <circle cx="82" cy="74" r="28" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        `
        : `
          <circle cx="82" cy="74" r="28" fill="#2563eb"/>
          <text x="82" y="84" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
        `;

      const userAvatarElement = safeUserLogoUri
        ? `
          <clipPath id="userAvatarClip">
            <circle cx="118" cy="434" r="22"/>
          </clipPath>
          <image href="${safeUserLogoUri}" xlink:href="${safeUserLogoUri}" x="96" y="412" width="44" height="44" preserveAspectRatio="xMidYMid slice" clip-path="url(#userAvatarClip)"/>
          <circle cx="118" cy="434" r="22" fill="none" stroke="#4ade80" stroke-width="2"/>
        `
        : `
          <circle cx="118" cy="434" r="22" fill="#1e293b" stroke="#60a5fa" stroke-width="2"/>
          <text x="118" y="441" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#93c5fd" text-anchor="middle">${userInitial}</text>
        `;

      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  ${howlingWolfSvg}
  <rect x="2" y="2" width="1196" height="626" rx="26" fill="none" stroke="#2563eb" stroke-width="4" stroke-opacity="0.6"/>

  ${botAvatarElement}
  <text x="124" y="84" font-family="Roboto, sans-serif" font-size="32" font-weight="bold" fill="#ffffff">Howl Pay</text>

  <rect x="815" y="48" width="329" height="48" rx="24" fill="#16a34a" fill-opacity="0.22" stroke="#22c55e" stroke-width="2"/>
  <text x="979" y="79" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <text x="56" y="182" font-family="Roboto, sans-serif" font-size="24" fill="#94a3b8">Total Paid Amount</text>
  ${usdtLogoBadge}
  <text x="118" y="264" font-family="Roboto, sans-serif" font-size="72" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${118 + amount.length * 41 + 16}" y="264" font-family="Roboto, sans-serif" font-size="36" font-weight="bold" fill="#26a17b">${currency}</text>

  <rect x="56" y="355" width="1088" height="210" rx="22" fill="#0f172a" fill-opacity="0.88" stroke="#94a3b8" stroke-opacity="0.25" stroke-width="2"/>

  <text x="96" y="395" font-family="Roboto, sans-serif" font-size="19" fill="#94a3b8">Recipient User</text>
  ${userAvatarElement}
  <text x="150" y="442" font-family="Roboto, sans-serif" font-size="26" font-weight="bold" fill="#f8fafc">@${user}</text>

  <text x="470" y="395" font-family="Roboto, sans-serif" font-size="19" fill="#94a3b8">Network</text>
  ${bep20Badge}

  <text x="745" y="395" font-family="Roboto, sans-serif" font-size="19" fill="#94a3b8">Transaction Hash</text>
  <text x="745" y="442" font-family="Roboto, sans-serif" font-size="23" font-weight="bold" fill="#cbd5e1">${shortTx}</text>

  <text x="96" y="532" font-family="Roboto, sans-serif" font-size="18" fill="#64748b">Verified Automated Payout Receipt</text>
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
          'Cache-Control': 'no-store',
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
