export class Product {
  constructor(name, length, width, height, weight, maxStack = 10) {
    this.name = name;
    this.length = length;  // cm
    this.width = width;   // cm
    this.height = height; // cm
    this.weight = weight; // kg
    this.maxStack = maxStack;
  }
  get volume() { return this.length * this.width * this.height; }
}

export class Pallet {
  constructor(name, length, width, height, maxLoad) {
    this.name = name;
    this.length = length;  // cm
    this.width = width;    // cm
    this.height = height;  // cm（托盘本身高度）
    this.maxLoad = maxLoad; // kg
  }
}

export class LayerItem {
  constructor(product, count, orientation) {
    this.product = product;
    this.count = count; // 本层放置的数量
    this.orientation = orientation; // 'landscape' 横放 | 'portrait' 竖放
  }
  get itemLength() {
    return this.orientation === 'landscape' ? this.product.length : this.product.width;
  }
  get itemWidth() {
    return this.orientation === 'landscape' ? this.product.width : this.product.length;
  }
}

export class PalletSolution {
  constructor(pallet) {
    this.pallet = pallet;
    this.layers = []; // Array of LayerItem
    this.totalHeight = pallet.height;
    this._totalWeight = pallet.height > 0 ? pallet.height : 0; // 托盘自身重量，暂存托盘高度
  }

  addLayer(layerItem) {
    this.layers.push(layerItem);
    this.totalHeight += layerItem.product.height;
    this._totalWeight += layerItem.product.weight * layerItem.count;
  }

  get totalBoxCount() {
    return this.layers.reduce((sum, l) => sum + l.count, 0);
  }

  get utilization() {
    // 简化利用率：箱子总体积 / (托盘面积 * 总高)
    const boxVolume = this.layers.reduce((sum, l) => sum + l.product.volume * l.count, 0);
    const palletVolume = this.pallet.length * this.pallet.width * this.totalHeight;
    return palletVolume > 0 ? (boxVolume / palletVolume) * 100 : 0;
  }

  get totalWeight() {
    return this._totalWeight;
  }
}
