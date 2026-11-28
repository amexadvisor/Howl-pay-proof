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
<g transform="translate(860, 85) scale(0.48) rotate(12)" opacity="0.16">
  <path fill="#38bdf8" d="M79.9 0C35.8 0 0 35.8 0 79.9v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V79.9C677.6 35.8 641.8 0 597.7 0H79.9zM425.1 358.5c62.6-46.5 145.5-74.4 226.1-74.4 38.9 0 77.7 3.8 115.5 11.4l11.4-34.3c-44.8-8.8-90.5-13.3-136.4-13.3-92.2 0-185.8 31.7-259.1 85.9l-24.1 17.8-16.8-22.7c-42.6-57.8-103.7-98.5-170.7-116.3l-7.9 36.2c73.6 19.5 140.4 64.3 189.5 126.9l9.7 12.4 6.9-15.2c35.9-79.6 102.3-137.1 184.1-155.5l6.8-36.5C374.6 151 299.2 214.9 251.9 302.5l-11.8 21.7 21.4-14.4c108.2-72.8 251.4-76 363-8.4l15.2 9.4-5.1-17.5c-26-89.1-95.3-158.5-183.9-184.6l-5.7-36.6c115.4 35.9 205.3 125.7 241.3 240.9l9.2 29.5 30.7-9.7c73-23.1 149.6-35.3 226.8-35.3 246.3 0 446.3 200 446.3 446.3v246.3C1194.7 971.4 994.7 1171.4 748.4 1171.4H502.1c-246.3 0-446.3-200-446.3-446.3V478.8c0-246.3 200-446.3 446.3-446.3H79.9C35.8 32.5 0 68.3 0 112.4v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V112.4C677.6 68.3 641.8 32.5 597.7 32.5H425.1z"/>
</g>`;

const usdtLogoBadge = `
<g transform="translate(88, 226)">
  <circle cx="28" cy="28" r="28" fill="#26a17b"/>
  <circle cx="28" cy="28" r="28" fill="none" stroke="#6ee7b7" stroke-width="2" stroke-opacity="0.6"/>
  <rect x="14" y="14" width="28" height="5.5" rx="2.75" fill="#ffffff"/>
  <rect x="25.25" y="17.5" width="5.5" height="25" rx="2.5" fill="#ffffff"/>
  <ellipse cx="28" cy="28" rx="16" ry="4.8" fill="none" stroke="#ffffff" stroke-width="2.6"/>
</g>`;

const bep20Badge = `
<g transform="translate(470, 412)">
  <rect x="0" y="0" width="225" height="64" rx="14" fill="#0b1220" stroke="#f0b90b" stroke-width="2"/>
  <polygon points="34,15 45,26 40,31 34,25 28,31 23,26" fill="#f0b90b"/>
  <polygon points="34,49 23,38 28,33 34,39 40,33 45,38" fill="#f0b90b"/>
  <polygon points="17,32 23,26 28,31 23,35 28,39 23,44" fill="#f0b90b"/>
  <polygon points="51,32 45,26 40,31 45,35 40,39 45,44" fill="#f0b90b"/>
  <rect x="31" y="29" width="6" height="6" transform="rotate(45 34 32)" fill="#f0b90b"/>
  <text x="64" y="29" font-family="Roboto, sans-serif" font-size="13" font-weight="bold" fill="#f0b90b">BEP-20</text>
  <text x="64" y="49" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#f8fafc">BNB Smart Chain</text>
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
            <circle cx="84" cy="74" r="29"/>
          </clipPath>
          <circle cx="84" cy="74" r="32" fill="#38bdf8" fill-opacity="0.25"/>
          <image href="${safeLogoUri}" xlink:href="${safeLogoUri}" x="55" y="45" width="58" height="58" preserveAspectRatio="xMidYMid slice" clip-path="url(#botAvatarClip)"/>
          <circle cx="84" cy="74" r="29" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        `
        : `
          <circle cx="84" cy="74" r="29" fill="#2563eb" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="84" y="84" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
        `;

      const userAvatarElement = safeUserLogoUri
        ? `
          <clipPath id="userAvatarClip">
            <circle cx="118" cy="444" r="23"/>
          </clipPath>
          <image href="${safeUserLogoUri}" xlink:href="${safeUserLogoUri}" x="95" y="421" width="46" height="46" preserveAspectRatio="xMidYMid slice" clip-path="url(#userAvatarClip)"/>
          <circle cx="118" cy="444" r="23" fill="none" stroke="#4ade80" stroke-width="2.2"/>
        `
        : `
          <circle cx="118" cy="444" r="23" fill="#172554" stroke="#60a5fa" stroke-width="2.2"/>
          <text x="118" y="451" font-family="Roboto, sans-serif" font-size="19" font-weight="bold" fill="#93c5fd" text-anchor="middle">${userInitial}</text>
        `;

      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050811"/>
      <stop offset="50%" stop-color="#0b132b"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <radialGradient id="glowTopRight" cx="85%" cy="15%" r="45%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowBottomLeft" cx="15%" cy="85%" r="45%">
      <stop offset="0%" stop-color="#22c55e" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#22c55e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heroCard" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0f172a" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#1e293b" stop-opacity="0.72"/>
    </linearGradient>
  </defs>

  <!-- Base & Ambient Glows -->
  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="630" rx="28" fill="url(#glowTopRight)"/>
  <rect width="1200" height="630" rx="28" fill="url(#glowBottomLeft)"/>
  ${howlingWolfSvg}

  <!-- Outer Neon Frame -->
  <rect x="3" y="3" width="1194" height="624" rx="26" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-opacity="0.55"/>

  <!-- Header: Bot Logo + Brand + Verified Badge -->
  ${botAvatarElement}
  <text x="128" y="82" font-family="Roboto, sans-serif" font-size="33" font-weight="bold" fill="#ffffff">Howl Pay</text>
  <text x="128" y="106" font-family="Roboto, sans-serif" font-size="14" fill="#93c5fd">INSTANT CRYPTO PAYOUT SYSTEM</text>

  <rect x="802" y="48" width="342" height="48" rx="24" fill="#16a34a" fill-opacity="0.2" stroke="#4ade80" stroke-width="2"/>
  <circle cx="832" cy="72" r="11" fill="#22c55e"/>
  <polyline points="827,72 830.5,76 837.5,68" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="984" y="79" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <!-- Hero Payout Box -->
  <rect x="56" y="146" width="1088" height="172" rx="22" fill="url(#heroCard)" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.35"/>
  <text x="88" y="190" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">TOTAL PAID AMOUNT</text>
  ${usdtLogoBadge}
  <text x="164" y="276" font-family="Roboto, sans-serif" font-size="76" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${164 + amount.length * 43 + 18}" y="276" font-family="Roboto, sans-serif" font-size="38" font-weight="bold" fill="#4ade80">${currency}</text>

  <!-- Bottom Details Card -->
  <rect x="56" y="344" width="1088" height="226" rx="22" fill="#090f1d" fill-opacity="0.9" stroke="#94a3b8" stroke-opacity="0.22" stroke-width="1.5"/>

  <text x="96" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">RECIPIENT USER</text>
  ${userAvatarElement}
  <text x="152" y="452" font-family="Roboto, sans-serif" font-size="27" font-weight="bold" fill="#f8fafc">@${user}</text>

  <line x1="440" y1="376" x2="440" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="470" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">NETWORK</text>
  ${bep20Badge}

  <line x1="722" y1="376" x2="722" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="748" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">TRANSACTION HASH</text>
  <text x="748" y="452" font-family="Roboto, sans-serif" font-size="23" font-weight="bold" fill="#e2e8f0">${shortTx}</text>

  <!-- Footer -->
  <line x1="96" y1="512" x2="1104" y2="512" stroke="#1e293b" stroke-width="1.5"/>
  <text x="96" y="544" font-family="Roboto, sans-serif" font-size="17" fill="#64748b">Verified On-Chain Settlement • Howl Pay Proof Engine</text>
  <text x="1104" y="544" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#38bdf8" text-anchor="end">CONFIRMED</text>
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
