
      /* Safety opener: a tiny, dependency-free fallback. If the main tool
         script below ever fails to run, this still opens every tool when its
         card is tapped. When the main script runs fine it sets
         window.__betMainReady and this fallback steps aside. */
      (function () {
        "use strict";
        var TABS = { merge: "pdfMerge", split: "pdfSplit", rotate: "pdfRotate", compress: "pdfCompress", organize: "pdfOrganize", numbers: "pdfNumbers", watermark: "pdfWatermark", img2pdf: "pdfImg2Pdf", pdf2img: "pdf2Img", text: "pdfText", summary: "pdfSummary", create: "pdfCreate", info: "pdfInfo", scan: "pdfScan", repair: "pdfRepair", pdf2word: "pdfWord", pdf2ppt: "pdfPpt", pdf2excel: "pdfExcel", word2pdf: "pdfWordIn", ppt2pdf: "pdfPptIn", excel2pdf: "pdfExcelIn", html2pdf: "pdfHtml", pdfa: "pdfA", pdf2md: "pdfMd", edit: "pdfEdit", sign: "pdfSign", crop: "pdfCrop", redact: "pdfRedact", forms: "pdfForms", unlock: "pdfUnlock", protect: "pdfProtect", ocr: "pdfOcr", compare: "pdfCompare", translate: "pdfTranslate" };
        var NAMES = { merge: "Merge PDF", split: "Split PDF", rotate: "Rotate PDF", compress: "Compress PDF", organize: "Organize PDF", numbers: "Page numbers", watermark: "Watermark", img2pdf: "JPG to PDF", pdf2img: "PDF to JPG", text: "PDF to Text", summary: "AI Summarizer", create: "Create PDF", info: "PDF Info", scan: "Scan to PDF", repair: "Repair PDF", pdf2word: "PDF to Word", pdf2ppt: "PDF to PowerPoint", pdf2excel: "PDF to Excel", word2pdf: "Word to PDF", ppt2pdf: "PowerPoint to PDF", excel2pdf: "Excel to PDF", html2pdf: "HTML to PDF", pdfa: "PDF to PDF/A", pdf2md: "PDF to Markdown", edit: "Edit PDF", sign: "Sign PDF", crop: "Crop PDF", redact: "Redact PDF", forms: "PDF Forms", unlock: "Unlock PDF", protect: "Protect PDF", ocr: "OCR PDF", compare: "Compare PDF", translate: "Translate PDF" };
        function byId(id) { return document.getElementById(id); }
        function activatePdf(k) {
          if (k !== "home" && !TABS[k]) k = "home";
          Object.keys(TABS).forEach(function (key) { var el = byId(TABS[key]); if (el) el.hidden = key !== k; });
          var home = byId("pdfHome"); if (home) home.hidden = k !== "home";
          var bar = byId("pdfBackBar"); if (bar) bar.hidden = k === "home";
          if (k !== "home") { var n = byId("pdfCurName"); if (n) n.textContent = NAMES[k] || ""; }
        }
        function closeSheet() {
          var sheet = byId("sheet"), bd = byId("sheetBackdrop");
          if (sheet) { sheet.classList.remove("open"); setTimeout(function () { sheet.hidden = true; }, 200); }
          if (bd) bd.classList.remove("open");
          document.body.style.overflow = "";
        }
        document.addEventListener("click", function (e) {
          if (window.__betMainReady) return;
          if (!e.target || !e.target.closest) return;
          var opener = e.target.closest("[data-open-tool]");
          if (opener) {
            var key = opener.getAttribute("data-open-tool");
            var sheet = byId("sheet"), bd = byId("sheetBackdrop");
            if (!sheet) return;
            var panels = document.querySelectorAll(".panel");
            for (var i = 0; i < panels.length; i++) panels[i].classList.remove("active");
            var panel = byId("panel-" + key); if (panel) panel.classList.add("active");
            var sub = opener.getAttribute("data-pdf-open");
            if (key === "pdf") {
              activatePdf(sub || "home");
              if (sub && NAMES[sub]) { byId("sheetTitle").textContent = NAMES[sub]; byId("sheetSub").textContent = "PDF Studio"; }
            } else {
              var h = opener.querySelector("h3");
              if (h) byId("sheetTitle").textContent = h.textContent;
            }
            sheet.hidden = false;
            requestAnimationFrame(function () { sheet.classList.add("open"); if (bd) bd.classList.add("open"); });
            document.body.style.overflow = "hidden";
            return;
          }
          if (e.target.closest("#sheetClose") || e.target.id === "sheetBackdrop") { closeSheet(); return; }
          var tile = e.target.closest("[data-pdf-tab]");
          if (tile) { activatePdf(tile.getAttribute("data-pdf-tab")); return; }
          if (e.target.closest("#pdfBackBtn")) activatePdf("home");
        });
        document.addEventListener("keydown", function (e) {
          if (window.__betMainReady) return;
          if (e.key === "Escape") { var s = byId("sheet"); if (s && !s.hidden) closeSheet(); }
        });
      })();
    