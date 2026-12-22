import * as THREE from 'three';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawQrGrid(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  size: number,
  fg: string
) {
  const cells = 11;
  const cell = size / cells;
  ctx.fillStyle = fg;

  const isFinder = (r: number, c: number) =>
    (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        const lr = r >= cells - 3 ? r - (cells - 3) : r;
        const lc = c >= cells - 3 ? c - (cells - 3) : c;
        filled = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        // Deterministic pseudo-pattern derived from Aryan's handle
        const hash = (r * 31 + c * 17 + r * c * 7) % 13;
        filled = hash < 6;
      }
      if (filled) {
        ctx.fillRect(
          originX + c * cell + 0.5,
          originY + r * cell + 0.5,
          cell - 1,
          cell - 1
        );
      }
    }
  }
}

/**
 * Generates an off-network CanvasTexture for the 3D badge face, repainting cleanly
 * if the theme mode changes or once the local portrait asset loads.
 */
export function createIdPassCardTexture(
  mode: 'light' | 'dark',
  onReady?: () => void
): { texture: THREE.CanvasTexture; dispose: () => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 736;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let avatarImg: HTMLImageElement | null = null;
  let disposed = false;

  const paint = () => {
    if (!ctx || disposed) return;
    const w = canvas.width;
    const h = canvas.height;
    const isDark = mode === 'dark';

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    if (isDark) {
      bgGrad.addColorStop(0, '#0f1722');
      bgGrad.addColorStop(0.55, '#131d29');
      bgGrad.addColorStop(1, '#091018');
    } else {
      bgGrad.addColorStop(0, '#fbfaf6');
      bgGrad.addColorStop(0.55, '#f2efe6');
      bgGrad.addColorStop(1, '#e7e2d5');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal machined grain
    ctx.strokeStyle = isDark ? 'rgba(130, 177, 194, 0.06)' : 'rgba(15, 23, 42, 0.04)';
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.4, h);
      ctx.stroke();
    }

    // Card inner border
    drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 28);
    ctx.strokeStyle = isDark ? 'rgba(116, 174, 194, 0.28)' : 'rgba(15, 118, 110, 0.24)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lanyard slot cutout indicator
    drawRoundedRect(ctx, w / 2 - 44, 34, 88, 14, 7);
    ctx.fillStyle = isDark ? '#060a0e' : '#cbd5e1';
    ctx.fill();

    // Header monogram + label
    drawRoundedRect(ctx, 38, 72, 54, 54, 14);
    ctx.fillStyle = isDark ? '#142330' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = isDark ? '#2a7b88' : '#0f766e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isDark ? '#5ed4c6' : '#0f766e';
    ctx.font = 'bold 24px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(PORTFOLIO_DATA.personal.monogram, 65, 108);

    ctx.textAlign = 'left';
    ctx.fillStyle = isDark ? '#9fb5c2' : '#475569';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('GCET // DEVELOPER PASS', 108, 94);

    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('AQUA TITANIUM EDITION', 108, 118);

    // Portrait frame
    const pX = 38;
    const pY = 152;
    const pW = w - 76;
    const pH = 266;
    ctx.save();
    drawRoundedRect(ctx, pX, pY, pW, pH, 22);
    ctx.clip();
    ctx.fillStyle = isDark ? '#0b141d' : '#dbeafe';
    ctx.fillRect(pX, pY, pW, pH);

    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      const imgAspect = avatarImg.naturalWidth / avatarImg.naturalHeight;
      const boxAspect = pW / pH;
      let drawW = pW;
      let drawH = pH;
      let drawX = pX;
      let drawY = pY;
      if (imgAspect > boxAspect) {
        drawW = pH * imgAspect;
        drawX = pX - (drawW - pW) / 2;
      } else {
        drawH = pW / imgAspect;
        drawY = pY - (drawH - pH) * 0.14;
      }
      ctx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
    }
    ctx.restore();

    drawRoundedRect(ctx, pX, pY, pW, pH, 22);
    ctx.strokeStyle = isDark ? 'rgba(94, 212, 198, 0.35)' : 'rgba(15, 118, 110, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Name + role
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.fillText('ARYAN ANAND', 38, 466);

    ctx.fillStyle = isDark ? '#5ed4c6' : '#0f766e';
    ctx.font = '600 16px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('B.Tech CSE • Full-Stack & Cloud', 38, 496);

    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.font = '500 14px system-ui, -apple-system, sans-serif';
    ctx.fillText('Galgotias College (AKTU) • 2025–2029', 38, 524);

    // Bottom info + QR box
    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.12)';
    ctx.beginPath();
    ctx.moveTo(38, 558);
    ctx.lineTo(w - 38, 558);
    ctx.stroke();

    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('PASS SERIAL', 38, 590);
    ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(PORTFOLIO_DATA.personal.card.cardNumber, 38, 616);

    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('GITHUB', 38, 656);
    ctx.fillStyle = isDark ? '#5ed4c6' : '#0f766e';
    ctx.font = '600 15px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`@${PORTFOLIO_DATA.personal.handle}`, 38, 680);

    // Mini QR block bottom right
    drawRoundedRect(ctx, w - 148, 578, 110, 110, 14);
    ctx.fillStyle = isDark ? '#f8fafc' : '#ffffff';
    ctx.fill();
    drawQrGrid(ctx, w - 138, 588, 90, '#0f172a');

    texture.needsUpdate = true;
    onReady?.();
  };

  paint();

  avatarImg = new Image();
  avatarImg.crossOrigin = 'anonymous';
  avatarImg.onload = () => {
    paint();
  };
  avatarImg.src = PORTFOLIO_DATA.personal.avatar;

  return {
    texture,
    dispose: () => {
      disposed = true;
      texture.dispose();
    },
  };
}
