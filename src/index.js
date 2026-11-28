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

// Clean howling wolf + glowing moon silhouette on the right
const howlingWolfScene = `
<g transform="translate(955, 175)" opacity="0.26">
  <!-- Moon halo -->
  <circle cx="45" cy="35" r="78" fill="#38bdf8" fill-opacity="0.14"/>
  <circle cx="45" cy="35" r="56" fill="#bae6fd" fill-opacity="0.22"/>
  <!-- Howling wolf silhouette (head tilted up toward moon) -->
  <path fill="#7dd3fc" d="
    M -55 155
    L -32 95
    L -15 62
    L 8 28
    L 24 -18
    L 32 -42
    L 42 -26
    L 54 -48
    L 58 -22
    L 76 -16
    L 66 -2
    L 54 12
    L 36 48
    L 42 88
    L 68 125
    L 54 155
    L 32 155
    L 24 118
    L 8 155
    L -14 155
    L -8 112
    L -32 155
    Z
  "/>
  <!-- Sound / howl waves -->
  <path fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" opacity="0.7"
        d="M 62 -34 Q 82 -48 96 -66"/>
  <path fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" opacity="0.45"
        d="M 74 -24 Q 98 -42 116 -64"/>
</g>`;

// Official-style Tether (USDT) coin emblem
const usdtCoinEmblem = `
<g transform="translate(88, 214)">
  <circle cx="34" cy="34" r="34" fill="#26a17b"/>
  <circle cx="34" cy="34" r="32" fill="none" stroke="#6ee7b7" stroke-width="1.5" stroke-opacity="0.65"/>
  <!-- T bar -->
  <rect x="17" y="16" width="34" height="6.5" rx="3" fill="#ffffff"/>
  <rect x="30.5" y="21" width="7" height="31" rx="2.5" fill="#ffffff"/>
  <!-- Orbit ring -->
  <ellipse cx="34" cy="34" rx="20" ry="6" fill="none" stroke="#ffffff" stroke-width="3.2"/>
</g>`;

// Crisp USDT (BEP-20) pill badge + BNB Chain network card
const usdtBep20Pill = `
<g transform="translate(174, 173)">
  <rect x="0" y="0" width="152" height="28" rx="14" fill="#26a17b" fill-opacity="0.2" stroke="#26a17b" stroke-width="1.5"/>
  <text x="76" y="19" font-family="Roboto, sans-serif" font-size="13" font-weight="bold" fill="#6ee7b7" text-anchor="middle">USDT • BEP-20</text>
</g>`;

const bep20NetworkBadge = `
<g transform="translate(470, 412)">
  <rect x="0" y="0" width="225" height="64" rx="14" fill="#0b1220" stroke="#f0b90b" stroke-width="2"/>
  <polygon points="34,15 45,26 40,31 34,25 28,31 23,26" fill="#f0b90b"/>
  <polygon points="34,49 23,38 28,33 34,39 40,33 45,38" fill="#f0b90b"/>
  <polygon points="17,32 23,26 28,31 23,35 28,39 23,44" fill="#f0b90b"/>
  <polygon points="51,32 45,26 40,31 45,35 40,39 45,44" fill="#f0b90b"/>
  <rect x="31" y="29" width="6" height="6" transform="rotate(45 34 32)" fill="#f0b90b"/>
  <text x="64" y="29" font-family="Roboto, sans-serif" font-size="13" font-weight="bold" fill="#f0b90b">USDT (BEP-20)</text>
  <text x="64" y="49" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc">BNB Smart Chain</text>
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

  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="630" rx="28" fill="url(#glowTopRight)"/>
  <rect width="1200" height="630" rx="28" fill="url(#glowBottomLeft)"/>
  ${howlingWolfScene}

  <rect x="3" y="3" width="1194" height="624" rx="26" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-opacity="0.55"/>

  ${botAvatarElement}
  <text x="128" y="82" font-family="Roboto, sans-serif" font-size="33" font-weight="bold" fill="#ffffff">Howl Pay</text>
  <text x="128" y="106" font-family="Roboto, sans-serif" font-size="14" fill="#93c5fd">INSTANT CRYPTO PAYOUT SYSTEM</text>

  <rect x="802" y="48" width="342" height="48" rx="24" fill="#16a34a" fill-opacity="0.2" stroke="#4ade80" stroke-width="2"/>
  <circle cx="832" cy="72" r="11" fill="#22c55e"/>
  <polyline points="827,72 830.5,76 837.5,68" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="984" y="79" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <rect x="56" y="146" width="1088" height="172" rx="22" fill="url(#heroCard)" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.35"/>
  <text x="88" y="193" font-family="Roboto, sans-serif" font-size="19" fill="#94a3b8">TOTAL PAID AMOUNT</text>
  ${usdtBep20Pill}
  ${usdtCoinEmblem}
  <text x="174" y="274" font-family="Roboto, sans-serif" font-size="72" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${174 + amount.length * 41 + 18}" y="274" font-family="Roboto, sans-serif" font-size="36" font-weight="bold" fill="#26a17b">${currency}</text>

  <rect x="56" y="344" width="1088" height="226" rx="22" fill="#090f1d" fill-opacity="0.9" stroke="#94a3b8" stroke-opacity="0.22" stroke-width="1.5"/>

  <text x="96" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">RECIPIENT USER</text>
  ${userAvatarElement}
  <text x="152" y="452" font-family="Roboto, sans-serif" font-size="27" font-weight="bold" fill="#f8fafc">@${user}</text>

  <line x1="440" y1="376" x2="440" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="470" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">NETWORK</text>
  ${bep20NetworkBadge}

  <line x1="722" y1="376" x2="722" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="748" y="392" font-family="Roboto, sans-serif" font-size="18" fill="#94a3b8">TRANSACTION HASH</text>
  <text x="748" y="452" font-family="Roboto, sans-serif" font-size="23" font-weight="bold" fill="#e2e8f0">${shortTx}</text>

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
