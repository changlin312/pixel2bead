// 拼豆图像转换引擎 — 基于 pindou.org 实现
// CIEDE2000 色差公式 + K-Means 颜色量化

function deg2rad(deg) { return deg * (Math.PI / 180); }
function rad2deg(rad) { return rad * (180 / Math.PI); }

function ciede2000(lab1, lab2) {
  var L1 = lab1.l, a1 = lab1.a, b1 = lab1.b;
  var L2 = lab2.l, a2 = lab2.a, b2 = lab2.b;

  var kL = 1, kC = 1, kH = 1;

  var C1 = Math.sqrt(a1 * a1 + b1 * b1);
  var C2 = Math.sqrt(a2 * a2 + b2 * b2);
  var Cbar = (C1 + C2) / 2;

  var G = 0.5 * (1 - Math.sqrt(Math.pow(Cbar, 7) / (Math.pow(Cbar, 7) + Math.pow(25, 7))));
  var a1p = (1 + G) * a1;
  var a2p = (1 + G) * a2;

  var C1p = Math.sqrt(a1p * a1p + b1 * b1);
  var C2p = Math.sqrt(a2p * a2p + b2 * b2);
  var Cbarp = (C1p + C2p) / 2;

  var h1p = Math.atan2(b1, a1p);
  if (h1p < 0) h1p += 2 * Math.PI;
  var h2p = Math.atan2(b2, a2p);
  if (h2p < 0) h2p += 2 * Math.PI;

  var deltahp;
  if (C1p === 0 || C2p === 0) {
    deltahp = 0;
  } else if (Math.abs(h2p - h1p) <= Math.PI) {
    deltahp = h2p - h1p;
  } else if (h2p <= h1p) {
    deltahp = h2p - h1p + 2 * Math.PI;
  } else {
    deltahp = h2p - h1p - 2 * Math.PI;
  }

  var deltaLp = L2 - L1;
  var deltaCp = C2p - C1p;
  var deltaHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(deltahp / 2);

  var Hbarp;
  if (C1p === 0 || C2p === 0) {
    Hbarp = h1p + h2p;
  } else if (Math.abs(h1p - h2p) > Math.PI) {
    Hbarp = (h1p + h2p + 2 * Math.PI) / 2;
  } else {
    Hbarp = (h1p + h2p) / 2;
  }

  var T = 1 - 0.17 * Math.cos(Hbarp - deg2rad(30)) + 0.24 * Math.cos(2 * Hbarp) + 0.32 * Math.cos(3 * Hbarp + deg2rad(6)) - 0.20 * Math.cos(4 * Hbarp - deg2rad(63));

  var Lbarp = (L1 + L2) / 2;
  var SL = 1 + (0.015 * Math.pow(Lbarp - 50, 2)) / Math.sqrt(20 + Math.pow(Lbarp - 50, 2));
  var SC = 1 + 0.045 * Cbarp;
  var SH = 1 + 0.015 * Cbarp * T;

  var RT = -2 * Math.sqrt(Math.pow(Cbarp, 7) / (Math.pow(Cbarp, 7) + Math.pow(25, 7))) * Math.sin(deg2rad(60) * Math.exp(-Math.pow((Hbarp - deg2rad(275)) / deg2rad(25), 2)));

  var dL = deltaLp / (kL * SL);
  var dC = deltaCp / (kC * SC);
  var dH = deltaHp / (kH * SH);

  return Math.sqrt(dL * dL + dC * dC + dH * dH + RT * dC * dH);
}

// 计算RGB空间的色度(简化版chroma)
function rgbChroma(r, g, b) {
  var max = Math.max(r, g, b) / 255;
  var min = Math.min(r, g, b) / 255;
  return (max - min) * 100;
}

function findClosestColor(r, g, b, palette) {
  if (!palette || palette.length === 0) return null;

  var lab = labFromRgb(r, g, b);
  var inputChroma = rgbChroma(r, g, b);

  var minDist = Infinity;
  var best = palette[0];

  for (var i = 0; i < palette.length; i++) {
    var c = palette[i];
    var d = ciede2000(lab, c.lab);

    var palChroma = rgbChroma(c.rgb[0], c.rgb[1], c.rgb[2]);
    if (inputChroma >= 18 && palChroma <= 8) {
      d += (inputChroma - palChroma) * 0.25;
    }

    if (d < minDist) {
      minDist = d;
      best = c;
    }
  }
  return best;
}

// K-Means 颜色聚类
function kmeansColors(pixels, k, maxIter) {
  if (maxIter === void 0) maxIter = 20;
  if (k >= pixels.length) return pixels;

  var centroids = [];
  var used = {};
  while (centroids.length < k) {
    var idx = Math.floor(Math.random() * pixels.length);
    if (!used[idx]) {
      used[idx] = true;
      centroids.push([pixels[idx].r, pixels[idx].g, pixels[idx].b]);
    }
  }

  var clusters;
  for (var iter = 0; iter < maxIter; iter++) {
    clusters = new Array(k).fill(null).map(function() { return []; });

    for (var i = 0; i < pixels.length; i++) {
      var p = pixels[i];
      var minDist = Infinity;
      var bestCluster = 0;
      for (var j = 0; j < k; j++) {
        var dr = p.r - centroids[j][0];
        var dg = p.g - centroids[j][1];
        var db = p.b - centroids[j][2];
        var d = dr * dr + dg * dg + db * db;
        if (d < minDist) {
          minDist = d;
          bestCluster = j;
        }
      }
      clusters[bestCluster].push(p);
    }

    var changed = false;
    for (var j = 0; j < k; j++) {
      if (clusters[j].length === 0) continue;
      var sr = 0, sg = 0, sb = 0;
      for (var ci = 0; ci < clusters[j].length; ci++) {
        sr += clusters[j][ci].r;
        sg += clusters[j][ci].g;
        sb += clusters[j][ci].b;
      }
      var nr = Math.round(sr / clusters[j].length);
      var ng = Math.round(sg / clusters[j].length);
      var nb = Math.round(sb / clusters[j].length);
      if (nr !== centroids[j][0] || ng !== centroids[j][1] || nb !== centroids[j][2]) {
        changed = true;
      }
      centroids[j] = [nr, ng, nb];
    }
    if (!changed) break;
  }

  return centroids.map(function(c) { return { r: c[0], g: c[1], b: c[2] }; });
}

function convertImageToBeadPattern(imageElement, options) {
  if (options === void 0) options = {};
  var gridWidth = options.gridWidth || 32;
  var pixelArtMode = options.pixelArtMode !== false;
  var autoAlignColors = options.autoAlignColors !== false;
  var palette = options.palette || [];
  var colorQuantity = options.colorQuantity || null;
  var autoCrop = options.autoCrop || false;

  if (!palette || palette.length === 0) {
    throw new Error("调色板不能为空");
  }

  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");

  var aspectRatio = imageElement.naturalHeight / imageElement.naturalWidth;
  var gridHeight = Math.max(1, Math.round(gridWidth * aspectRatio));

  canvas.width = gridWidth;
  canvas.height = gridHeight;

  ctx.imageSmoothingEnabled = !pixelArtMode;
  ctx.drawImage(imageElement, 0, 0, gridWidth, gridHeight);

  var imageData = ctx.getImageData(0, 0, gridWidth, gridHeight);
  var pixels = imageData.data;

  // 第一步: 收集所有像素颜色并做K-Means聚类
  var rawPixels = [];
  for (var y = 0; y < gridHeight; y++) {
    for (var x = 0; x < gridWidth; x++) {
      var idx = (y * gridWidth + x) * 4;
      var a = pixels[idx + 3];
      if (a >= 128) {
        rawPixels.push({ r: pixels[idx], g: pixels[idx + 1], b: pixels[idx + 2] });
      }
    }
  }

  var effectivePalette = palette;
  if (colorQuantity && String(colorQuantity) !== "221" && rawPixels.length > 0) {
    var k = Math.min(parseInt(colorQuantity), rawPixels.length);
    var clusterCentroids = kmeansColors(rawPixels, k);
    // 将聚类中心映射到最近的Mard色
    var mappedColors = [];
    for (var ci = 0; ci < clusterCentroids.length; ci++) {
      var mc = findClosestColor(clusterCentroids[ci].r, clusterCentroids[ci].g, clusterCentroids[ci].b, palette);
      if (mc && mappedColors.indexOf(mc) === -1) {
        mappedColors.push(mc);
      }
    }
    effectivePalette = mappedColors;
  }

  // 第二步: 用有效色板匹配每个像素
  var grid = [];
  var colorStats = {};

  var minCropY = 0, maxCropY = gridHeight - 1;
  var minCropX = 0, maxCropX = gridWidth - 1;
  var foundNonTransparent = false;

  for (var y = 0; y < gridHeight; y++) {
    var row = [];
    for (var x = 0; x < gridWidth; x++) {
      var idx = (y * gridWidth + x) * 4;
      var r = pixels[idx];
      var g = pixels[idx + 1];
      var b = pixels[idx + 2];
      var a = pixels[idx + 3];

      var matchedColor;
      if (a < 128) {
        matchedColor = { code: "TRANS", name: "透明", hex: "#FFFFFF", rgb: [255, 255, 255], lab: { l: 100, a: 0, b: 0 }, isDark: false };
      } else if (autoAlignColors) {
        matchedColor = findClosestColor(r, g, b, effectivePalette);
        if (!matchedColor) matchedColor = { code: "?", name: "未知", hex: "#FF00FF", rgb: [255, 0, 255], lab: { l: 50, a: 0, b: 0 }, isDark: true };
      } else {
        var hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        matchedColor = { code: "CUST", name: "自定义", hex: hex, rgb: [r, g, b], lab: { l: 50, a: 0, b: 0 }, isDark: false };
      }

      row.push(matchedColor);

      if (matchedColor.code !== "TRANS") {
        foundNonTransparent = true;
        if (y < minCropY) minCropY = y;
        if (y > maxCropY) maxCropY = y;
        if (x < minCropX) minCropX = x;
        if (x > maxCropX) maxCropX = x;
      }

      var code = matchedColor.code;
      if (!colorStats[code]) {
        colorStats[code] = { code: matchedColor.code, name: matchedColor.name || code, hex: matchedColor.hex, count: 0 };
      }
      colorStats[code].count++;
    }
    grid.push(row);
  }

  // 第三步: 自动裁剪
  if (autoCrop && foundNonTransparent) {
    var croppedGrid = [];
    var croppedStats = {};
    for (var y = minCropY; y <= maxCropY; y++) {
      var croppedRow = [];
      for (var x = minCropX; x <= maxCropX; x++) {
        croppedRow.push(grid[y][x]);
      }
      croppedGrid.push(croppedRow);
    }
    grid = croppedGrid;
    croppedGrid.forEach(function(row) {
      row.forEach(function(cell) {
        if (!croppedStats[cell.code]) croppedStats[cell.code] = { code: cell.code, name: cell.name, hex: cell.hex, count: 0 };
        croppedStats[cell.code].count++;
      });
    });
    colorStats = croppedStats;
    gridWidth = maxCropX - minCropX + 1;
    gridHeight = maxCropY - minCropY + 1;
  }

  var totalBeads = gridWidth * gridHeight;
  var nonTransparent = 0;
  Object.values(colorStats).forEach(function(c) { nonTransparent += c.count; });

  return {
    grid: grid,
    colorStats: Object.values(colorStats).sort(function(a, b) { return b.count - a.count; }),
    gridWidth: gridWidth,
    gridHeight: gridHeight,
    totalBeads: totalBeads,
    nonTransparentBeads: nonTransparent
  };
}

function scaleGridForMultiplier(grid, multiplier) {
  if (multiplier <= 1) return grid;
  var scaled = [];
  for (var y = 0; y < grid.length; y++) {
    for (var my = 0; my < multiplier; my++) {
      var row = [];
      for (var x = 0; x < grid[y].length; x++) {
        for (var mx = 0; mx < multiplier; mx++) {
          row.push(grid[y][x]);
        }
      }
      scaled.push(row);
    }
  }
  return scaled;
}

if (typeof window !== "undefined") {
  window.convertImageToBeadPattern = convertImageToBeadPattern;
  window.scaleGridForMultiplier = scaleGridForMultiplier;
  window.findClosestColor = findClosestColor;
  window.ciede2000 = ciede2000;
}
