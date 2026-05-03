// 拼豆图纸转换工具 — 主控逻辑

(function () {
  var STATE = {
    images: [],
    currentImageIdx: -1,
    result: null,
    pixelArtMode: true,
    autoAlignColors: true,
    autoFitPixels: false,
    autoCrop: false,
    pixelMultiplier: 1,
    showGridLines: true,
    exportWithLegend: true,
    exportWithLabels: true,
    colorQuantity: "221",
    guideLines: false,
    guideInterval: 5,
    guideColor: "#f54900",
    guideWidth: 2,
  };

  var currentPalette = window.MARD_PALETTE || [];

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return document.querySelectorAll(sel); }

  var uploadArea = $("#uploadArea");
  var fileInput = $("#fileInput");
  var settingsSection = $("#settingsSection");
  var previewEmpty = $("#previewEmpty");
  var previewCanvasWrapper = $("#previewCanvasWrapper");
  var previewCanvas = $("#previewCanvas");
  var gridWidthInput = $("#gridWidth");
  var gridWidthSlider = $("#gridWidthSlider");
  var pixelArtToggle = $("#pixelArtToggle");
  var autoAlignToggle = $("#autoAlignToggle");
  var autoFitToggle = $("#autoFitToggle");
  var autoCropToggle = $("#autoCropToggle");
  var gridLineToggle = $("#gridLineToggle");
  var legendToggle = $("#legendToggle");
  var labelsToggle = $("#labelsToggle");
  var guideToggle = $("#guideToggle");
  var guideOptions = $("#guideOptions");
  var guideInterval = $("#guideInterval");
  var guideColor = $("#guideColor");
  var guideWidth = $("#guideWidth");
  var exportBtn = $("#exportBtn");
  var statsPanel = $("#statsPanel");
  var statsList = $("#statsList");
  var statsTitle = $("#statsTitle");
  var imageThumbs = $("#imageThumbs");

  // ===== 上传 =====
  uploadArea.addEventListener("click", function() { fileInput.click(); });

  uploadArea.addEventListener("dragover", function(e) {
    e.preventDefault();
    uploadArea.classList.add("drag-over");
  });

  uploadArea.addEventListener("dragleave", function() {
    uploadArea.classList.remove("drag-over");
  });

  uploadArea.addEventListener("drop", function(e) {
    e.preventDefault();
    uploadArea.classList.remove("drag-over");
    loadFiles(e.dataTransfer.files);
  });

  fileInput.addEventListener("change", function() {
    loadFiles(fileInput.files);
    fileInput.value = "";
  });

  function loadFiles(fileList) {
    var imageFiles = [];
    for (var i = 0; i < fileList.length; i++) {
      if (fileList[i].type.startsWith("image/")) {
        imageFiles.push(fileList[i]);
      }
    }
    if (imageFiles.length === 0) return;

    var loaded = 0;
    function onLoadComplete() {
      loaded++;
      if (loaded >= imageFiles.length) {
        if (STATE.images.length > 0) {
          STATE.currentImageIdx = Math.max(0, STATE.currentImageIdx === -1 ? 0 : STATE.currentImageIdx);
          settingsSection.style.display = "flex";
          statsPanel.style.display = "flex";
          autoFitGridIfEnabled();
          updatePreview();
          renderThumbs();
        }
      }
    }

    imageFiles.forEach(function(file) {
      var reader = new FileReader();
      reader.onload = function(e) {
        var img = new Image();
        img.onload = function() {
          img._name = file.name;
          STATE.images.push(img);
          onLoadComplete();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function autoFitGridIfEnabled() {
    if (!STATE.autoFitPixels) return;
    var img = STATE.images[STATE.currentImageIdx];
    if (!img) return;
    var w = Math.max(2, Math.min(256, img.naturalWidth));
    gridWidthInput.value = w;
    gridWidthSlider.value = Math.min(w, 128);
  }

  // ===== 缩略图（含删除按钮）=====
  function renderThumbs() {
    if (STATE.images.length === 0) {
      imageThumbs.style.display = "none";
      return;
    }
    imageThumbs.style.display = "flex";
    imageThumbs.innerHTML = "";
    STATE.images.forEach(function(img, idx) {
      var wrap = document.createElement("div");
      wrap.className = "thumb-wrap" + (idx === STATE.currentImageIdx ? " active" : "");
      wrap.title = img._name || ("图片" + (idx + 1));
      wrap.addEventListener("click", function(e) {
        if (e.target.classList.contains("thumb-del")) return;
        STATE.currentImageIdx = idx;
        autoFitGridIfEnabled();
        updatePreview();
        renderThumbs();
      });

      var label = document.createElement("span");
      label.className = "thumb-label";
      label.textContent = idx + 1;
      wrap.appendChild(label);

      var del = document.createElement("span");
      del.className = "thumb-del";
      del.textContent = "\u00D7";
      del.title = "删除此图片";
      del.addEventListener("click", function(ev) {
        ev.stopPropagation();
        deleteImage(idx);
      });
      wrap.appendChild(del);

      imageThumbs.appendChild(wrap);
    });
  }

  function deleteImage(idx) {
    if (STATE.images.length <= 1) {
      STATE.images = [];
      STATE.currentImageIdx = -1;
      STATE.result = null;
      previewEmpty.style.display = "block";
      previewCanvasWrapper.style.display = "none";
      settingsSection.style.display = "none";
      statsPanel.style.display = "none";
      imageThumbs.style.display = "none";
      return;
    }
    STATE.images.splice(idx, 1);
    if (STATE.currentImageIdx >= STATE.images.length) {
      STATE.currentImageIdx = STATE.images.length - 1;
    }
    autoFitGridIfEnabled();
    updatePreview();
    renderThumbs();
  }

  // ===== 设置变更 =====
  function setGridWidth(w) {
    w = Math.max(2, Math.min(256, w));
    gridWidthInput.value = w;
    gridWidthSlider.value = Math.min(w, 128);
  }

  $("#widthPresets").addEventListener("click", function(e) {
    var btn = e.target.closest(".preset-btn");
    if (!btn) return;
    setGridWidth(parseInt(btn.dataset.w));
    updatePreview();
  });

  gridWidthInput.addEventListener("input", function() {
    setGridWidth(parseInt(gridWidthInput.value) || 32);
    updatePreview();
  });

  gridWidthSlider.addEventListener("input", function() {
    setGridWidth(parseInt(gridWidthSlider.value));
    updatePreview();
  });

  // 像素倍率
  $("#multiplierGroup").addEventListener("click", function(e) {
    var btn = e.target.closest(".option-btn");
    if (!btn) return;
    $$("#multiplierGroup .option-btn").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    STATE.pixelMultiplier = parseInt(btn.dataset.value);
    renderCanvas();
  });

  // 颜色数量
  $("#colorQuantityGroup").addEventListener("click", function(e) {
    var btn = e.target.closest(".option-btn");
    if (!btn) return;
    $$("#colorQuantityGroup .option-btn").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    STATE.colorQuantity = btn.dataset.q;
    updatePreview();
  });

  // 像素画模式
  pixelArtToggle.addEventListener("click", function() {
    STATE.pixelArtMode = !STATE.pixelArtMode;
    updateToggle(pixelArtToggle, STATE.pixelArtMode);
    updatePreview();
  });

  // 自动对齐颜色
  autoAlignToggle.addEventListener("click", function() {
    STATE.autoAlignColors = !STATE.autoAlignColors;
    updateToggle(autoAlignToggle, STATE.autoAlignColors);
    if (STATE.autoAlignColors && !STATE.pixelArtMode) {
      STATE.pixelArtMode = true;
      updateToggle(pixelArtToggle, true);
    }
    updatePreview();
  });

  // 自动对齐像素（图片像素=拼豆）
  autoFitToggle.addEventListener("click", function() {
    STATE.autoFitPixels = !STATE.autoFitPixels;
    updateToggle(autoFitToggle, STATE.autoFitPixels);
    if (STATE.autoFitPixels) {
      autoFitGridIfEnabled();
      updatePreview();
    }
  });

  // 自动裁剪
  autoCropToggle.addEventListener("click", function() {
    STATE.autoCrop = !STATE.autoCrop;
    updateToggle(autoCropToggle, STATE.autoCrop);
    updatePreview();
  });

  // 网格线
  gridLineToggle.addEventListener("click", function() {
    STATE.showGridLines = !STATE.showGridLines;
    updateToggle(gridLineToggle, STATE.showGridLines);
    renderCanvas();
  });

  // 导出含图例
  legendToggle.addEventListener("click", function() {
    STATE.exportWithLegend = !STATE.exportWithLegend;
    updateToggle(legendToggle, STATE.exportWithLegend);
  });

  // 导出含行列标签
  labelsToggle.addEventListener("click", function() {
    STATE.exportWithLabels = !STATE.exportWithLabels;
    updateToggle(labelsToggle, STATE.exportWithLabels);
  });

  // 辅助线
  guideToggle.addEventListener("click", function() {
    STATE.guideLines = !STATE.guideLines;
    updateToggle(guideToggle, STATE.guideLines);
    guideOptions.style.display = STATE.guideLines ? "block" : "none";
    renderCanvas();
  });

  guideInterval.addEventListener("input", function() {
    STATE.guideInterval = parseInt(guideInterval.value) || 5;
    renderCanvas();
  });

  guideColor.addEventListener("input", function() {
    STATE.guideColor = guideColor.value;
    renderCanvas();
  });

  guideWidth.addEventListener("change", function() {
    STATE.guideWidth = parseInt(guideWidth.value) || 2;
    renderCanvas();
  });

  function updateToggle(btn, on) {
    btn.textContent = on ? "开" : "关";
    btn.classList.toggle("active", on);
    btn.dataset.on = on ? "true" : "false";
  }

  // ===== 核心转换 =====
  function updatePreview() {
    if (STATE.currentImageIdx < 0 || !STATE.images[STATE.currentImageIdx]) return;

    var img = STATE.images[STATE.currentImageIdx];
    try {
      STATE.result = window.convertImageToBeadPattern(img, {
        gridWidth: parseInt(gridWidthInput.value) || 32,
        pixelArtMode: STATE.pixelArtMode,
        autoAlignColors: STATE.autoAlignColors,
        palette: currentPalette,
        colorQuantity: STATE.colorQuantity,
        autoCrop: STATE.autoCrop,
      });
    } catch (err) {
      console.error("转换失败:", err);
      showToast("转换失败，请重试");
      return;
    }

    previewEmpty.style.display = "none";
    previewCanvasWrapper.style.display = "flex";
    renderCanvas();
    renderStats();
  }

  function renderCanvas() {
    if (!STATE.result) return;

    var grid = STATE.result.grid;
    var scaledGrid = window.scaleGridForMultiplier(grid, STATE.pixelMultiplier);

    var cellSize = Math.max(2, Math.floor(Math.min(800 / scaledGrid[0].length, 700 / scaledGrid.length)));
    var width = scaledGrid[0].length * cellSize;
    var height = scaledGrid.length * cellSize;

    previewCanvas.width = width;
    previewCanvas.height = height;
    previewCanvas.style.width = width + "px";
    previewCanvas.style.height = height + "px";

    var ctx = previewCanvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (var y = 0; y < scaledGrid.length; y++) {
      for (var x = 0; x < scaledGrid[y].length; x++) {
        ctx.fillStyle = scaledGrid[y][x].hex;
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }

    if (STATE.guideLines) {
      ctx.strokeStyle = STATE.guideColor;
      ctx.lineWidth = STATE.guideWidth;
      var actualInterval = STATE.guideInterval * STATE.pixelMultiplier;
      for (var yy = actualInterval; yy < scaledGrid.length; yy += actualInterval) {
        ctx.beginPath();
        ctx.moveTo(0, yy * cellSize);
        ctx.lineTo(width, yy * cellSize);
        ctx.stroke();
      }
      for (var xx = actualInterval; xx < scaledGrid[0].length; xx += actualInterval) {
        ctx.beginPath();
        ctx.moveTo(xx * cellSize, 0);
        ctx.lineTo(xx * cellSize, height);
        ctx.stroke();
      }
    }

    if (STATE.showGridLines && cellSize >= 8) {
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      for (var yy = 0; yy <= scaledGrid.length; yy++) {
        ctx.beginPath();
        ctx.moveTo(0, yy * cellSize);
        ctx.lineTo(width, yy * cellSize);
        ctx.stroke();
      }
      for (var xx = 0; xx <= scaledGrid[0].length; xx++) {
        ctx.beginPath();
        ctx.moveTo(xx * cellSize, 0);
        ctx.lineTo(xx * cellSize, height);
        ctx.stroke();
      }
    }

    if (cellSize >= 18) {
      ctx.font = Math.max(8, Math.floor(cellSize * 0.55)) + "px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (var yy = 0; yy < scaledGrid.length; yy++) {
        for (var xx = 0; xx < scaledGrid[yy].length; xx++) {
          var c = scaledGrid[yy][xx];
          if (c.code === "TRANS") continue;
          ctx.fillStyle = c.isDark ? "#ffffff" : "#000000";
          ctx.fillText(c.code, xx * cellSize + cellSize / 2, yy * cellSize + cellSize / 2);
        }
      }
    }
  }

  // ===== 颜色统计 =====
  function renderStats() {
    if (!STATE.result) return;

    var colorStats = STATE.result.colorStats;
    var total = colorStats.reduce(function(s, c) { return s + c.count; }, 0);

    statsTitle.textContent = "拼豆使用量统计（" + total + "颗）";
    statsList.innerHTML = "";

    if (colorStats.length === 0) {
      statsList.innerHTML = '<div class="stats-empty"><p>暂无颜色数据</p></div>';
      return;
    }

    colorStats.forEach(function(color) {
      var pct = ((color.count / total) * 100).toFixed(1);
      var item = document.createElement("div");
      item.className = "stats-item";
      item.innerHTML =
        '<div class="color-swatch" style="background:' + color.hex + '"></div>' +
        '<span class="color-name">' + (color.name || color.code) + '</span>' +
        '<span class="color-code">' + color.code + '</span>' +
        '<span class="color-count">' + color.count + '颗 (' + pct + '%)</span>';
      statsList.appendChild(item);
    });

    var totalRow = document.createElement("div");
    totalRow.className = "stats-total";
    totalRow.innerHTML = "<span>总计</span><span>" + total + " 颗</span>";
    statsList.appendChild(totalRow);
  }

  // ===== 导出 =====
  exportBtn.addEventListener("click", function() {
    if (!STATE.result) {
      showToast("请先选择一张图片");
      return;
    }
    try {
      var exportCanvas = createExportCanvas();
      var dataUrl = exportCanvas.toDataURL("image/png");
      if (window.electronAPI && window.electronAPI.saveFile) {
        var buffer = dataUrlToBuffer(dataUrl);
        window.electronAPI.saveFile(buffer).then(function() { showToast("图纸已保存"); });
      } else {
        var link = document.createElement("a");
        link.download = "pindou-blueprint-" + STATE.result.gridWidth + "x" + STATE.result.gridHeight + ".png";
        link.href = dataUrl;
        link.click();
        showToast("图纸已下载");
      }
    } catch (err) {
      console.error("导出失败:", err);
      showToast("导出失败，请重试");
    }
  });

  function createExportCanvas() {
    var grid = STATE.result.grid;
    var scaledGrid = window.scaleGridForMultiplier(grid, STATE.pixelMultiplier);

    var gridCols = scaledGrid[0].length;
    var gridRows = scaledGrid.length;

    // 每颗拼豆占 64 像素，且图纸宽度最少 1024px
    var cellSize = 64;
    var minGridW_px = 1024;
    if (gridCols * cellSize < minGridW_px) {
      cellSize = Math.max(4, Math.floor(minGridW_px / gridCols));
    }

    var gridW = gridCols * cellSize;
    var gridH = gridRows * cellSize;

    var showLabels = STATE.exportWithLabels;
    var showLegend = STATE.exportWithLegend;

    var labelW = showLabels ? 32 : 0;
    var labelH = showLabels ? 20 : 0;

    var legendData = showLegend ? STATE.result.colorStats.filter(function(c) { return c.code !== "TRANS"; }) : [];
    var legendW = legendData.length > 0 ? 200 : 0;
    var legendH = legendData.length > 0 ? (20 + legendData.length * 24 + 30) : 0;

    var padX = 20;
    var padY = 20;
    var headerH = 36;
    var imgW = labelW + gridW + (legendW > 0 ? 20 + legendW : 0);
    var imgH = Math.max(labelH + gridH, legendH);

    var totalW = padX * 2 + imgW;
    var totalH = padY + headerH + imgH + padY;

    var canvas = document.createElement("canvas");
    canvas.width = totalW;
    canvas.height = totalH;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, totalW, totalH);

    ctx.font = "bold 18px -apple-system, 'PingFang SC', sans-serif";
    ctx.fillStyle = "#333333";
    ctx.fillText("拼豆图纸  " + STATE.result.gridWidth + " x " + STATE.result.gridHeight + "   总计 " + STATE.result.totalBeads + " 颗", padX, padY + 22);

    var gridOriginX = padX + labelW;
    var gridOriginY = padY + headerH + labelH;

    // 画格子
    for (var y = 0; y < gridRows; y++) {
      for (var x = 0; x < gridCols; x++) {
        ctx.fillStyle = scaledGrid[y][x].hex;
        ctx.fillRect(gridOriginX + x * cellSize, gridOriginY + y * cellSize, cellSize, cellSize);
      }
    }

    // 网格线
    if (STATE.showGridLines) {
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      ctx.lineWidth = 1;
      for (var y = 0; y <= gridRows; y++) {
        ctx.beginPath();
        ctx.moveTo(gridOriginX, gridOriginY + y * cellSize);
        ctx.lineTo(gridOriginX + gridW, gridOriginY + y * cellSize);
        ctx.stroke();
      }
      for (var x = 0; x <= gridCols; x++) {
        ctx.beginPath();
        ctx.moveTo(gridOriginX + x * cellSize, gridOriginY);
        ctx.lineTo(gridOriginX + x * cellSize, gridOriginY + gridH);
        ctx.stroke();
      }
    }

    // 辅助线
    if (STATE.guideLines) {
      ctx.strokeStyle = STATE.guideColor;
      ctx.lineWidth = STATE.guideWidth;
      var actualInterval = STATE.guideInterval * STATE.pixelMultiplier;
      for (var y = actualInterval; y < gridRows; y += actualInterval) {
        ctx.beginPath();
        ctx.moveTo(gridOriginX, gridOriginY + y * cellSize);
        ctx.lineTo(gridOriginX + gridW, gridOriginY + y * cellSize);
        ctx.stroke();
      }
      for (var x = actualInterval; x < gridCols; x += actualInterval) {
        ctx.beginPath();
        ctx.moveTo(gridOriginX + x * cellSize, gridOriginY);
        ctx.lineTo(gridOriginX + x * cellSize, gridOriginY + gridH);
        ctx.stroke();
      }
    }

    // 色号文字
    if (cellSize >= 24) {
      ctx.font = Math.max(9, Math.floor(cellSize * 0.5)) + "px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (var y = 0; y < gridRows; y++) {
        for (var x = 0; x < gridCols; x++) {
          var c = scaledGrid[y][x];
          if (c.code === "TRANS") continue;
          ctx.fillStyle = c.isDark ? "#ffffff" : "#000000";
          ctx.fillText(c.code, gridOriginX + x * cellSize + cellSize / 2, gridOriginY + y * cellSize + cellSize / 2);
        }
      }
    }

    // 行列标签
    if (showLabels) {
      ctx.font = Math.max(8, Math.floor(cellSize * 0.45)) + "px monospace";
      ctx.fillStyle = "#888888";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (var y = 0; y < gridRows; y++) {
        ctx.fillText("" + (y + 1), gridOriginX - labelW / 2, gridOriginY + y * cellSize + cellSize / 2);
      }
      for (var x = 0; x < gridCols; x++) {
        ctx.fillText("" + (x + 1), gridOriginX + x * cellSize + cellSize / 2, gridOriginY - labelH / 2);
      }
    }

    // 颜色图例
    if (legendData.length > 0) {
      var lx = gridOriginX + gridW + 20;
      var ly = padY + headerH;
      var swatchSize = 18;
      ctx.font = "bold 13px -apple-system, sans-serif";
      ctx.fillStyle = "#333333";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("颜色图例", lx, ly);

      legendData.forEach(function(color, i) {
        var iy = ly + 22 + i * 28;
        ctx.fillStyle = color.hex;
        ctx.fillRect(lx, iy, swatchSize, swatchSize);
        ctx.strokeStyle = "#cccccc";
        ctx.lineWidth = 1;
        ctx.strokeRect(lx, iy, swatchSize, swatchSize);

        ctx.font = "11px monospace";
        ctx.fillStyle = "#555555";
        ctx.fillText(color.code + " " + (color.name || ""), lx + swatchSize + 6, iy + 13);
        ctx.fillStyle = "#999999";
        ctx.fillText(color.count + " 颗", lx + swatchSize + 120, iy + 13);
      });

      var totalY = ly + 22 + legendData.length * 28 + 8;
      ctx.font = "bold 12px -apple-system, sans-serif";
      ctx.fillStyle = "#333333";
      var total = legendData.reduce(function(s, c) { return s + c.count; }, 0);
      ctx.fillText("总计: " + total + " 颗", lx, totalY);
    }

    return canvas;
  }

  function dataUrlToBuffer(dataUrl) {
    var base64 = dataUrl.split(",")[1];
    var binary = atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  // ===== 自定义色卡加载 =====
  var loadPaletteBtn = $("#loadPaletteBtn");
  var paletteFileInput = $("#paletteFileInput");

  loadPaletteBtn.addEventListener("click", function() { paletteFileInput.click(); });

  paletteFileInput.addEventListener("change", function() {
    var file = paletteFileInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
      try {
        var palette = JSON.parse(e.target.result);
        if (Array.isArray(palette) && palette.length > 0) {
          if (!palette[0].rgb || !palette[0].hex) {
            showToast("色卡格式不正确，需要 rgb 和 hex 字段");
            return;
          }
          palette.forEach(function(c) {
            if (!c.lab) c.lab = window.labFromRgb(c.rgb[0], c.rgb[1], c.rgb[2]);
            if (c.isDark === undefined) c.isDark = window.luminance(c.rgb[0], c.rgb[1], c.rgb[2]) < 0.179;
          });
          currentPalette = palette;
          window.MARD_PALETTE = palette;
          showToast("已加载 " + palette.length + " 种颜色");
          if (STATE.result) updatePreview();
        } else {
          showToast("色卡格式不正确");
        }
      } catch (err) {
        showToast("JSON解析失败: " + err.message);
      }
    };
    reader.readAsText(file);
    paletteFileInput.value = "";
  });

  // ===== Toast =====
  var toastTimer;
  function showToast(msg) {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { toast.classList.remove("show"); }, 2000);
  }

  // ===== 键盘快捷键 =====
  document.addEventListener("keydown", function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      exportBtn.click();
    }
    if (STATE.images.length <= 1) return;
    if (e.key === "ArrowLeft" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      STATE.currentImageIdx = (STATE.currentImageIdx - 1 + STATE.images.length) % STATE.images.length;
      autoFitGridIfEnabled();
      updatePreview();
      renderThumbs();
    }
    if (e.key === "ArrowRight" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      STATE.currentImageIdx = (STATE.currentImageIdx + 1) % STATE.images.length;
      autoFitGridIfEnabled();
      updatePreview();
      renderThumbs();
    }
  });
})();
