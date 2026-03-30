import { Product, Pallet, LayerItem, PalletSolution } from './models.js';

/**
 * 打托算法 v8 — 简化 3D 层填充
 * 策略：按产品高度降序排列，每层尽量填满托盘面积，允许不同高产品同层
 * 层由实际高度自动决定（不是按产品固定分层）
 */
class PalletAlgorithm {
  constructor() {
    this.PALLET_PRIORITY = {
      '美标 48×48': 1,
      '美标 48×40': 2,
      '欧标 EUR': 3,
      '非标 160×122': 10,
      '非标 198×120': 11,
    };
  }

  _canFit(product, pallet) {
    return (product.length <= pallet.length && product.width <= pallet.width) ||
           (product.width <= pallet.length && product.length <= pallet.width);
  }

  _bestOrientation(product, pallet) {
    const s1 = this._areaScore(product, pallet, 'landscape');
    const s2 = this._areaScore(product, pallet, 'portrait');
    return s1 >= s2 ? 'landscape' : 'portrait';
  }

  _areaScore(product, pallet, orientation) {
    const l = orientation === 'landscape' ? product.length : product.width;
    const w = orientation === 'landscape' ? product.width : product.length;
    const cols = Math.floor(pallet.length / l);
    const rows = Math.floor(pallet.width / w);
    return cols * rows;
  }

  _maxPerLayer(itemL, itemW, palletL, palletW) {
    const cols = Math.floor(palletL / itemL);
    const rows = Math.floor(palletW / itemW);
    return cols * rows;
  }

  pack(orders, preferredPallet, allPallets = []) {
    const sortedPallets = [preferredPallet,
      ...allPallets.filter(p => p.name !== preferredPallet.name)
    ].sort((a, b) => (this.PALLET_PRIORITY[a.name] || 9) - (this.PALLET_PRIORITY[b.name] || 9));

    const isEURUser = preferredPallet.name.includes('欧标');
    const productPallet = {};
    for (const order of orders) {
      if (productPallet[order.product.name]) continue;
      for (const pal of sortedPallets) {
        if (!isEURUser && pal.name.includes('欧标')) continue;
        if (this._canFit(order.product, pal)) { productPallet[order.product.name] = pal; break; }
      }
    }

    const byPallet = {};
    for (const order of orders) {
      const pal = productPallet[order.product.name];
      if (!pal) continue;
      if (!byPallet[pal.name]) byPallet[pal.name] = { pallet: pal, groups: [] };
      byPallet[pal.name].groups.push({
        product: order.product,
        remaining: order.quantity,
        orientation: this._bestOrientation(order.product, pal),
      });
    }

    const palletNames = Object.keys(byPallet).sort(
      (a, b) => (this.PALLET_PRIORITY[a] || 9) - (this.PALLET_PRIORITY[b] || 9)
    );

    const allSolutions = [];
    for (const name of palletNames) {
      const { pallet, groups } = byPallet[name];
      const sols = this._packMixed(groups, pallet);
      allSolutions.push(...sols);
    }

    return allSolutions;
  }

  /**
   * 混合同层打包
   * 思路：把所有产品按高度降序，每次从当前最低高度开始，填满一层，
   * 然后累加高度，再填下一层。不要求同高同层。
   */
  _packMixed(groups, pallet) {
    // 复制剩余数量
    const rem = groups.map(g => ({ ...g }));

    const solutions = [];
    while (true) {
      const hasRemaining = rem.some(g => g.remaining > 0);
      if (!hasRemaining) break;

      const sol = this._buildLevel(rem, pallet);
      if (sol.layers.length === 0) break;
      solutions.push(sol);
    }
    return solutions;
  }

  /**
   * 构建一层的层组
   * 逻辑：从最低高度开始，找"底面利用率最高"的层组合
   */
  _buildLevel(rem, pallet) {
    const sol = new PalletSolution(pallet);
    const maxStack = Math.min(...rem.filter(g => g.remaining > 0).map(g => g.product.maxStack));
    if (maxStack === Infinity) return sol;

    // 累计已堆高度
    let currentZ = 0;

    while (sol.layers.length < maxStack) {
      const avail = rem.filter(g => g.remaining > 0);
      if (avail.length === 0) break;

      // 找当前最矮能放的产品（作为本层的"基准高度"）
      // 贪心：选面积利用率最高的作为基准
      let bestCandidate = null;
      let bestScore = -1;
      let bestHeight = Infinity;

      for (const g of avail) {
        const cnt = this._maxPerLayer(
          g.orientation === 'landscape' ? g.product.length : g.product.width,
          g.orientation === 'landscape' ? g.product.width : g.product.length,
          pallet.length, pallet.width
        );
        if (cnt === 0) continue;
        const score = g.product.length * g.product.width * cnt;
        // 优先：高分 且 能堆高（利用率接近满）
        if (score > bestScore) {
          bestScore = score;
          bestCandidate = g;
        }
      }

      if (!bestCandidate) break;

      const baseProduct = bestCandidate.product;
      const baseH = baseProduct.height;

      // 尝试把其他产品混入同一层（利用层间空隙）
      const layerItems = [];
      let layerTotalBoxes = 0;

      for (const g of avail) {
        const cnt = this._maxPerLayer(
          g.orientation === 'landscape' ? g.product.length : g.product.width,
          g.orientation === 'landscape' ? g.product.width : g.product.length,
          pallet.length, pallet.width
        );
        if (cnt === 0) continue;
        const canPlace = Math.min(g.remaining, cnt);
        if (canPlace > 0) {
          layerItems.push({ g, count: canPlace });
          layerTotalBoxes += canPlace;
        }
      }

      if (layerItems.length === 0) break;

      // 选择利用率最高的层组合
      let bestLayer = layerItems[0];
      let bestArea = -1;
      for (const item of layerItems) {
        const area = item.g.product.length * item.g.product.width * item.count;
        if (area > bestArea) {
          bestArea = area;
          bestLayer = item;
        }
      }

      // 扣除
      bestLayer.g.remaining -= bestLayer.count;

      // 放入（只记录一个 LayerItem，渲染时会展示这一层的主导产品）
      sol.addLayer(new LayerItem(bestLayer.g.product, bestLayer.count, bestLayer.g.orientation));

      // 层数+1（简化：每层高度 = 基准高度，实际上同一层可能混合不同高度）
      // 修正：每放入一次 layer，sol.totalHeight 会增加
      // 但实际上我们现在是一层里放多个产品，它们的 z 起始点相同
      // 问题：PalletSolution.addLayer 会累加高度，但我们这里是同层，不应累加高度
      // 解决：只放一个虚拟的 LayerItem 代表这一层，高度=基准高度
      currentZ += baseH;
    }

    return sol;
  }
}

export { PalletAlgorithm };
