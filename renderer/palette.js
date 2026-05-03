// Mard 221色拼豆颜色库 — 来自 pindou.org
// 颜色编码体系: A=黄橙 B=绿 C=蓝 D=紫 E=粉 F=红 G=棕 H=白灰黑 M=中性

var MARD_RAW = "A1\t#faf5cd\nA2\t#fcfed6\nA3\t#fcff92\nA4\t#f7ec5c\nA5\t#f0d83a\nA6\t#fda951\nA7\t#fa8c4f\nA8\t#fbda4d\nA9\t#f79d5f\nA10\t#f47e38\nA11\t#fedb99\nA12\t#fda276\nA13\t#fec667\nA14\t#f75842\nA15\t#fbf65e\nA16\t#feff97\nA17\t#fde173\nA18\t#fcbf80\nA19\t#fd7e77\nA20\t#f9d666\nA21\t#fae393\nA22\t#edf878\nA23\t#e4c8ba\nA24\t#f3f6a9\nA25\t#fdf785\nA26\t#ffc734\nB1\t#dff13b\nB2\t#64f343\nB3\t#a1f586\nB4\t#5fdf34\nB5\t#39e158\nB6\t#64e0a4\nB7\t#3eae7c\nB8\t#1d9b54\nB9\t#2a5037\nB10\t#9ad1ba\nB11\t#627032\nB12\t#1a6e3d\nB13\t#c8e87d\nB14\t#abe84f\nB15\t#305335\nB16\t#c0ed9c\nB17\t#9eb33e\nB18\t#e6ed4f\nB19\t#26b78e\nB20\t#cbeccf\nB21\t#18616a\nB22\t#0a4241\nB23\t#343b1a\nB24\t#e8faa6\nB25\t#4e846d\nB26\t#907c35\nB27\t#d0e0af\nB28\t#9ee5bb\nB29\t#c6df5f\nB30\t#e3fbb1\nB31\t#b4e691\nB32\t#92ad60\nC1\t#f0fee4\nC2\t#abf8fe\nC3\t#a2e0f7\nC4\t#44cdfb\nC5\t#06aadf\nC6\t#54a7e9\nC7\t#3977ca\nC8\t#0f52bd\nC9\t#3349c3\nC10\t#3cbce3\nC11\t#2aded3\nC12\t#1e334e\nC13\t#cde7fe\nC14\t#d5fcf7\nC15\t#21c5c4\nC16\t#1858a2\nC17\t#02d1f3\nC18\t#213244\nC19\t#18869d\nC20\t#1a70a9\nC21\t#bcddfc\nC22\t#6bb1bb\nC23\t#c8e2fd\nC24\t#7ec5f9\nC25\t#a9e8e0\nC26\t#42adcf\nC27\t#d0def9\nC28\t#bdcee8\nC29\t#364a89\nD1\t#acb7ef\nD2\t#868dd3\nD3\t#3554af\nD4\t#162d7b\nD5\t#b34ec6\nD6\t#b37bdc\nD7\t#8758a9\nD8\t#e3d2fe\nD9\t#d5b9f4\nD10\t#301a49\nD11\t#beb9e2\nD12\t#dc99ce\nD13\t#b5038d\nD14\t#862993\nD15\t#2f1f8c\nD16\t#e2e4f0\nD17\t#c7d3f9\nD18\t#9a64b8\nD19\t#d8c2d9\nD20\t#9a35ad\nD21\t#940595\nD22\t#38389a\nD23\t#eadbf8\nD24\t#768ae1\nD25\t#4950c2\nD26\t#d6c6eb\nE1\t#f6d4cb\nE2\t#fcc1dd\nE3\t#f6bde8\nE4\t#e8649e\nE5\t#f0569f\nE6\t#eb4172\nE7\t#c53674\nE8\t#fddbe9\nE9\t#e376c7\nE10\t#d13b95\nE11\t#f7dad4\nE12\t#f693bf\nE13\t#b5026a\nE14\t#fad4bf\nE15\t#f5c9ca\nE16\t#fbf4ec\nE17\t#f7e3ec\nE18\t#f9c8db\nE19\t#f6bbd1\nE20\t#d7c6ce\nE21\t#c09da4\nE22\t#b38c9f\nE23\t#937d8a\nE24\t#debee5\nF1\t#fe9381\nF2\t#f63d4b\nF3\t#ee4e3e\nF4\t#fb2a40\nF5\t#e10328\nF6\t#913635\nF7\t#911932\nF8\t#bb0126\nF9\t#e0677a\nF10\t#874628\nF11\t#592323\nF12\t#f3536b\nF13\t#f45c45\nF14\t#fcadb2\nF15\t#d50527\nF16\t#f8c0a9\nF17\t#e89b7d\nF18\t#d07f4a\nF19\t#be454a\nF20\t#c69495\nF21\t#f2b8c6\nF22\t#f7c3d0\nF23\t#ed806c\nF24\t#e09daf\nF25\t#e84854\nG1\t#ffe4d3\nG2\t#fcc6ac\nG3\t#f1c4a5\nG4\t#dcb387\nG5\t#e7b34e\nG6\t#e3a014\nG7\t#985c3a\nG8\t#713d2f\nG9\t#e4b685\nG10\t#da8c42\nG11\t#dac898\nG12\t#fec993\nG13\t#b2714b\nG14\t#8b684c\nG15\t#f6f8e3\nG16\t#f2d8c1\nG17\t#77544e\nG18\t#ffe3d5\nG19\t#dd7d41\nG20\t#a5452f\nG21\t#b38561\nH1\t#ffffff\nH2\t#fbfbfb\nH3\t#b4b4b4\nH4\t#878787\nH5\t#464648\nH6\t#2c2c2c\nH7\t#010101\nH8\t#e7d6dc\nH9\t#efedee\nH10\t#ebebeb\nH11\t#cdcdcd\nH12\t#fdf6ee\nH13\t#f4edf1\nH14\t#ced7d4\nH15\t#9aa6a6\nH16\t#1b1213\nH17\t#f0eeef\nH18\t#fcfff6\nH19\t#f2eee5\nH20\t#96a09f\nH21\t#f8fbe6\nH22\t#cacad2\nH23\t#9b9c94\nM1\t#bbc6b6\nM2\t#909994\nM3\t#697e81\nM4\t#e0d4bc\nM5\t#d1ccaf\nM6\t#b0aa86\nM7\t#b0a796\nM8\t#ae8082\nM9\t#a68862\nM10\t#c4b3bb\nM11\t#9d7693\nM12\t#644b51\nM13\t#c79266\nM14\t#c27563\nM15\t#747d7a";

function rgbFromHex(hex) {
  var r = parseInt(hex.slice(1, 3), 16);
  var g = parseInt(hex.slice(3, 5), 16);
  var b = parseInt(hex.slice(5, 7), 16);
  return { r: r, g: g, b: b };
}

function labFromRgb(r, g, b) {
  var vr = r / 255, vg = g / 255, vb = b / 255;
  vr = vr > 0.04045 ? Math.pow((vr + 0.055) / 1.055, 2.4) : vr / 12.92;
  vg = vg > 0.04045 ? Math.pow((vg + 0.055) / 1.055, 2.4) : vg / 12.92;
  vb = vb > 0.04045 ? Math.pow((vb + 0.055) / 1.055, 2.4) : vb / 12.92;
  var x = (vr * 0.4124 + vg * 0.3576 + vb * 0.1805) * 100 / 95.047;
  var y = (vr * 0.2126 + vg * 0.7152 + vb * 0.0722) * 100 / 100.0;
  var z = (vr * 0.0193 + vg * 0.1192 + vb * 0.9505) * 100 / 108.883;
  var fx = x > 0.008856 ? Math.pow(x, 1 / 3) : (7.787 * x) + (16 / 116);
  var fy = y > 0.008856 ? Math.pow(y, 1 / 3) : (7.787 * y) + (16 / 116);
  var fz = z > 0.008856 ? Math.pow(z, 1 / 3) : (7.787 * z) + (16 / 116);
  return {
    l: (116 * fy) - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

function luminance(r, g, b) {
  var a = [r, g, b].map(function(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

function parsePalette() {
  return MARD_RAW.split("\n").map(function(line) {
    var parts = line.split("\t");
    var code = parts[0];
    var hex = parts[1];
    var rgb = rgbFromHex(hex);
    var lab = labFromRgb(rgb.r, rgb.g, rgb.b);
    var isDark = luminance(rgb.r, rgb.g, rgb.b) < 0.179;
    return {
      code: code,
      hex: hex,
      rgb: [rgb.r, rgb.g, rgb.b],
      lab: lab,
      isDark: isDark
    };
  });
}

var MARD_PALETTE = parsePalette();

// 颜色数量预设: 从221色中根据色系分布各取N个代表色
var COLOR_QUANTITY_PRESETS = {
  "24": ["A1","A6","A10","A14","B2","B5","B8","B12","C4","C5","C8","C9","D5","D7","D13","E4","E6","F2","F3","F5","G7","H1","H5","H7"],
  "48": null,
  "72": null,
  "96": null,
  "120": null,
  "144": null,
  "221": null
};

function getPaletteForQuantity(quantity) {
  if (!quantity || quantity === "221") return MARD_PALETTE;
  var preset = COLOR_QUANTITY_PRESETS[String(quantity)];
  if (!preset) return MARD_PALETTE;
  return MARD_PALETTE.filter(function(c) { return preset.indexOf(c.code) !== -1; });
}

if (typeof window !== "undefined") {
  window.MARD_PALETTE = MARD_PALETTE;
  window.MARD_RAW = MARD_RAW;
  window.COLOR_QUANTITY_PRESETS = COLOR_QUANTITY_PRESETS;
  window.getPaletteForQuantity = getPaletteForQuantity;
  window.labFromRgb = labFromRgb;
  window.luminance = luminance;
}
