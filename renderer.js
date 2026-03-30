import { Product, Pallet } from './models.js';

/**
 * 绘制打托方案可视化
 */

const COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
];

function drawTopView(canvas, pallet, layerItem) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (!pallet || typeof pallet.length !== 'number' || typeof pallet.width !== 'number') {
    ctx.fillStyle = '#999';
    ctx.font = '12px sans-serif';
    ctx.fillText('Invalid pallet data', 10, 20);
    return;
  }

  // 缩放
  const padding = 20;
  const availW = w - padding * 2;
  const availH = h - padding * 2;
  const s = Math.min(availW / pallet.length, availH / pallet.width);

  const drawL = pallet.length * s;
  const drawW = pallet.width * s;
  const offsetX = (w - drawL) / 2;
  const offsetY = (h - drawW) / 2;

  // 托盘底板
  ctx.fillStyle = '#D1D5DB';
  ctx.fillRect(offsetX, offsetY, drawL, drawW);
  ctx.strokeStyle = '#6B7280';
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX, offsetY, drawL, drawW);

  if (!layerItem || layerItem.count === 0) {
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('空托盘', w / 2, h / 2);
    return;
  }

  // 箱子尺寸
  const boxL = layerItem.itemLength * s;
  const boxW = layerItem.itemWidth * s;
  const color = COLORS[0];
  const count = layerItem.count;

  // 绘制箱子
  let placed = 0;
  let y = offsetY;
  while (y + boxW <= offsetY + drawW + 0.5 && placed < count) {
    let x = offsetX;
    while (x + boxL <= offsetX + drawL + 0.5 && placed < count) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, boxL - 1, boxW - 1);
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, boxL - 1, boxW - 1);
      if (boxL > 30 && boxW > 20) {
        ctx.fillStyle = '#fff';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${layerItem.product.length}×${layerItem.product.width}`, x + boxL / 2, y + boxW / 2 + 4);
      }
      x += boxL;
      placed++;
    }
    y += boxW;
  }

  // 标注托盘尺寸
  ctx.fillStyle = '#374151';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${pallet.length}×${pallet.width} cm`, offsetX, offsetY - 5);
  ctx.textAlign = 'right';
  ctx.fillText(`${layerItem.count} 箱/层 · ${layerItem.orientation === 'landscape' ? '横放' : '竖放'}`, offsetX + drawL, offsetY - 5);
}

function drawSideView(canvas, pallet, solution) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (!pallet || !solution || typeof solution.totalHeight !== 'number') {
    ctx.fillStyle = '#999';
    ctx.font = '12px sans-serif';
    ctx.fillText('Invalid data', 10, 20);
    return;
  }

  const padding = 20;
  const availW = w - padding * 2;
  const availH = h - padding * 2;

  // 缩放：确保全部内容（托盘+所有层）都在画布内
  // 用托盘宽度和总高度分别算，取保守值
  const s = Math.min(availW / pallet.length, availH / solution.totalHeight);

  // 托盘：底边对齐
  const drawPalletW = pallet.length * s;
  const drawPalletH = pallet.height * s;
  const drawPalletX = (w - drawPalletW) / 2;
  const palletBottomY = h - padding;
  const palletTopY = palletBottomY - drawPalletH;

  // 托盘底板
  ctx.fillStyle = '#D1D5DB';
  ctx.fillRect(drawPalletX, palletTopY, drawPalletW, drawPalletH);
  ctx.strokeStyle = '#6B7280';
  ctx.lineWidth = 2;
  ctx.strokeRect(drawPalletX, palletTopY, drawPalletW, drawPalletH);

  // 托盘标注
  ctx.fillStyle = '#374151';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${pallet.name} ${pallet.length}×${pallet.width}×${pallet.height}cm`, drawPalletX + drawPalletW / 2, palletTopY - 4);

  // 画箱子层（从托盘顶部往上堆）
  let currentTopY = palletTopY;

  solution.layers.forEach((layer, idx) => {
    const boxH = layer.product.height * s;
    const boxesPerRow = Math.max(1, Math.floor(drawPalletW / (layer.itemLength * s)));
    const boxW = (drawPalletW - 4) / boxesPerRow;
    const rows = Math.ceil(layer.count / boxesPerRow);

    // 当前层顶部 = 当前已堆到的高度 - 本层总高
    const layerTopY = currentTopY - rows * boxH;

    for (let i = 0; i < layer.count; i++) {
      const row = Math.floor(i / boxesPerRow);
      const col = i % boxesPerRow;
      const bx = drawPalletX + 2 + col * boxW;
      const by = currentTopY - (row + 1) * boxH;

      ctx.fillStyle = COLORS[idx % COLORS.length];
      ctx.fillRect(bx, by, boxW - 1, boxH - 1);
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, boxW - 1, boxH - 1);
    }

    currentTopY = layerTopY;
  });

  // 标注
  ctx.fillStyle = '#374151';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`总高: ${solution.totalHeight.toFixed(0)} cm`, padding, padding + 12);
  ctx.fillText(`总重: ${solution.totalWeight.toFixed(1)} kg`, padding, padding + 26);
}

function maxBoxesPerLayer(itemL, itemW, palletL, palletW) {
  let count = 0;
  let y = 0;
  while (y + itemW <= palletW + 0.01) {
    let x = 0;
    while (x + itemL <= palletL + 0.01) { x += itemL; count++; }
    y += itemW;
  }
  return count;
}

export { drawTopView, drawSideView };
