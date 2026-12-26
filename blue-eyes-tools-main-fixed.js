
      "use strict";
      var $ = function (id) { return document.getElementById(id); };
      var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

      function fmtNum(n, maxDp) {
        if (!isFinite(n)) return "—";
        var dp = maxDp == null ? 6 : maxDp;
        var r = Math.round(n * Math.pow(10, dp)) / Math.pow(10, dp);
        return r.toLocaleString("en-US", { maximumFractionDigits: dp });
      }
      function fmtBytes(b) {
        if (b == null || !isFinite(b)) return "—";
        if (b < 1024) return b + " B";
        if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
        return (b / (1024 * 1024)).toFixed(2) + " MB";
      }
      function downloadBlob(blob, name) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      }
      function copyText(text, msgEl, okMsg) {
        function done() { if (msgEl) { msgEl.textContent = okMsg || "Copied to clipboard."; msgEl.className = "msg ok"; } }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(); });
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); } catch (e) { if (msgEl) { msgEl.textContent = "Copy failed — select the text manually."; msgEl.className = "msg err"; } }
          ta.remove();
        }
      }

      /* ================= Sheet ================= */
      var TOOLS = {
        unit:     { title: "Free Unit Converter", sub: "Converters", icon: "ic-blue", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>' },
        typing:   { title: "Free Typing Test", sub: "Text & Writing", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/></svg>' },
        pdf:      { title: "Free PDF Studio — 35 Tools", sub: "PDF Studio · Smart on-device features", icon: "ic-rose", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h2"/></svg>' },
        templates:{ title: "Free Spreadsheet Templates", sub: "Templates", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>' },
        image:    { title: "Free Image Compressor", sub: "PDF Studio", icon: "ic-amber", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L6 21"/></svg>' },
        password: { title: "Free Password Generator", sub: "Generators", icon: "ic-blue", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.6"/></svg>' },
        qr:       { title: "Free QR Code Generator", sub: "Generators", icon: "ic-rose", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/></svg>' },
        words:    { title: "Free Word Counter", sub: "Text & Writing", icon: "ic-amber", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>' },
        json:     { title: "Free JSON Formatter", sub: "Text & Writing", icon: "ic-blue", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1"/><path d="M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/></svg>' },
        age:      { title: "Free Age Calculator", sub: "Converters", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>' },
        bmi:      { title: "Free BMI Calculator", sub: "Converters", icon: "ic-rose", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1.5 13.5a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' },
        percent:  { title: "Free Percentage Calculator", sub: "Converters", icon: "ic-amber", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>' },
        currency: { title: "Free Currency Converter", sub: "Converters", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>' },
        emi:      { title: "Free EMI Calculator", sub: "Converters", icon: "ic-blue", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>' },
        resize:   { title: "Free Image Resizer", sub: "Image tools", icon: "ic-amber", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>' },
        color:    { title: "Free Color Picker & Palette", sub: "Generators", icon: "ic-rose", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s6.5 7 6.5 11.3a6.5 6.5 0 0 1-13 0C5.5 9.7 12 2.7 12 2.7z"/></svg>' },
        calc:     { title: "Free Calculators", sub: "Group · Age, BMI, Percentage, Currency & EMI", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>' },
        texttools:{ title: "Free Text Tools", sub: "Group · Word Counter, JSON & Typing", icon: "ic-amber", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>' },
        authority: { title: "Free Website Authority Checker", sub: "SEO · PageRank Checker", icon: "ic-teal", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19a9 9 0 1 1 14 0"/><path d="m12 15 3.5-5.5"/></svg>' }
      };
      var sheet = $("sheet"), backdrop = $("sheetBackdrop"), lastFocus = null;
      function openTool(key) {
        var t = TOOLS[key]; if (!t) return;
        $$(".panel").forEach(function (p) { p.classList.remove("active"); });
        var panel = $("panel-" + key); if (panel) panel.classList.add("active");
        $("sheetTitle").textContent = t.title;
        $("sheetSub").textContent = t.sub;
        var ic = $("sheetIcon"); ic.className = "ic " + t.icon; ic.innerHTML = t.svg;
        lastFocus = document.activeElement;
        sheet.hidden = false;
        requestAnimationFrame(function () { sheet.classList.add("open"); backdrop.classList.add("open"); });
        document.body.style.overflow = "hidden";
        sheet.scrollTop = 0;
        $("sheetClose").focus();
        if (key === "typing") resetTyping();
        if (key === "password" && !$("pwOut").value) genPassword();
        if (key === "age" && !$("ageAt").value) { var today = new Date(); $("ageAt").value = today.toISOString().slice(0, 10); }
        if (key === "currency") loadCurRates();
      }
      function closeTool() {
        sheet.classList.remove("open"); backdrop.classList.remove("open");
        document.body.style.overflow = "";
        setTimeout(function () { sheet.hidden = true; }, 200);
        stopTypingTimer();
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }
      document.addEventListener("click", function (e) {
        var opener = e.target.closest("[data-open-tool]");
        if (opener) {
          openTool(opener.getAttribute("data-open-tool"));
          var sub = opener.getAttribute("data-pdf-open");
          if (typeof activatePdfTab === "function") activatePdfTab(sub || "home");
          if (sub && typeof PDF_NAMES !== "undefined" && PDF_NAMES[sub]) {
            $("sheetTitle").textContent = PDF_NAMES[sub];
            $("sheetSub").textContent = "PDF Studio";
          }
        }
      });
      $("sheetClose").addEventListener("click", closeTool);
      backdrop.addEventListener("click", closeTool);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) closeTool(); });

      /* ================= Search & filter ================= */
      var currentFilter = "all";
      function applyFilter() {
        var q = $("toolSearch").value.trim().toLowerCase();
        var visible = 0;
        $$("#toolGrid .card").forEach(function (card) {
          var show;
          if (q) {
            /* Search looks through every tool — the trending cards, the
               group cards and every tool that lives inside a group. */
            var hay = (card.querySelector("h3").textContent + " " + (card.getAttribute("data-keys") || "")).toLowerCase();
            show = hay.indexOf(q) !== -1;
          } else if (currentFilter === "all") {
            /* Home view: only the trending cards and the group cards. */
            show = !card.classList.contains("in-group");
          } else {
            show = card.getAttribute("data-cat") === currentFilter;
          }
          card.style.display = show ? "flex" : "none";
          if (show) visible++;
        });
        $("toolCount").textContent = visible + (visible === 1 ? " tool" : " tools");
        $("noResults").style.display = visible === 0 ? "block" : "none";
      }
      function setFilter(f) {
        currentFilter = f;
        $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-filter") === f ? "true" : "false"); });
        applyFilter();
      }
      $$(".chip").forEach(function (c) { c.addEventListener("click", function () { setFilter(c.getAttribute("data-filter")); }); });
      $$("[data-nav-filter]").forEach(function (a) {
        a.addEventListener("click", function () { setFilter(a.getAttribute("data-nav-filter")); });
      });
      $("toolSearch").addEventListener("input", applyFilter);
      applyFilter();

      /* ================= Mini converter ================= */
      var MINI = {
        "mi-km": { f: function (v) { return v * 1.609344; }, from: "miles", to: "kilometres", sym: "km" },
        "km-mi": { f: function (v) { return v / 1.609344; }, from: "kilometres", to: "miles", sym: "mi" },
        "lb-kg": { f: function (v) { return v * 0.45359237; }, from: "pounds", to: "kilograms", sym: "kg" },
        "kg-lb": { f: function (v) { return v / 0.45359237; }, from: "kilograms", to: "pounds", sym: "lb" },
        "f-c":   { f: function (v) { return (v - 32) * 5 / 9; }, from: "°F", to: "°C", sym: "°C" },
        "c-f":   { f: function (v) { return v * 9 / 5 + 32; }, from: "°C", to: "°F", sym: "°F" },
        "in-cm": { f: function (v) { return v * 2.54; }, from: "inches", to: "centimetres", sym: "cm" },
        "ft-m":  { f: function (v) { return v * 0.3048; }, from: "feet", to: "metres", sym: "m" }
      };
      function miniConvert() {
        var pair = MINI[$("miniPair").value];
        var v = parseFloat($("miniVal").value);
        if (!pair || isNaN(v)) { $("miniOut").textContent = "—"; $("miniNote").textContent = "Enter a value to convert"; return; }
        var r = pair.f(v);
        $("miniOut").textContent = fmtNum(r, 4) + " " + pair.sym;
        $("miniNote").textContent = fmtNum(v, 4) + " " + pair.from + " = " + fmtNum(r, 4) + " " + pair.to;
      }
      $("miniVal").addEventListener("input", miniConvert);
      $("miniPair").addEventListener("change", miniConvert);
      miniConvert();

      /* ================= Unit Converter ================= */
      var UNITS = {
        length: { base: "Metre", units: [
          ["Millimetre", 0.001, "mm"], ["Centimetre", 0.01, "cm"], ["Metre", 1, "m"], ["Kilometre", 1000, "km"],
          ["Inch", 0.0254, "in"], ["Foot", 0.3048, "ft"], ["Yard", 0.9144, "yd"], ["Mile", 1609.344, "mi"]
        ]},
        weight: { base: "Kilogram", units: [
          ["Gram", 0.001, "g"], ["Kilogram", 1, "kg"], ["Tonne", 1000, "t"],
          ["Ounce", 0.028349523125, "oz"], ["Pound", 0.45359237, "lb"], ["Stone", 6.35029318, "st"]
        ]},
        temp: { base: "Celsius", units: [
          ["Celsius", null, "°C"], ["Fahrenheit", null, "°F"], ["Kelvin", null, "K"]
        ]},
        area: { base: "Square metre", units: [
          ["Square centimetre", 0.0001, "cm²"], ["Square metre", 1, "m²"], ["Hectare", 10000, "ha"], ["Square kilometre", 1000000, "km²"],
          ["Square inch", 0.00064516, "in²"], ["Square foot", 0.09290304, "ft²"], ["Acre", 4046.8564224, "ac"]
        ]},
        volume: { base: "Litre", units: [
          ["Millilitre", 0.001, "ml"], ["Litre", 1, "L"], ["Cubic metre", 1000, "m³"],
          ["Teaspoon (US)", 0.00492892159375, "tsp"], ["Tablespoon (US)", 0.01478676478125, "tbsp"],
          ["Cup (US)", 0.2365882365, "cup"], ["Gallon (US)", 3.785411784, "gal"], ["Gallon (UK)", 4.54609, "gal UK"]
        ]},
        speed: { base: "Metres per second", units: [
          ["Metres / second", 1, "m/s"], ["Kilometres / hour", 0.277777778, "km/h"], ["Miles / hour", 0.44704, "mph"], ["Knot", 0.514444444, "kn"]
        ]},
        time: { base: "Second", units: [
          ["Millisecond", 0.001, "ms"], ["Second", 1, "s"], ["Minute", 60, "min"], ["Hour", 3600, "h"], ["Day", 86400, "d"], ["Week", 604800, "wk"]
        ]},
        data: { base: "Byte", units: [
          ["Bit", 0.125, "bit"], ["Byte", 1, "B"], ["Kilobyte", 1000, "KB"], ["Megabyte", 1000000, "MB"],
          ["Gigabyte", 1000000000, "GB"], ["Terabyte", 1000000000000, "TB"],
          ["Kibibyte", 1024, "KiB"], ["Mebibyte", 1048576, "MiB"], ["Gibibyte", 1073741824, "GiB"]
        ]}
      };
      var ucat = "length";
      function tempToC(v, sym) { if (sym === "°F") return (v - 32) * 5 / 9; if (sym === "K") return v - 273.15; return v; }
      function tempFromC(c, sym) { if (sym === "°F") return c * 9 / 5 + 32; if (sym === "K") return c + 273.15; return c; }
      function fillUnitSelects() {
        var list = UNITS[ucat].units;
        var from = $("unitFrom"), to = $("unitTo");
        from.innerHTML = ""; to.innerHTML = "";
        list.forEach(function (u, i) {
          var o1 = document.createElement("option"); o1.value = i; o1.textContent = u[0] + " (" + u[2] + ")"; from.appendChild(o1);
          var o2 = document.createElement("option"); o2.value = i; o2.textContent = u[0] + " (" + u[2] + ")"; to.appendChild(o2);
        });
        var defaults = { length: [7, 3], weight: [4, 1], temp: [1, 0], area: [5, 1], volume: [6, 1], speed: [2, 1], time: [3, 2], data: [3, 2] };
        var d = defaults[ucat] || [0, 1];
        from.value = d[0]; to.value = d[1];
      }
      function convertUnit(source) {
        var list = UNITS[ucat].units;
        var fi = parseInt($("unitFrom").value, 10), ti = parseInt($("unitTo").value, 10);
        var f = list[fi], t = list[ti];
        var fromEl = $("unitFromVal"), toEl = $("unitToVal");
        var inputEl = source === "to" ? toEl : fromEl;
        var v = parseFloat(inputEl.value);
        if (isNaN(v)) { $("unitResult").textContent = "Enter a value to convert"; $("unitFormula").textContent = ""; renderUnitCommon(); return; }
        var result;
        if (ucat === "temp") {
          result = source === "to" ? tempFromC(tempToC(v, t[2]), f[2]) : tempFromC(tempToC(v, f[2]), t[2]);
          // recompute cleanly below
          if (source === "to") { var back = tempToC(v, t[2]); result = tempFromC(back, f[2]); fromEl.value = trimNum(result); }
          else { var c = tempToC(v, f[2]); result = tempFromC(c, t[2]); toEl.value = trimNum(result); }
        } else if (source === "to") {
          result = v * t[1] / f[1];
          fromEl.value = trimNum(result);
        } else {
          result = v * f[1] / t[1];
          toEl.value = trimNum(result);
        }
        var fromVal = parseFloat(fromEl.value), toVal = parseFloat(toEl.value);
        $("unitResult").textContent = fmtNum(fromVal) + " " + f[2] + " = " + fmtNum(toVal) + " " + t[2];
        if (ucat === "temp") {
          $("unitFormula").textContent = "°F = °C × 9/5 + 32 · K = °C + 273.15";
        } else {
          $("unitFormula").textContent = "1 " + f[2] + " = " + fmtNum(f[1] / t[1], 8) + " " + t[2];
        }
        renderUnitCommon();
      }
      function trimNum(n) {
        if (!isFinite(n)) return "";
        return String(Math.round(n * 1e10) / 1e10);
      }
      function renderUnitCommon() {
        var list = UNITS[ucat].units;
        var fi = parseInt($("unitFrom").value, 10);
        var f = list[fi];
        var v = parseFloat($("unitFromVal").value);
        var box = $("unitCommon");
        box.innerHTML = "";
        if (isNaN(v)) return;
        list.forEach(function (u, i) {
          if (i === fi) return;
          var val;
          if (ucat === "temp") val = tempFromC(tempToC(v, f[2]), u[2]);
          else val = v * f[1] / u[1];
          var d = document.createElement("div");
          d.className = "stat";
          d.innerHTML = '<div class="v" style="font-size:1.02rem"></div><div class="k"></div>';
          d.querySelector(".v").textContent = fmtNum(val, 6) + " " + u[2];
          d.querySelector(".k").textContent = u[0];
          box.appendChild(d);
        });
      }
      $$("#unitTabs [data-ucat]").forEach(function (b) {
        b.addEventListener("click", function () {
          $$("#unitTabs [data-ucat]").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
          b.setAttribute("aria-selected", "true");
          ucat = b.getAttribute("data-ucat");
          fillUnitSelects();
          convertUnit("from");
        });
      });
      $("unitFromVal").addEventListener("input", function () { convertUnit("from"); });
      $("unitToVal").addEventListener("input", function () { convertUnit("to"); });
      $("unitFrom").addEventListener("change", function () { convertUnit("from"); });
      $("unitTo").addEventListener("change", function () { convertUnit("from"); });
      $("unitSwap").addEventListener("click", function () {
        var a = $("unitFrom").value; $("unitFrom").value = $("unitTo").value; $("unitTo").value = a;
        convertUnit("from");
      });
      $("unitCopy").addEventListener("click", function () { copyText($("unitResult").textContent, null); });
      fillUnitSelects();
      convertUnit("from");

      /* ================= Typing test ================= */
      var PASSAGES = [
        "The quick brown fox jumps over the lazy dog while the sun climbs over the quiet hills and the whole village slowly wakes to the sound of birds and fresh bread from the corner bakery.",
        "Good tools save time every single day. A fast converter, a clean PDF and a strong password are small things, but together they make work feel lighter and life a little bit easier.",
        "Practice makes typing faster and calmer. Keep your eyes on the screen, rest your fingers on the home row, and let accuracy come first because speed always follows steady practice.",
        "The train rolled through green fields and small towns as passengers read books, sipped tea and watched the clouds drift past the windows on a bright and peaceful morning journey.",
        "Every expert was once a beginner who refused to give up. Small steps taken daily build real skill, and real skill turns hard problems into simple routines that anyone can follow."
      ];
      var typeDuration = 30, typeTarget = "", typeTimer = null, typeEnd = 0, typeStarted = false, typeDone = false;
      function renderTypeText() {
        var typed = $("typeInput").value;
        var html = "";
        for (var i = 0; i < typeTarget.length; i++) {
          var ch = typeTarget[i];
          var cls = "";
          if (i < typed.length) cls = typed[i] === ch ? "done" : "wrong";
          else if (i === typed.length && !typeDone) cls = "current";
          html += '<span class="' + cls + '">' + (ch === " " ? " " : ch.replace(/&/g, "&amp;").replace(/</g, "&lt;")) + "</span>";
        }
        $("typeText").innerHTML = html;
      }
      function typeStats() {
        var typed = $("typeInput").value;
        var correct = 0;
        for (var i = 0; i < typed.length && i < typeTarget.length; i++) if (typed[i] === typeTarget[i]) correct++;
        var elapsed = typeStarted ? (typeDuration - Math.max(0, Math.ceil((typeEnd - Date.now()) / 1000))) : 0;
        if (typeDone) elapsed = typeDuration;
        var mins = elapsed / 60;
        var wpm = mins > 0 ? Math.round((correct / 5) / mins) : 0;
        var acc = typed.length ? Math.round(correct / typed.length * 100) : 100;
        return { wpm: wpm, acc: acc, correct: correct, typed: typed.length };
      }
      function updateTypeLive() {
        var s = typeStats();
        $("typeWpm").textContent = s.wpm;
        $("typeAcc").textContent = s.acc + "%";
      }
      function finishTyping() {
        if (typeDone) return;
        typeDone = true;
        stopTypingTimer();
        $("typeTime").textContent = "0";
        var s = typeStats();
        $("typeFinalWpm").textContent = s.wpm;
        $("typeFinalDetail").textContent = "Accuracy " + s.acc + "% · " + s.correct + " correct characters out of " + s.typed + " typed in " + typeDuration + " seconds.";
        var typedAll = $("typeInput").value, errMap = {}, ei, kk;
        for (ei = 0; ei < typedAll.length && ei < typeTarget.length; ei++) {
          if (typedAll[ei] !== typeTarget[ei]) { kk = typeTarget[ei] === " " ? "space" : typeTarget[ei]; errMap[kk] = (errMap[kk] || 0) + 1; }
        }
        var weakKeys = Object.keys(errMap).sort(function (a, b) { return errMap[b] - errMap[a]; }).slice(0, 5);
        $("typeWeak").textContent = weakKeys.length
          ? "Smart practice tip — keys to practise: " + weakKeys.map(function (k) { return "“" + k + "” (" + errMap[k] + "×)"; }).join(", ") + "."
          : "Smart practice tip — no missed keys at all. Try the 60-second test for a bigger challenge.";
        $("typeResult").hidden = false;
        $("typeInput").disabled = true;
        renderTypeText();
      }
      function stopTypingTimer() { if (typeTimer) { clearInterval(typeTimer); typeTimer = null; } }
      function resetTyping() {
        stopTypingTimer();
        typeStarted = false; typeDone = false;
        typeTarget = PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
        var inp = $("typeInput");
        inp.value = ""; inp.disabled = false;
        $("typeTime").textContent = typeDuration;
        $("typeWpm").textContent = "0";
        $("typeAcc").textContent = "100%";
        $("typeResult").hidden = true;
        renderTypeText();
      }
      $("typeInput").addEventListener("input", function () {
        if (typeDone) return;
        if (!typeStarted) {
          typeStarted = true;
          typeEnd = Date.now() + typeDuration * 1000;
          typeTimer = setInterval(function () {
            var left = Math.max(0, Math.ceil((typeEnd - Date.now()) / 1000));
            $("typeTime").textContent = left;
            updateTypeLive();
            if (left <= 0) finishTyping();
          }, 200);
        }
        renderTypeText();
        updateTypeLive();
        if ($("typeInput").value.length >= typeTarget.length) finishTyping();
      });
      $("typeRestart").addEventListener("click", function () { resetTyping(); $("typeInput").focus(); });
      function setTypeDuration(d) {
        typeDuration = d;
        $("type30").setAttribute("aria-selected", d === 30 ? "true" : "false");
        $("type60").setAttribute("aria-selected", d === 60 ? "true" : "false");
        resetTyping();
      }
      $("type30").addEventListener("click", function () { setTypeDuration(30); });
      $("type60").addEventListener("click", function () { setTypeDuration(60); });
      resetTyping();

      /* ================= PDF tools ================= */
      function pdfLibReady(msgEl) {
        if (typeof PDFLib === "undefined") {
          if (msgEl) { msgEl.textContent = "The PDF engine could not load — check your internet connection and try again."; msgEl.className = "msg err"; }
          return false;
        }
        return true;
      }
      function wireDrop(dropEl, inputEl, onFiles) {
        if (!dropEl) return;
        ["dragover", "dragenter"].forEach(function (ev) { dropEl.addEventListener(ev, function (e) { e.preventDefault(); dropEl.classList.add("drag"); }); });
        ["dragleave", "drop"].forEach(function (ev) { dropEl.addEventListener(ev, function (e) { e.preventDefault(); dropEl.classList.remove("drag"); }); });
        dropEl.addEventListener("drop", function (e) {
          var files = e.dataTransfer && e.dataTransfer.files;
          if (files && files.length) onFiles(files);
        });
        if (inputEl) inputEl.addEventListener("change", function () { if (inputEl.files.length) onFiles(inputEl.files); });
      }
      var PDF_TABS = { merge: "pdfMerge", split: "pdfSplit", rotate: "pdfRotate", compress: "pdfCompress", organize: "pdfOrganize", numbers: "pdfNumbers", watermark: "pdfWatermark", img2pdf: "pdfImg2Pdf", pdf2img: "pdf2Img", text: "pdfText", summary: "pdfSummary", create: "pdfCreate", info: "pdfInfo",
        scan: "pdfScan", repair: "pdfRepair", pdf2word: "pdfWord", pdf2ppt: "pdfPpt", pdf2excel: "pdfExcel", word2pdf: "pdfWordIn", ppt2pdf: "pdfPptIn", excel2pdf: "pdfExcelIn", html2pdf: "pdfHtml", pdfa: "pdfA", pdf2md: "pdfMd",
        edit: "pdfEdit", sign: "pdfSign", crop: "pdfCrop", redact: "pdfRedact", forms: "pdfForms", unlock: "pdfUnlock", protect: "pdfProtect", ocr: "pdfOcr", compare: "pdfCompare", translate: "pdfTranslate" };
      var PDF_NAMES = { merge: "Merge PDF", split: "Split PDF", rotate: "Rotate PDF", compress: "Compress PDF", organize: "Organize PDF", numbers: "Page numbers", watermark: "Watermark", img2pdf: "JPG to PDF", pdf2img: "PDF to JPG", text: "PDF to Text", summary: "AI Summarizer", create: "Create PDF", info: "PDF Info",
        scan: "Scan to PDF", repair: "Repair PDF", pdf2word: "PDF to Word", pdf2ppt: "PDF to PowerPoint", pdf2excel: "PDF to Excel", word2pdf: "Word to PDF", ppt2pdf: "PowerPoint to PDF", excel2pdf: "Excel to PDF", html2pdf: "HTML to PDF", pdfa: "PDF to PDF/A", pdf2md: "PDF to Markdown",
        edit: "Edit PDF", sign: "Sign PDF", crop: "Crop PDF", redact: "Redact PDF", forms: "PDF Forms", unlock: "Unlock PDF", protect: "Protect PDF", ocr: "OCR PDF", compare: "Compare PDF", translate: "Translate PDF" };
      function fmtB(cls, inner) { return '<span class="fmt ' + cls + '">' + inner + '</span>'; }
      var FMT = {
        pdf: fmtB("fmt-pdf", "PDF"), pdfa: fmtB("fmt-pdf", "PDF/A"),
        word: fmtB("fmt-word", "<i>W</i>Word"), excel: fmtB("fmt-excel", "<i>X</i>Excel"),
        ppt: fmtB("fmt-ppt", "<i>P</i>PowerPoint"), jpg: fmtB("fmt-jpg", "JPG"),
        photo: fmtB("fmt-img", "Photo"), html: fmtB("fmt-html", "HTML"),
        txt: fmtB("fmt-txt", "TXT"), md: fmtB("fmt-md", "MD")
      };
      function fmtPair(a, b) { return b ? a + '<span class="fmt-arrow">&rarr;</span>' + b : a; }
      var PDF_LOGOS = { merge: FMT.pdf, split: FMT.pdf, rotate: FMT.pdf, compress: FMT.pdf, organize: FMT.pdf, numbers: FMT.pdf, watermark: FMT.pdf, img2pdf: fmtPair(FMT.jpg, FMT.pdf), pdf2img: fmtPair(FMT.pdf, FMT.jpg), text: fmtPair(FMT.pdf, FMT.txt), summary: FMT.pdf, create: FMT.pdf, info: FMT.pdf,
        scan: fmtPair(FMT.photo, FMT.pdf), repair: FMT.pdf, pdf2word: fmtPair(FMT.pdf, FMT.word), pdf2ppt: fmtPair(FMT.pdf, FMT.ppt), pdf2excel: fmtPair(FMT.pdf, FMT.excel), word2pdf: fmtPair(FMT.word, FMT.pdf), ppt2pdf: fmtPair(FMT.ppt, FMT.pdf), excel2pdf: fmtPair(FMT.excel, FMT.pdf), html2pdf: fmtPair(FMT.html, FMT.pdf), pdfa: fmtPair(FMT.pdf, FMT.pdfa), pdf2md: fmtPair(FMT.pdf, FMT.md),
        edit: FMT.pdf, sign: FMT.pdf, crop: FMT.pdf, redact: FMT.pdf, forms: FMT.pdf, unlock: FMT.pdf, protect: FMT.pdf, ocr: fmtPair(FMT.pdf, FMT.txt), compare: FMT.pdf, translate: FMT.pdf };
      function activatePdfTab(k) {
        if (k !== "home" && !PDF_TABS[k]) k = "home";
        Object.keys(PDF_TABS).forEach(function (key) { var el = $(PDF_TABS[key]); if (el) el.hidden = key !== k; });
        var home = $("pdfHome"); if (home) home.hidden = k !== "home";
        var bar = $("pdfBackBar"); if (bar) bar.hidden = k === "home";
        if (k !== "home") { $("pdfCurName").textContent = PDF_NAMES[k] || ""; var lg = $("pdfCurLogos"); if (lg) lg.innerHTML = PDF_LOGOS[k] || ""; }
        var panel = $("panel-pdf"); if (panel) panel.scrollTop = 0;
      }
      $$("[data-pdf-tab]").forEach(function (b) {
        b.addEventListener("click", function () { activatePdfTab(b.getAttribute("data-pdf-tab")); });
      });
      $("pdfBackBtn").addEventListener("click", function () { activatePdfTab("home"); });
      $("pdfToolSearch").addEventListener("input", function () {
        var q = $("pdfToolSearch").value.trim().toLowerCase(), anyVisible = false;
        $$("#pdfHome .pdf-tile").forEach(function (tile) {
          var show = !q || tile.textContent.toLowerCase().indexOf(q) !== -1;
          tile.style.display = show ? "" : "none";
          if (show) anyVisible = true;
        });
        $$("#pdfHome [data-pdf-group]").forEach(function (g) {
          var any = $$(".pdf-tile", g).some(function (t) { return t.style.display !== "none"; });
          g.style.display = any ? "" : "none";
        });
        $("pdfHomeMsg").textContent = anyVisible ? "" : "No PDF tool matches that — try “merge”, “sign” or “ocr”.";
        $("pdfHomeMsg").className = "msg" + (anyVisible ? "" : " err");
      });
      // Merge
      var mergeFileArr = [];
      function renderMergeList() {
        var ul = $("mergeList"); ul.innerHTML = "";
        mergeFileArr.forEach(function (f, i) {
          var li = document.createElement("li");
          var name = document.createElement("span"); name.textContent = (i + 1) + ". " + f.name;
          var sz = document.createElement("span"); sz.className = "sz"; sz.textContent = fmtBytes(f.size);
          var up = document.createElement("button"); up.type = "button"; up.className = "move"; up.textContent = "↑"; up.disabled = i === 0; up.setAttribute("aria-label", "Move " + f.name + " up");
          up.addEventListener("click", function () { var t = mergeFileArr[i - 1]; mergeFileArr[i - 1] = mergeFileArr[i]; mergeFileArr[i] = t; renderMergeList(); });
          var dn = document.createElement("button"); dn.type = "button"; dn.className = "move"; dn.textContent = "↓"; dn.disabled = i === mergeFileArr.length - 1; dn.setAttribute("aria-label", "Move " + f.name + " down");
          dn.addEventListener("click", function () { var t = mergeFileArr[i + 1]; mergeFileArr[i + 1] = mergeFileArr[i]; mergeFileArr[i] = t; renderMergeList(); });
          var del = document.createElement("button"); del.type = "button"; del.textContent = "✕"; del.setAttribute("aria-label", "Remove " + f.name);
          del.addEventListener("click", function () { mergeFileArr.splice(i, 1); renderMergeList(); });
          li.appendChild(name); li.appendChild(sz); li.appendChild(up); li.appendChild(dn); li.appendChild(del);
          ul.appendChild(li);
        });
        $("mergeGo").disabled = mergeFileArr.length < 2;
      }
      wireDrop($("mergeDrop"), $("mergeFiles"), function (files) {
        for (var i = 0; i < files.length; i++) if (files[i].type === "application/pdf") mergeFileArr.push(files[i]);
        renderMergeList();
      });
      $("mergeGo").addEventListener("click", async function () {
        var msg = $("mergeMsg");
        if (!pdfLibReady(msg)) return;
        msg.textContent = "Merging…"; msg.className = "msg";
        try {
          var out = await PDFLib.PDFDocument.create();
          for (var i = 0; i < mergeFileArr.length; i++) {
            var bytes = await mergeFileArr[i].arrayBuffer();
            var doc = await PDFLib.PDFDocument.load(bytes);
            var pages = await out.copyPages(doc, doc.getPageIndices());
            pages.forEach(function (p) { out.addPage(p); });
          }
          var saved = await out.save();
          downloadBlob(new Blob([saved], { type: "application/pdf" }), "merged.pdf");
          msg.textContent = "Done — merged.pdf downloaded (" + out.getPageCount() + " pages)."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Could not merge these files. One of them may be password-protected or damaged."; msg.className = "msg err";
        }
      });
      // Split / extract
      var splitFileObj = null;
      wireDrop($("splitDrop"), $("splitFile"), async function (files) {
        splitFileObj = files[0];
        var info = $("splitInfo");
        $("splitGo").disabled = true;
        if (!pdfLibReady(info)) return;
        try {
          var doc = await PDFLib.PDFDocument.load(await splitFileObj.arrayBuffer());
          info.textContent = splitFileObj.name + " — " + doc.getPageCount() + " pages, " + fmtBytes(splitFileObj.size) + ".";
          info.className = "msg ok";
          $("splitGo").disabled = false;
        } catch (e) {
          info.textContent = "That file could not be read as a PDF."; info.className = "msg err";
          splitFileObj = null;
        }
      });
      function parseRange(str, total) {
        var pages = [];
        str.split(",").forEach(function (part) {
          part = part.trim(); if (!part) return;
          var m = part.match(/^(\d+)\s*-\s*(\d+)$/);
          if (m) { var a = parseInt(m[1], 10), b = parseInt(m[2], 10); for (var i = Math.min(a, b); i <= Math.max(a, b); i++) pages.push(i); }
          else if (/^\d+$/.test(part)) pages.push(parseInt(part, 10));
        });
        var seen = {}, out = [];
        pages.forEach(function (p) { if (p >= 1 && p <= total && !seen[p]) { seen[p] = 1; out.push(p); } });
        return out.sort(function (a, b) { return a - b; });
      }
      $("splitGo").addEventListener("click", async function () {
        var msg = $("splitMsg");
        if (!splitFileObj || !pdfLibReady(msg)) return;
        msg.textContent = "Working…"; msg.className = "msg";
        try {
          var src = await PDFLib.PDFDocument.load(await splitFileObj.arrayBuffer());
          var total = src.getPageCount();
          var rangeStr = $("splitRange").value.trim();
          var base = splitFileObj.name.replace(/\.pdf$/i, "");
          if (!rangeStr) {
            for (var i = 0; i < total; i++) {
              var single = await PDFLib.PDFDocument.create();
              var copied = await single.copyPages(src, [i]);
              single.addPage(copied[0]);
              downloadBlob(new Blob([await single.save()], { type: "application/pdf" }), base + "-page-" + (i + 1) + ".pdf");
            }
            msg.textContent = "Done — " + total + " separate PDFs downloaded."; msg.className = "msg ok";
          } else {
            var pages = parseRange(rangeStr, total);
            if (!pages.length) { msg.textContent = "No valid pages in that range — the document has " + total + " pages."; msg.className = "msg err"; return; }
            var outDoc = await PDFLib.PDFDocument.create();
            var cp = await outDoc.copyPages(src, pages.map(function (p) { return p - 1; }));
            cp.forEach(function (p) { outDoc.addPage(p); });
            downloadBlob(new Blob([await outDoc.save()], { type: "application/pdf" }), base + "-pages.pdf");
            msg.textContent = "Done — extracted " + pages.length + " page(s): " + pages.join(", ") + "."; msg.className = "msg ok";
          }
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });
      // Rotate
      var rotateFileObj = null;
      wireDrop($("rotateDrop"), $("rotateFile"), async function (files) {
        rotateFileObj = files[0];
        var info = $("rotateInfo");
        $("rotateGo").disabled = true;
        if (!pdfLibReady(info)) return;
        try {
          var doc = await PDFLib.PDFDocument.load(await rotateFileObj.arrayBuffer());
          info.textContent = rotateFileObj.name + " — " + doc.getPageCount() + " pages, " + fmtBytes(rotateFileObj.size) + ".";
          info.className = "msg ok";
          $("rotateGo").disabled = false;
        } catch (e) {
          info.textContent = "That file could not be read as a PDF."; info.className = "msg err";
          rotateFileObj = null;
        }
      });
      $("rotateGo").addEventListener("click", async function () {
        var msg = $("rotateMsg");
        if (!rotateFileObj || !pdfLibReady(msg)) return;
        msg.textContent = "Rotating…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.load(await rotateFileObj.arrayBuffer());
          var deg = parseInt($("rotateDeg").value, 10);
          doc.getPages().forEach(function (p) {
            var cur = p.getRotation().angle || 0;
            p.setRotation(PDFLib.degrees((cur + deg) % 360));
          });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), rotateFileObj.name.replace(/\.pdf$/i, "") + "-rotated.pdf");
          msg.textContent = "Done — rotated PDF downloaded."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ================= PDF Studio — extra tools ================= */
      function pdfJsReady(msgEl) {
        if (typeof pdfjsLib === "undefined") {
          if (msgEl) { msgEl.textContent = "The PDF reading engine could not load — check your internet connection and try again."; msgEl.className = "msg err"; }
          return false;
        }
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
        return true;
      }
      function baseName(file, fallback) { return (file ? file.name.replace(/\.[^.]+$/, "") : fallback || "document"); }
      function wireSinglePdf(dropId, inputId, infoId, goId, store) {
        wireDrop($(dropId), $(inputId), async function (files) {
          var file = files[0];
          var info = $(infoId);
          store.file = null;
          if (goId) $(goId).disabled = true;
          if (!pdfLibReady(info)) return;
          try {
            var doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
            store.file = file;
            info.textContent = file.name + " — " + doc.getPageCount() + " pages, " + fmtBytes(file.size) + ".";
            info.className = "msg ok";
            if (goId) $(goId).disabled = false;
          } catch (e) {
            info.textContent = "That file could not be read as a PDF (it may be password-protected or damaged)."; info.className = "msg err";
          }
        });
      }
      async function extractPdfText(file) {
        var data = new Uint8Array(await file.arrayBuffer());
        var pdf = await pdfjsLib.getDocument({ data: data }).promise;
        var parts = [];
        for (var i = 1; i <= pdf.numPages; i++) {
          var page = await pdf.getPage(i);
          var tc = await page.getTextContent();
          var line = "", lines = [];
          tc.items.forEach(function (it) {
            if (it.hasEOL) { lines.push(line + it.str); line = ""; }
            else line += it.str + " ";
          });
          if (line.trim()) lines.push(line);
          parts.push(lines.join("\n"));
        }
        return { text: parts.join("\n\n"), pages: pdf.numPages };
      }

      /* ----- Smart summariser (runs entirely on-device) ----- */
      var STOPWORDS = {};
      ("the,a,an,and,or,but,if,then,else,when,at,by,for,with,about,against,between,into,through,during,before,after,above,below,to,from,up,down,in,out,on,off,over,under,again,further,once,here,there,all,any,both,each,few,more,most,other,some,such,no,nor,not,only,own,same,so,than,too,very,can,will,just,should,now,is,am,are,was,were,be,been,being,have,has,had,having,do,does,did,doing,would,could,shall,may,might,must,it,its,this,that,these,those,as,of,you,your,he,she,they,them,his,her,their,we,our,i,me,him,us").split(",").forEach(function (w) { STOPWORDS[w] = 1; });
      function splitSentences(text) {
        var clean = String(text || "").replace(/\s+/g, " ").trim();
        var m = clean.match(/[^.!?]+[.!?]+["')\]]*\s*/g);
        if (!m) return clean ? [clean] : [];
        return m.map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 25; });
      }
      function wordFreq(text) {
        var freq = {};
        String(text || "").toLowerCase().replace(/[^a-z0-9'\s-]/g, " ").split(/\s+/).forEach(function (w) {
          if (w.length > 2 && !STOPWORDS[w]) freq[w] = (freq[w] || 0) + 1;
        });
        return freq;
      }
      function summarizeText(text, count) {
        var sentences = splitSentences(text);
        var freq = wordFreq(text);
        var scored = sentences.map(function (s, idx) {
          var words = s.toLowerCase().replace(/[^a-z0-9'\s-]/g, " ").split(/\s+/).filter(Boolean);
          var score = 0;
          words.forEach(function (w) { if (freq[w]) score += freq[w]; });
          score = words.length ? score / Math.pow(words.length, 0.6) : 0;
          if (idx === 0) score *= 1.25; else if (idx === 1) score *= 1.1;
          if (/\d/.test(s)) score *= 1.15;
          return { s: s, idx: idx, score: score };
        });
        var top = scored.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, count)
          .sort(function (a, b) { return a.idx - b.idx; }).map(function (x) { return x.s; });
        var keys = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 12);
        return { sentences: top, keywords: keys };
      }
      function detectDocType(text) {
        var t = String(text || "").toLowerCase();
        function has() { for (var i = 0; i < arguments.length; i++) if (t.indexOf(arguments[i]) === -1) return false; return true; }
        if (has("invoice")) return "Invoice";
        if (has("curriculum vitae") || (has("work experience") && has("education")) || has("resume")) return "CV / Resume";
        if (has("dear") && (has("sincerely") || has("regards") || has("yours faithfully"))) return "Letter";
        if (has("agreement") && has("parties")) return "Agreement / Contract";
        if (has("chapter") && has("introduction")) return "Book / Guide";
        if (has("conclusion") && (has("results") || has("analysis") || has("study"))) return "Report / Study";
        if (has("receipt") || has("total due")) return "Receipt / Bill";
        return "Document";
      }
      function suggestedTitle(text, keywords) {
        var lines = String(text || "").split("\n").map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 8 && l.length <= 90 && /[a-z]/i.test(l); });
        for (var i = 0; i < Math.min(lines.length, 6); i++) {
          var letters = lines[i].replace(/[^a-z]/gi, "");
          if (letters.length >= 6 && lines[i].split(/\s+/).length <= 12) return lines[i];
        }
        if (keywords && keywords.length >= 2) return keywords.slice(0, 3).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" · ");
        return "Untitled document";
      }

      /* ----- Compress ----- */
      var compStore = { file: null };
      wireSinglePdf("compDrop", "compFile", "compInfo", "compGo", compStore);
      $("compGo").addEventListener("click", async function () {
        var msg = $("compMsg");
        if (!compStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Compressing…"; msg.className = "msg";
        $("compResult").hidden = true;
        try {
          var before = compStore.file.size;
          var doc = await PDFLib.PDFDocument.load(await compStore.file.arrayBuffer(), { ignoreEncryption: true });
          if ($("compMeta").checked) {
            try { doc.setTitle(""); doc.setAuthor(""); doc.setCreator(""); doc.setProducer(""); doc.setSubject(""); doc.setKeywords([]); } catch (e) {}
          }
          var saved = await doc.save({ useObjectStreams: true });
          downloadBlob(new Blob([saved], { type: "application/pdf" }), baseName(compStore.file) + "-compressed.pdf");
          var after = saved.length;
          var pct = before ? Math.round((1 - after / before) * 100) : 0;
          $("compResult").hidden = false;
          $("compBig").textContent = fmtBytes(before) + " → " + fmtBytes(after);
          $("compDetail").textContent = pct > 0
            ? "Saved " + pct + "% — the compressed PDF downloaded."
            : "This PDF was already tightly compressed, so the rebuilt file is about the same size. The new copy still downloaded.";
          msg.textContent = ""; msg.className = "msg";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- Delete / keep pages ----- */
      var orgStore = { file: null };
      wireSinglePdf("orgDrop", "orgFile", "orgInfo", "orgGo", orgStore);
      $("orgGo").addEventListener("click", async function () {
        var msg = $("orgMsg");
        if (!orgStore.file || !pdfLibReady(msg)) return;
        var rangeStr = $("orgRange").value.trim();
        if (!rangeStr) { msg.textContent = "Enter the page numbers first, e.g. 1-3, 5."; msg.className = "msg err"; return; }
        msg.textContent = "Working…"; msg.className = "msg";
        try {
          var src = await PDFLib.PDFDocument.load(await orgStore.file.arrayBuffer(), { ignoreEncryption: true });
          var total = src.getPageCount();
          var keep;
          if ($("orgMode").value === "reorder") {
            var ordered = [], seenOrd = {};
            rangeStr.split(",").forEach(function (part) {
              part = part.trim(); if (!part) return;
              var rm = part.match(/^(\d+)\s*-\s*(\d+)$/);
              if (rm) { var ra = parseInt(rm[1], 10), rb = parseInt(rm[2], 10); for (var ri = Math.min(ra, rb); ri <= Math.max(ra, rb); ri++) if (ri >= 1 && ri <= total && !seenOrd[ri]) { seenOrd[ri] = 1; ordered.push(ri); } }
              else if (/^\d+$/.test(part)) { var rp = parseInt(part, 10); if (rp >= 1 && rp <= total && !seenOrd[rp]) { seenOrd[rp] = 1; ordered.push(rp); } }
            });
            if (!ordered.length) { msg.textContent = "No valid pages in that list — the document has " + total + " pages."; msg.className = "msg err"; return; }
            keep = ordered;
          } else {
          var picked = parseRange(rangeStr, total);
          if (!picked.length) { msg.textContent = "No valid pages in that list — the document has " + total + " pages."; msg.className = "msg err"; return; }
          if ($("orgMode").value === "keep") keep = picked;
          else {
            var dropSet = {}; picked.forEach(function (p) { dropSet[p] = 1; });
            keep = []; for (var i = 1; i <= total; i++) if (!dropSet[i]) keep.push(i);
          }
          }
          if (!keep.length) { msg.textContent = "That would remove every page — keep at least one."; msg.className = "msg err"; return; }
          var out = await PDFLib.PDFDocument.create();
          var cp = await out.copyPages(src, keep.map(function (p) { return p - 1; }));
          cp.forEach(function (p) { out.addPage(p); });
          downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), baseName(orgStore.file) + "-edited.pdf");
          msg.textContent = "Done — new PDF has " + keep.length + " of " + total + " pages."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- Page numbers ----- */
      var numStore = { file: null };
      wireSinglePdf("numDrop", "numFile", "numInfo", "numGo", numStore);
      $("numGo").addEventListener("click", async function () {
        var msg = $("numMsg");
        if (!numStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Adding numbers…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.load(await numStore.file.arrayBuffer(), { ignoreEncryption: true });
          var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
          var pages = doc.getPages();
          var start = parseInt($("numStart").value, 10); if (isNaN(start)) start = 1;
          var pos = $("numPos").value, style = $("numFormat").value;
          pages.forEach(function (page, i) {
            var n = start + i;
            var label = style === "page" ? "Page " + n : style === "of" ? "Page " + n + " of " + (start + pages.length - 1) : String(n);
            var size = page.getSize();
            var tw = font.widthOfTextAtSize(label, 10);
            var x = pos === "br" || pos === "tr" ? size.width - 28 - tw : pos === "bl" ? 28 : (size.width - tw) / 2;
            var y = pos === "tr" ? size.height - 26 : 18;
            page.drawText(label, { x: x, y: y, size: 10, font: font, color: PDFLib.rgb(0.38, 0.38, 0.38) });
          });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(numStore.file) + "-numbered.pdf");
          msg.textContent = "Done — page numbers added to " + pages.length + " pages."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- Watermark ----- */
      var wmStore = { file: null };
      wireSinglePdf("wmDrop", "wmFile", "wmInfo", "wmGo", wmStore);
      $("wmOpacity").addEventListener("input", function () { $("wmOpacityVal").textContent = $("wmOpacity").value; });
      $("wmGo").addEventListener("click", async function () {
        var msg = $("wmMsg");
        if (!wmStore.file || !pdfLibReady(msg)) return;
        var text = $("wmText").value.trim();
        if (!text) { msg.textContent = "Type the watermark text first."; msg.className = "msg err"; return; }
        msg.textContent = "Stamping…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.load(await wmStore.file.arrayBuffer(), { ignoreEncryption: true });
          var font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
          var size = 44, op = parseInt($("wmOpacity").value, 10) / 100;
          var tw = font.widthOfTextAtSize(text, size);
          doc.getPages().forEach(function (page) {
            var ps = page.getSize();
            page.drawText(text, {
              x: ps.width / 2 - (tw * 0.7071) / 2,
              y: ps.height / 2 - size / 4,
              size: size, font: font,
              color: PDFLib.rgb(0.45, 0.45, 0.45),
              rotate: PDFLib.degrees(38),
              opacity: op
            });
          });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(wmStore.file) + "-watermarked.pdf");
          msg.textContent = "Done — watermark stamped on every page."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ================= Image studio engine — shared by Scan to PDF, JPG to PDF and the Image Compressor =================
         Every page/image is { img, rot, crop:{x,y,w,h} (fractions of the rotated image), fx:{b,c,s,sh} }.
         Rendering always runs rotate -> crop -> brightness/contrast/saturation -> sharpen. */
      var IX_PRESETS = [
        { id: "orig", label: "Original", fx: { b: 100, c: 100, s: 100, sh: 0 } },
        { id: "magic", label: "Magic enhance", fx: { b: 106, c: 120, s: 115, sh: 45 } },
        { id: "doc", label: "B&W document", fx: { b: 110, c: 140, s: 0, sh: 35 } },
        { id: "gray", label: "Grayscale", fx: { b: 103, c: 110, s: 0, sh: 20 } },
        { id: "light", label: "Lighten", fx: { b: 120, c: 94, s: 102, sh: 10 } }
      ];
      var IX_SLIDERS = [
        { k: "b", label: "Brightness", min: 50, max: 150 },
        { k: "c", label: "Contrast", min: 50, max: 160 },
        { k: "s", label: "Saturation", min: 0, max: 200 },
        { k: "sh", label: "Sharpness", min: 0, max: 100 }
      ];
      function ixCopyFx(fx) { return { b: fx.b, c: fx.c, s: fx.s, sh: fx.sh }; }
      function ixFxLabel(fx) {
        for (var i = 0; i < IX_PRESETS.length; i++) {
          var p = IX_PRESETS[i].fx;
          if (p.b === fx.b && p.c === fx.c && p.s === fx.s && p.sh === fx.sh) return IX_PRESETS[i].label;
        }
        return "Custom filter";
      }
      function ixCanvas(w, h) { var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; }
      function ixRotated(pg) {
        var img = pg.img, rot = ((pg.rot % 360) + 360) % 360;
        var swap = rot === 90 || rot === 270;
        var cv = ixCanvas(swap ? img.naturalHeight : img.naturalWidth, swap ? img.naturalWidth : img.naturalHeight);
        var ctx = cv.getContext("2d");
        ctx.translate(cv.width / 2, cv.height / 2);
        ctx.rotate(rot * Math.PI / 180);
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        return cv;
      }
      function ixApplyFx(cv, fx) {
        var w = cv.width, h = cv.height; if (w < 2 || h < 2) return;
        var ctx = cv.getContext("2d");
        var id = ctx.getImageData(0, 0, w, h), d = id.data;
        var b = fx.b / 100, c = fx.c / 100, s = fx.s / 100;
        if (b !== 1 || c !== 1 || s !== 1) {
          for (var i = 0; i < d.length; i += 4) {
            var r = d[i], g = d[i + 1], bl = d[i + 2];
            var gray = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
            r = gray + (r - gray) * s; g = gray + (g - gray) * s; bl = gray + (bl - gray) * s;
            d[i]     = ((r * b / 255 - 0.5) * c + 0.5) * 255;
            d[i + 1] = ((g * b / 255 - 0.5) * c + 0.5) * 255;
            d[i + 2] = ((bl * b / 255 - 0.5) * c + 0.5) * 255;
          }
        }
        var k = fx.sh / 100 * 0.9;
        if (k > 0) {
          var src = new Uint8ClampedArray(d);
          for (var y = 1; y < h - 1; y++) {
            for (var x = 1; x < w - 1; x++) {
              var idx = (y * w + x) * 4;
              for (var ch = 0; ch < 3; ch++) {
                d[idx + ch] = src[idx + ch] * (1 + 4 * k) - k * (src[idx - w * 4 + ch] + src[idx + w * 4 + ch] + src[idx - 4 + ch] + src[idx + 4 + ch]);
              }
            }
          }
        }
        ctx.putImageData(id, 0, 0);
      }
      function ixRender(pg, maxDim) {
        var full = ixRotated(pg), cr = pg.crop;
        var cw = Math.max(1, Math.round(full.width * cr.w)), ch = Math.max(1, Math.round(full.height * cr.h));
        var cx = Math.round(full.width * cr.x), cy = Math.round(full.height * cr.y);
        var scale = Math.min(1, maxDim / Math.max(cw, ch));
        var out = ixCanvas(cw * scale, ch * scale);
        out.getContext("2d").drawImage(full, cx, cy, cw, ch, 0, 0, out.width, out.height);
        ixApplyFx(out, pg.fx);
        return out;
      }
      function ixAutoCrop(full) {
        var scale = Math.min(1, 240 / full.width);
        var sm = ixCanvas(full.width * scale, full.height * scale);
        var sctx = sm.getContext("2d");
        sctx.drawImage(full, 0, 0, sm.width, sm.height);
        var w = sm.width, h = sm.height; if (w < 20 || h < 20) return null;
        var d; try { d = sctx.getImageData(0, 0, w, h).data; } catch (e) { return null; }
        function px(x, y) { var i = (y * w + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }
        var corners = [px(2, 2), px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3)];
        var bg = [0, 0, 0]; corners.forEach(function (p) { bg[0] += p[0] / 4; bg[1] += p[1] / 4; bg[2] += p[2] / 4; });
        function isFg(x, y) { var p = px(x, y); return Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 70; }
        var minX = w, maxX = -1, minY = h, maxY = -1, x, y, cnt;
        for (y = 0; y < h; y++) { cnt = 0; for (x = 0; x < w; x++) if (isFg(x, y)) cnt++; if (cnt > w * 0.02) { if (y < minY) minY = y; if (y > maxY) maxY = y; } }
        for (x = 0; x < w; x++) { cnt = 0; for (y = 0; y < h; y++) if (isFg(x, y)) cnt++; if (cnt > h * 0.02) { if (x < minX) minX = x; if (x > maxX) maxX = x; } }
        if (maxX < 0 || maxY < 0) return null;
        var bw = (maxX - minX + 1) / w, bh = (maxY - minY + 1) / h;
        if (bw * bh < 0.12 || (bw > 0.985 && bh > 0.985)) return null;
        var pad = 0.008;
        var cx = Math.max(0, minX / w - pad), cy = Math.max(0, minY / h - pad);
        return { x: cx, y: cy, w: Math.min(1 - cx, bw + pad * 2), h: Math.min(1 - cy, bh + pad * 2) };
      }
      function ixLoadImage(blob) {
        return new Promise(function (res, rej) {
          var url = URL.createObjectURL(blob), img = new Image();
          img.onload = function () { res(img); };
          img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("bad image")); };
          img.src = url;
        });
      }
      function ixBuildSliders(box, getFx, onChange) {
        box.innerHTML = "";
        IX_SLIDERS.forEach(function (cfg) {
          var row = document.createElement("div"); row.className = "scan-slider";
          var lab = document.createElement("label"); lab.textContent = cfg.label;
          var inp = document.createElement("input");
          inp.type = "range"; inp.min = cfg.min; inp.max = cfg.max; inp.step = 1; inp.setAttribute("aria-label", cfg.label);
          var out = document.createElement("output");
          inp.addEventListener("input", function () { var fx = getFx(); if (!fx) return; fx[cfg.k] = parseInt(inp.value, 10); out.textContent = inp.value; onChange(); });
          row.appendChild(lab); row.appendChild(inp); row.appendChild(out);
          row._inp = inp; row._out = out; row._k = cfg.k;
          box.appendChild(row);
        });
      }
      function ixSyncSliders(box, fx) {
        Array.prototype.forEach.call(box.children, function (row) { row._inp.value = fx[row._k]; row._out.textContent = fx[row._k]; });
      }
      function ixBuildPresets(box, onPick) {
        box.innerHTML = "";
        IX_PRESETS.forEach(function (p) {
          var b = document.createElement("button");
          b.type = "button"; b.textContent = p.label; b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", function () { onPick(ixCopyFx(p.fx)); });
          box.appendChild(b);
        });
      }
      function ixSyncPresets(box, fx) {
        var label = ixFxLabel(fx);
        Array.prototype.forEach.call(box.children, function (b) { b.setAttribute("aria-pressed", b.textContent === label ? "true" : "false"); });
      }
      function ixCropLayout(cropBox, crop) {
        cropBox.style.left = (crop.x * 100) + "%"; cropBox.style.top = (crop.y * 100) + "%";
        cropBox.style.width = (crop.w * 100) + "%"; cropBox.style.height = (crop.h * 100) + "%";
      }
      function ixDragCrop(stage, cropBox, getCrop, setCrop, onEnd) {
        var drag = null;
        function layout() { var c = getCrop(); if (c) ixCropLayout(cropBox, c); }
        function pos(e) { var r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
        function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
        stage.addEventListener("pointerdown", function (e) {
          if (!getCrop()) return;
          e.preventDefault();
          var p = pos(e), c0 = getCrop();
          var handle = e.target.getAttribute && e.target.getAttribute("data-h");
          var mode = handle ? handle : (e.target === cropBox ? "move" : "new");
          drag = { mode: mode, sx: p.x, sy: p.y, c: { x: c0.x, y: c0.y, w: c0.w, h: c0.h } };
          if (mode === "new") setCrop({ x: p.x, y: p.y, w: 0.001, h: 0.001 });
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp, { once: true });
        });
        function onMove(e) {
          if (!drag) return;
          var p = pos(e), d = drag, min = 0.04;
          var dx = p.x - d.sx, dy = p.y - d.sy, c;
          if (d.mode === "move") {
            c = { x: clamp(d.c.x + dx, 0, 1 - d.c.w), y: clamp(d.c.y + dy, 0, 1 - d.c.h), w: d.c.w, h: d.c.h };
          } else if (d.mode === "new") {
            c = { x: Math.min(d.sx, p.x), y: Math.min(d.sy, p.y), w: Math.abs(p.x - d.sx), h: Math.abs(p.y - d.sy) };
          } else {
            var x1 = d.c.x, y1 = d.c.y, x2 = d.c.x + d.c.w, y2 = d.c.y + d.c.h;
            if (d.mode.indexOf("w") >= 0) x1 = clamp(d.c.x + dx, 0, x2 - min);
            if (d.mode.indexOf("e") >= 0) x2 = clamp(d.c.x + d.c.w + dx, x1 + min, 1);
            if (d.mode.indexOf("n") >= 0) y1 = clamp(d.c.y + dy, 0, y2 - min);
            if (d.mode.indexOf("s") >= 0) y2 = clamp(d.c.y + d.c.h + dy, y1 + min, 1);
            c = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
          }
          if (c.w >= min && c.h >= min) setCrop(c);
        }
        function onUp() { window.removeEventListener("pointermove", onMove); drag = null; if (onEnd) onEnd(); }
        return layout;
      }
      function ixIsCropped(pg) { var c = pg.crop; return c.x > 0.001 || c.y > 0.001 || c.w < 0.999 || c.h < 0.999; }

      /* Multi-page studio: page grid + per-page editor + apply-to-all bar. Used by Scan to PDF and JPG to PDF. */
      var ixStudioCount = 0;
      function makePageStudio(mount, msgEl, opts) {
        opts = opts || {};
        ixStudioCount++;
        var uid = "ixmv" + ixStudioCount;
        mount.innerHTML =
          "<div class=\"studio-list\">" +
            "<div class=\"scan-allbar\" hidden>" +
              "<h3 class=\"scan-h\">Filter for all pages</h3>" +
              "<div class=\"scan-presets\" role=\"group\" aria-label=\"Preset filters for all pages\"></div>" +
              "<div class=\"scan-sliders\"></div>" +
              "<div class=\"btn-row\">" +
                "<button class=\"btn\" type=\"button\" data-x=\"allApply\">Apply this filter to all pages</button>" +
                "<button class=\"btn secondary\" type=\"button\" data-x=\"allCrop\">Auto-crop all pages</button>" +
                "<button class=\"btn secondary\" type=\"button\" data-x=\"allReset\">Reset all pages</button>" +
              "</div>" +
            "</div>" +
            "<div class=\"scan-grid\"></div>" +
            "<p class=\"msg studio-info\" role=\"status\"></p>" +
          "</div>" +
          "<div class=\"studio-editor\" hidden>" +
            "<div class=\"scan-ed-head\">" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"edBack\">&larr; All pages</button>" +
              "<span class=\"cur\"></span>" +
            "</div>" +
            "<div class=\"scan-stage\"><img alt=\"Page being edited\" draggable=\"false\" /><div class=\"scan-crop\"><span class=\"scan-handle\" data-h=\"nw\"></span><span class=\"scan-handle\" data-h=\"ne\"></span><span class=\"scan-handle\" data-h=\"sw\"></span><span class=\"scan-handle\" data-h=\"se\"></span></div></div>" +
            "<p class=\"msg\">Drag the blue corners to crop by hand, drag inside the box to move it, or drag on the photo to draw a new crop area.</p>" +
            "<div class=\"btn-row\">" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"edAuto\">Auto crop</button>" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"edFull\">Full page (no crop)</button>" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"edRotL\">Rotate left</button>" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"edRotR\">Rotate right</button>" +
            "</div>" +
            "<h3 class=\"scan-h\">Filter for this page</h3>" +
            "<div class=\"scan-presets\" role=\"group\" aria-label=\"Preset filters for this page\"></div>" +
            "<div class=\"scan-sliders\"></div>" +
            "<p class=\"msg\">Sharpness is applied in the final PDF (the preview shows brightness, contrast and saturation).</p>" +
            "<div class=\"btn-row\"><button class=\"btn secondary\" type=\"button\" data-x=\"edApplyAll\">Use this page's filter on all pages</button></div>" +
            "<h3 class=\"scan-h\">Move this page</h3>" +
            "<div class=\"scan-move\">" +
              "<div class=\"field\"><label for=\"" + uid + "\">Move to page number</label><input type=\"number\" id=\"" + uid + "\" min=\"1\" step=\"1\" /></div>" +
              "<button class=\"btn secondary\" type=\"button\" data-x=\"moveBtn\">Move page</button>" +
              "<button class=\"btn\" type=\"button\" data-x=\"edDone\">Done</button>" +
            "</div>" +
          "</div>";
        var listView = mount.querySelector(".studio-list"), editor = mount.querySelector(".studio-editor");
        var grid = mount.querySelector(".scan-grid"), info = mount.querySelector(".studio-info");
        var allBar = mount.querySelector(".scan-allbar");
        var allPresets = allBar.querySelector(".scan-presets"), allSliders = allBar.querySelector(".scan-sliders");
        var stage = editor.querySelector(".scan-stage"), edImg = stage.querySelector("img"), cropBox = stage.querySelector(".scan-crop");
        var edTitle = editor.querySelector(".scan-ed-head .cur");
        var edPresets = editor.querySelectorAll(".scan-presets")[0], edSliders = editor.querySelector(".scan-sliders");
        var moveInput = editor.querySelector(".scan-move input");
        var pages = [], edIdx = -1, allFx = { b: 100, c: 100, s: 100, sh: 0 };
        function say(t, kind) { if (!msgEl) return; msgEl.textContent = t || ""; msgEl.className = "msg" + (kind ? " " + kind : ""); }
        function cur() { return edIdx >= 0 && edIdx < pages.length ? pages[edIdx] : null; }
        var layoutCrop = ixDragCrop(stage, cropBox,
          function () { var p = cur(); return p ? p.crop : null; },
          function (c) { var p = cur(); if (p) { p.crop = c; layoutCrop(); } });
        function renderGrid() {
          grid.innerHTML = "";
          pages.forEach(function (pg, i) {
            var card = document.createElement("div"); card.className = "scan-card";
            var img = document.createElement("img");
            img.src = ixRender(pg, 340).toDataURL("image/jpeg", 0.82);
            img.alt = "Page " + (i + 1);
            var bar = document.createElement("div"); bar.className = "scan-card-bar";
            var num = document.createElement("span"); num.className = "scan-num"; num.textContent = "Page " + (i + 1);
            var fxl = document.createElement("span"); fxl.className = "scan-fx";
            fxl.textContent = ixFxLabel(pg.fx) + (ixIsCropped(pg) ? " · cropped" : "") + (pg.rot ? " · rotated" : "");
            bar.appendChild(num); bar.appendChild(fxl);
            var btns = document.createElement("div"); btns.className = "scan-card-btns";
            btns.innerHTML =
              "<button type=\"button\" data-act=\"first\" data-i=\"" + i + "\" title=\"Move to first page\">First</button>" +
              "<button type=\"button\" data-act=\"left\" data-i=\"" + i + "\" aria-label=\"Move page earlier\">&larr;</button>" +
              "<button type=\"button\" data-act=\"right\" data-i=\"" + i + "\" aria-label=\"Move page later\">&rarr;</button>" +
              "<button type=\"button\" data-act=\"edit\" data-i=\"" + i + "\">Edit</button>" +
              "<button type=\"button\" class=\"del\" data-act=\"del\" data-i=\"" + i + "\" aria-label=\"Delete page\">&times;</button>";
            if (i === 0) { btns.querySelector("[data-act=first]").disabled = true; btns.querySelector("[data-act=left]").disabled = true; }
            if (i === pages.length - 1) btns.querySelector("[data-act=right]").disabled = true;
            card.appendChild(img); card.appendChild(bar); card.appendChild(btns);
            grid.appendChild(card);
          });
          info.textContent = pages.length ? pages.length + " page(s) — no limit, keep adding. Arrange with First / arrow buttons, or open a page and jump it to any number." : "";
          info.className = "msg" + (pages.length ? " ok" : "");
          allBar.hidden = pages.length < 1;
          if (opts.onPagesChanged) opts.onPagesChanged(pages.length);
        }
        function movePage(i, to) {
          if (i === to || to < 0 || to >= pages.length) return;
          var pg = pages.splice(i, 1)[0];
          pages.splice(to, 0, pg);
          renderGrid();
        }
        grid.addEventListener("click", function (e) {
          var btn = e.target.closest ? e.target.closest("button[data-act]") : null;
          if (!btn || btn.disabled) return;
          var i = parseInt(btn.getAttribute("data-i"), 10), act = btn.getAttribute("data-act");
          if (act === "first") movePage(i, 0);
          else if (act === "left") movePage(i, i - 1);
          else if (act === "right") movePage(i, i + 1);
          else if (act === "del") { pages.splice(i, 1); renderGrid(); }
          else if (act === "edit") openEditor(i);
        });
        function previewFx() {
          var p = cur(); if (!p) return;
          edImg.style.filter = "brightness(" + p.fx.b + "%) contrast(" + p.fx.c + "%) saturate(" + p.fx.s + "%)";
        }
        function refreshEditor() {
          var p = cur(); if (!p) { closeEditor(); return; }
          edTitle.textContent = "Page " + (edIdx + 1) + " of " + pages.length;
          moveInput.value = edIdx + 1; moveInput.max = pages.length;
          var prev = ixRotated(p);
          var sc = Math.min(1, 1400 / Math.max(prev.width, prev.height));
          var small = ixCanvas(prev.width * sc, prev.height * sc);
          small.getContext("2d").drawImage(prev, 0, 0, small.width, small.height);
          edImg.onload = function () { layoutCrop(); previewFx(); };
          edImg.src = small.toDataURL("image/jpeg", 0.88);
          ixSyncSliders(edSliders, p.fx);
          ixSyncPresets(edPresets, p.fx);
        }
        function openEditor(i) { edIdx = i; listView.hidden = true; editor.hidden = false; refreshEditor(); }
        function closeEditor() { edIdx = -1; editor.hidden = true; listView.hidden = false; renderGrid(); }
        function edRotate(deg) {
          var p = cur(); if (!p) return;
          p.rot = ((p.rot + deg) % 360 + 360) % 360;
          p.crop = { x: 0, y: 0, w: 1, h: 1 };
          var f = ixAutoCrop(ixRotated(p)); if (f) p.crop = f;
          refreshEditor();
        }
        editor.querySelector("[data-x=edBack]").addEventListener("click", closeEditor);
        editor.querySelector("[data-x=edDone]").addEventListener("click", closeEditor);
        editor.querySelector("[data-x=edAuto]").addEventListener("click", function () {
          var p = cur(); if (!p) return;
          var f = ixAutoCrop(ixRotated(p));
          if (f) { p.crop = f; layoutCrop(); say("Auto-crop applied to page " + (edIdx + 1) + ".", "ok"); }
          else say("No clear document edge found on this page — drag the blue corners to crop by hand.", "err");
        });
        editor.querySelector("[data-x=edFull]").addEventListener("click", function () {
          var p = cur(); if (!p) return;
          p.crop = { x: 0, y: 0, w: 1, h: 1 }; layoutCrop();
        });
        editor.querySelector("[data-x=edRotL]").addEventListener("click", function () { edRotate(-90); });
        editor.querySelector("[data-x=edRotR]").addEventListener("click", function () { edRotate(90); });
        editor.querySelector("[data-x=moveBtn]").addEventListener("click", function () {
          var p = cur(); if (!p) return;
          var to = parseInt(moveInput.value, 10);
          if (isNaN(to)) return;
          to = Math.max(1, Math.min(pages.length, to)) - 1;
          pages.splice(edIdx, 1); pages.splice(to, 0, p);
          edIdx = to; refreshEditor();
          say("Page moved to position " + (to + 1) + ".", "ok");
        });
        editor.querySelector("[data-x=edApplyAll]").addEventListener("click", function () {
          var p = cur(); if (!p) return;
          pages.forEach(function (pg) { pg.fx = ixCopyFx(p.fx); });
          say("This page's filter is now on all " + pages.length + " page(s).", "ok");
        });
        ixBuildSliders(edSliders, function () { var p = cur(); return p ? p.fx : null; }, function () {
          var p = cur(); if (!p) return;
          previewFx(); ixSyncPresets(edPresets, p.fx);
        });
        ixBuildPresets(edPresets, function (fx) {
          var p = cur(); if (!p) return;
          p.fx = fx; ixSyncSliders(edSliders, p.fx); ixSyncPresets(edPresets, p.fx); previewFx();
        });
        ixBuildSliders(allSliders, function () { return allFx; }, function () { ixSyncPresets(allPresets, allFx); });
        ixBuildPresets(allPresets, function (fx) {
          allFx = fx; ixSyncSliders(allSliders, allFx); ixSyncPresets(allPresets, allFx);
        });
        ixSyncSliders(allSliders, allFx); ixSyncPresets(allPresets, allFx);
        allBar.querySelector("[data-x=allApply]").addEventListener("click", function () {
          pages.forEach(function (pg) { pg.fx = ixCopyFx(allFx); });
          renderGrid();
          say("Filter applied to all " + pages.length + " page(s).", "ok");
        });
        allBar.querySelector("[data-x=allCrop]").addEventListener("click", function () {
          var n = 0;
          pages.forEach(function (pg) { var f = ixAutoCrop(ixRotated(pg)); if (f) { pg.crop = f; n++; } });
          renderGrid();
          say("Auto-crop applied — document edges found on " + n + " of " + pages.length + " page(s).", "ok");
        });
        allBar.querySelector("[data-x=allReset]").addEventListener("click", function () {
          pages.forEach(function (pg) { pg.crop = { x: 0, y: 0, w: 1, h: 1 }; pg.rot = 0; pg.fx = { b: 100, c: 100, s: 100, sh: 0 }; });
          renderGrid();
          say("All pages reset — crops, rotation and filters cleared.", "ok");
        });
        async function addBlob(blob) {
          var img = await ixLoadImage(blob);
          var pg = { img: img, rot: 0, crop: { x: 0, y: 0, w: 1, h: 1 }, fx: { b: 100, c: 100, s: 100, sh: 0 } };
          var f = ixAutoCrop(ixRotated(pg));
          if (f) pg.crop = f;
          pages.push(pg);
          renderGrid();
          return pg;
        }
        async function addFiles(files) {
          var n = 0;
          for (var i = 0; i < files.length; i++) {
            if (!/^image\//.test(files[i].type)) continue;
            try { await addBlob(files[i]); n++; } catch (e) {}
          }
          return n;
        }
        renderGrid();
        return {
          addBlob: addBlob,
          addFiles: addFiles,
          pages: function () { return pages; },
          count: function () { return pages.length; },
          clear: function () { pages = []; if (edIdx >= 0) closeEditor(); else renderGrid(); }
        };
      }

      /* Single-image editor (crop / rotate / filters) — used by the Image Compressor. */
      function makeSingleEditor(mount, onChange) {
        mount.innerHTML =
          "<div class=\"scan-stage\"><img alt=\"Photo being edited\" draggable=\"false\" /><div class=\"scan-crop\"><span class=\"scan-handle\" data-h=\"nw\"></span><span class=\"scan-handle\" data-h=\"ne\"></span><span class=\"scan-handle\" data-h=\"sw\"></span><span class=\"scan-handle\" data-h=\"se\"></span></div></div>" +
          "<p class=\"msg\">Drag the blue corners to crop by hand, drag inside the box to move it, or drag on the photo to draw a new crop area.</p>" +
          "<div class=\"btn-row\">" +
            "<button class=\"btn secondary\" type=\"button\" data-x=\"auto\">Auto crop</button>" +
            "<button class=\"btn secondary\" type=\"button\" data-x=\"full\">Full image (no crop)</button>" +
            "<button class=\"btn secondary\" type=\"button\" data-x=\"rotL\">Rotate left</button>" +
            "<button class=\"btn secondary\" type=\"button\" data-x=\"rotR\">Rotate right</button>" +
          "</div>" +
          "<div class=\"scan-presets\" role=\"group\" aria-label=\"Preset filters\"></div>" +
          "<div class=\"scan-sliders\"></div>" +
          "<p class=\"msg\">Sharpness is applied in the downloaded file (the preview shows brightness, contrast and saturation).</p>";
        var stage = mount.querySelector(".scan-stage"), img = stage.querySelector("img"), cropBox = stage.querySelector(".scan-crop");
        var presetsBox = mount.querySelector(".scan-presets"), slidersBox = mount.querySelector(".scan-sliders");
        var page = null;
        var layoutCrop = ixDragCrop(stage, cropBox,
          function () { return page ? page.crop : null; },
          function (c) { if (page) { page.crop = c; layoutCrop(); } },
          function () { onChange(); });
        function previewFx() {
          if (!page) return;
          img.style.filter = "brightness(" + page.fx.b + "%) contrast(" + page.fx.c + "%) saturate(" + page.fx.s + "%)";
        }
        function refresh() {
          if (!page) return;
          var prev = ixRotated(page);
          var sc = Math.min(1, 1200 / Math.max(prev.width, prev.height));
          var small = ixCanvas(prev.width * sc, prev.height * sc);
          small.getContext("2d").drawImage(prev, 0, 0, small.width, small.height);
          img.onload = function () { layoutCrop(); previewFx(); };
          img.src = small.toDataURL("image/jpeg", 0.88);
          ixSyncSliders(slidersBox, page.fx);
          ixSyncPresets(presetsBox, page.fx);
        }
        function rotate(deg) {
          if (!page) return;
          page.rot = ((page.rot + deg) % 360 + 360) % 360;
          page.crop = { x: 0, y: 0, w: 1, h: 1 };
          var f = ixAutoCrop(ixRotated(page)); if (f) page.crop = f;
          refresh(); onChange();
        }
        mount.querySelector("[data-x=auto]").addEventListener("click", function () {
          if (!page) return;
          var f = ixAutoCrop(ixRotated(page));
          if (f) { page.crop = f; layoutCrop(); onChange(); }
        });
        mount.querySelector("[data-x=full]").addEventListener("click", function () {
          if (!page) return;
          page.crop = { x: 0, y: 0, w: 1, h: 1 }; layoutCrop(); onChange();
        });
        mount.querySelector("[data-x=rotL]").addEventListener("click", function () { rotate(-90); });
        mount.querySelector("[data-x=rotR]").addEventListener("click", function () { rotate(90); });
        ixBuildSliders(slidersBox, function () { return page ? page.fx : null; }, function () {
          if (!page) return;
          previewFx(); ixSyncPresets(presetsBox, page.fx); onChange();
        });
        ixBuildPresets(presetsBox, function (fx) {
          if (!page) return;
          page.fx = fx; ixSyncSliders(slidersBox, page.fx); ixSyncPresets(presetsBox, page.fx); previewFx(); onChange();
        });
        return {
          setImage: function (imgEl) {
            page = { img: imgEl, rot: 0, crop: { x: 0, y: 0, w: 1, h: 1 }, fx: { b: 100, c: 100, s: 100, sh: 0 } };
            var f = ixAutoCrop(ixRotated(page));
            if (f) page.crop = f;
            refresh();
          },
          render: function (maxDim) { return page ? ixRender(page, maxDim) : null; },
          has: function () { return !!page; }
        };
      }

      /* ----- Images to PDF ----- */
      function fileToPngBytes(file) {
        return new Promise(function (resolve, reject) {
          var url = URL.createObjectURL(file);
          var img = new Image();
          img.onload = function () {
            var canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
            canvas.getContext("2d").drawImage(img, 0, 0);
            URL.revokeObjectURL(url);
            canvas.toBlob(function (b) {
              if (b) b.arrayBuffer().then(resolve, reject); else reject(new Error("convert"));
            }, "image/png");
          };
          img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("image")); };
          img.src = url;
        });
      }
      var imgPdfStudio = makePageStudio($("imgPdfStudio"), $("imgPdfMsg"), {
        onPagesChanged: function (n) { $("imgPdfGo").disabled = n < 1; }
      });
      wireDrop($("imgPdfDrop"), $("imgPdfFiles"), async function (files) {
        var n = await imgPdfStudio.addFiles(files);
        if (n) { var msg = $("imgPdfMsg"); msg.textContent = n + " image(s) added and auto-cropped. Tap Edit on any image to adjust crop, rotation and filters, or move it to another position."; msg.className = "msg ok"; }
      });
      $("imgPdfGo").addEventListener("click", async function () {
        var msg = $("imgPdfMsg");
        var pages = imgPdfStudio.pages();
        if (!pages.length || !pdfLibReady(msg)) return;
        msg.textContent = "Building your PDF — applying crop, rotation and filters…"; msg.className = "msg";
        try {
          var files = [];
          for (var i = 0; i < pages.length; i++) {
            var cv = ixRender(pages[i], 2000);
            var blob = await new Promise(function (res) { cv.toBlob(res, "image/jpeg", 0.9); });
            files.push(new File([blob], "image-" + (i + 1) + ".jpg", { type: "image/jpeg" }));
          }
          downloadBlob(await imagesToPdfBlob(files, $("imgPdfSize").value), "images.pdf");
          msg.textContent = "Done — PDF with " + pages.length + " image(s) downloaded."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "One of those images could not be added. Try JPG or PNG files."; msg.className = "msg err";
        }
      });

      /* ----- PDF to images ----- */
      var p2iStore = { file: null };
      wireDrop($("p2iDrop"), $("p2iFile"), function (files) {
        p2iStore.file = files[0];
        var info = $("p2iInfo");
        info.textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        info.className = "msg ok";
        $("p2iGo").disabled = false;
      });
      $("p2iGo").addEventListener("click", async function () {
        var msg = $("p2iMsg");
        if (!p2iStore.file || !pdfJsReady(msg)) return;
        msg.textContent = "Rendering pages…"; msg.className = "msg";
        $("p2iPreview").innerHTML = "";
        try {
          var data = new Uint8Array(await p2iStore.file.arrayBuffer());
          var pdf = await pdfjsLib.getDocument({ data: data }).promise;
          var scale = parseFloat($("p2iScale").value);
          var base = baseName(p2iStore.file);
          for (var i = 1; i <= pdf.numPages; i++) {
            var page = await pdf.getPage(i);
            var viewport = page.getViewport({ scale: scale });
            var canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
            var pctx = canvas.getContext("2d");
            pctx.fillStyle = "#ffffff"; pctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: pctx, viewport: viewport }).promise;
            var fig = document.createElement("figure");
            var thumb = document.createElement("canvas");
            var tScale = 260 / canvas.width;
            thumb.width = 260; thumb.height = Math.round(canvas.height * tScale);
            thumb.getContext("2d").drawImage(canvas, 0, 0, thumb.width, thumb.height);
            var cap = document.createElement("figcaption"); cap.textContent = "Page " + i;
            fig.appendChild(thumb); fig.appendChild(cap);
            $("p2iPreview").appendChild(fig);
            var fmt = $("p2iFormat").value;
            var blob = await new Promise(function (res) { canvas.toBlob(res, fmt, 0.92); });
            if (blob) downloadBlob(blob, base + "-page-" + i + (fmt === "image/png" ? ".png" : ".jpg"));
            await new Promise(function (res) { setTimeout(res, 250); });
          }
          msg.textContent = "Done — " + pdf.numPages + " page image(s) downloaded."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be rendered. It may be password-protected or damaged."; msg.className = "msg err";
        }
      });

      /* ----- PDF to text ----- */
      var txtStore = { file: null };
      wireDrop($("txtDrop"), $("txtFile"), async function (files) {
        txtStore.file = files[0];
        var info = $("txtInfo"), msg = $("txtMsg");
        $("txtCopy").disabled = true; $("txtDownload").disabled = true;
        $("txtOut").value = "";
        if (!pdfJsReady(info)) return;
        info.textContent = "Reading…"; info.className = "msg";
        try {
          var res = await extractPdfText(txtStore.file);
          if (!res.text.trim()) {
            info.textContent = "No readable text found — this PDF looks like scanned images rather than real text."; info.className = "msg err";
            return;
          }
          $("txtOut").value = res.text;
          info.textContent = txtStore.file.name + " — text extracted from " + res.pages + " page(s), " + res.text.split(/\s+/).filter(Boolean).length.toLocaleString("en-US") + " words.";
          info.className = "msg ok";
          $("txtCopy").disabled = false; $("txtDownload").disabled = false;
        } catch (e) {
          info.textContent = "That PDF could not be read."; info.className = "msg err";
        }
      });
      $("txtCopy").addEventListener("click", function () { if ($("txtOut").value) copyText($("txtOut").value, $("txtMsg"), "Text copied to clipboard."); });
      $("txtDownload").addEventListener("click", function () {
        if ($("txtOut").value) downloadBlob(new Blob([$("txtOut").value], { type: "text/plain;charset=utf-8" }), baseName(txtStore.file, "pdf") + ".txt");
      });

      /* ----- Smart Summary ----- */
      var sumStore = { file: null }, lastSummaryText = "";
      wireDrop($("sumDrop"), $("sumFile"), function (files) {
        sumStore.file = files[0];
        var info = $("sumInfo");
        info.textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to summarise.";
        info.className = "msg ok";
        $("sumGo").disabled = false;
        $("sumResult").hidden = true;
      });
      $("sumGo").addEventListener("click", async function () {
        var msg = $("sumMsg");
        if (!sumStore.file || !pdfJsReady(msg)) return;
        msg.textContent = "Reading and analysing on your device…"; msg.className = "msg";
        try {
          var res = await extractPdfText(sumStore.file);
          var text = res.text;
          var words = text.split(/\s+/).filter(Boolean).length;
          if (words < 40) {
            msg.textContent = "This PDF has very little readable text (" + words + " words) — it is probably scanned images, so there is nothing to summarise yet.";
            msg.className = "msg err";
            return;
          }
          var count = parseInt($("sumLen").value, 10);
          var sum = summarizeText(text, count);
          var title = suggestedTitle(text, sum.keywords);
          $("sumPages").textContent = res.pages;
          $("sumWords").textContent = words.toLocaleString("en-US");
          $("sumRead").textContent = Math.max(1, Math.round(words / 200)) + " min";
          $("sumType").textContent = detectDocType(text);
          $("sumTitle").textContent = title;
          $("sumText").textContent = sum.sentences.join(" ");
          var ul = $("sumPoints"); ul.innerHTML = "";
          sum.sentences.forEach(function (s) { var li = document.createElement("li"); li.textContent = s; ul.appendChild(li); });
          var kc = $("sumKeys"); kc.innerHTML = "";
          sum.keywords.forEach(function (k) { var sp = document.createElement("span"); sp.textContent = k; kc.appendChild(sp); });
          lastSummaryText = title + "\n\nSummary:\n" + sum.sentences.join(" ") + "\n\nKey points:\n" + sum.sentences.map(function (s) { return "- " + s; }).join("\n") + "\n\nKeywords: " + sum.keywords.join(", ");
          $("sumResult").hidden = false;
          msg.textContent = "Done — analysed entirely on your device."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be read."; msg.className = "msg err";
        }
      });
      $("sumCopy").addEventListener("click", function () { if (lastSummaryText) copyText(lastSummaryText, $("sumMsg"), "Summary copied to clipboard."); });
      $("sumDownload").addEventListener("click", function () {
        if (lastSummaryText) downloadBlob(new Blob([lastSummaryText], { type: "text/plain;charset=utf-8" }), baseName(sumStore.file, "document") + "-summary.txt");
      });

      /* ----- Create PDF ----- */
      $("createGo").addEventListener("click", async function () {
        var msg = $("createMsg");
        if (!pdfLibReady(msg)) return;
        var text = $("createText").value.trim();
        if (!text) { msg.textContent = "Write or paste some text first."; msg.className = "msg err"; return; }
        msg.textContent = "Creating…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.create();
          var fontSize = parseInt($("createFont").value, 10);
          var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
          var bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
          var dims = $("createSize").value === "letter" ? [612, 792] : [595.28, 841.89];
          var margin = 56, maxW = dims[0] - margin * 2, lineH = fontSize * 1.55;
          var page = doc.addPage(dims), y = dims[1] - margin;
          function newPage() { page = doc.addPage(dims); y = dims[1] - margin; }
          var title = $("createTitle").value.trim();
          if (title) {
            var tSize = 19, tw = bold.widthOfTextAtSize(title, tSize);
            page.drawText(title, { x: Math.max(margin, (dims[0] - tw) / 2), y: y, size: tSize, font: bold, color: PDFLib.rgb(0.08, 0.12, 0.2) });
            y -= tSize + 22;
            doc.setTitle(title);
          }
          function wrapLines(paragraph, fnt, size) {
            var wordsArr = paragraph.split(/\s+/).filter(Boolean), lines = [], cur = "";
            wordsArr.forEach(function (w) {
              var test = cur ? cur + " " + w : w;
              if (fnt.widthOfTextAtSize(test, size) > maxW && cur) { lines.push(cur); cur = w; }
              else cur = test;
            });
            if (cur) lines.push(cur);
            return lines;
          }
          text.split(/\n\s*\n/).forEach(function (para) {
            para.split("\n").forEach(function (hardLine) {
              wrapLines(hardLine, font, fontSize).forEach(function (line) {
                if (y < margin + lineH) newPage();
                page.drawText(line, { x: margin, y: y, size: fontSize, font: font, color: PDFLib.rgb(0.12, 0.12, 0.12) });
                y -= lineH;
              });
            });
            y -= lineH * 0.6;
            if (y < margin + lineH) newPage();
          });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), (title ? title.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() : "document") + ".pdf");
          msg.textContent = "Done — your PDF downloaded (" + doc.getPageCount() + " page(s))."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong creating that PDF."; msg.className = "msg err";
        }
      });

      /* ----- PDF Info ----- */
      wireDrop($("infoDrop"), $("infoFile"), async function (files) {
        var file = files[0], msg = $("infoMsg"), out = $("infoOut");
        out.hidden = true; out.innerHTML = "";
        if (!pdfLibReady(msg)) return;
        try {
          var doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
          var sizes = {};
          doc.getPages().forEach(function (p) { var s = p.getSize(); sizes[Math.round(s.width) + " × " + Math.round(s.height) + " pt"] = 1; });
          function dstr(d) { return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"; }
          var rows = [
            ["Pages", doc.getPageCount()], ["File size", fmtBytes(file.size)],
            ["Title", doc.getTitle() || "—"], ["Author", doc.getAuthor() || "—"],
            ["Creator", doc.getCreator() || "—"], ["Producer", doc.getProducer() || "—"],
            ["Created", dstr(doc.getCreationDate())], ["Modified", dstr(doc.getModificationDate())],
            ["Page sizes", Object.keys(sizes).join(", ") || "—"]
          ];
          rows.forEach(function (r) {
            var d = document.createElement("div"); d.className = "stat";
            var v = document.createElement("div"); v.className = "v"; v.style.fontSize = "1rem"; v.style.wordBreak = "break-word"; v.textContent = r[1];
            var k = document.createElement("div"); k.className = "k"; k.textContent = r[0];
            d.appendChild(v); d.appendChild(k); out.appendChild(d);
          });
          out.hidden = false;
          msg.textContent = file.name; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That file could not be read as a PDF."; msg.className = "msg err";
        }
      });

      /* ================= Smart extras for other tools ================= */
      /* Unit converter — plain-words input */
      function unitAliasMap() {
        var map = {};
        Object.keys(UNITS).forEach(function (cat) {
          UNITS[cat].units.forEach(function (u, idx) {
            map[u[2].toLowerCase()] = { cat: cat, idx: idx };
            map[u[0].toLowerCase()] = { cat: cat, idx: idx };
            map[u[0].toLowerCase() + "s"] = { cat: cat, idx: idx };
          });
        });
        function find(cat, name) { for (var i = 0; i < UNITS[cat].units.length; i++) if (UNITS[cat].units[i][0] === name) return { cat: cat, idx: i }; return null; }
        var extra = {
          "lbs": find("weight", "Pound"), "lb": find("weight", "Pound"), "kgs": find("weight", "Kilogram"),
          "g": find("weight", "Gram"), "grams": find("weight", "Gram"), "oz": find("weight", "Ounce"),
          "feet": find("length", "Foot"), "foot": find("length", "Foot"), "ft": find("length", "Foot"),
          "inches": find("length", "Inch"), "inch": find("length", "Inch"),
          "cms": find("length", "Centimetre"), "kms": find("length", "Kilometre"),
          "fahrenheit": find("temp", "Fahrenheit"), "celsius": find("temp", "Celsius"), "celcius": find("temp", "Celsius"), "kelvin": find("temp", "Kelvin"),
          "f": find("temp", "Fahrenheit"), "c": find("temp", "Celsius"), "k": find("temp", "Kelvin"),
          "liters": find("volume", "Litre"), "litres": find("volume", "Litre"), "liter": find("volume", "Litre"), "litre": find("volume", "Litre"),
          "gallons": find("volume", "Gallon (US)"), "gallon": find("volume", "Gallon (US)"),
          "mph": find("speed", "Miles / hour"), "kmh": find("speed", "Kilometres / hour"), "km/h": find("speed", "Kilometres / hour"),
          "mins": find("time", "Minute"), "minutes": find("time", "Minute"), "minute": find("time", "Minute"),
          "hours": find("time", "Hour"), "hour": find("time", "Hour"), "hrs": find("time", "Hour"),
          "days": find("time", "Day"), "weeks": find("time", "Week"),
          "acres": find("area", "Acre"), "hectares": find("area", "Hectare")
        };
        Object.keys(extra).forEach(function (k) { if (extra[k]) map[k] = extra[k]; });
        return map;
      }
      $("unitNL").addEventListener("change", function () {
        var msg = $("unitNLMsg");
        var raw = $("unitNL").value.trim().toLowerCase();
        var m = raw.match(/(-?\d+(?:\.\d+)?)\s*([a-z°\/²]+)\s*(?:to|in|as|->|=)\s*([a-z°\/²]+)/);
        if (!m) { msg.textContent = "Try a format like “10 miles to km” or “72 f to c”."; msg.className = "msg err"; return; }
        var map = unitAliasMap();
        var a = map[m[2]], b = map[m[3]];
        if (!a || !b) { msg.textContent = "I don't recognise one of those units yet — try the dropdowns below."; msg.className = "msg err"; return; }
        if (a.cat !== b.cat) { msg.textContent = "Those two units measure different things, so they can't be converted."; msg.className = "msg err"; return; }
        ucat = a.cat;
        $$("#unitTabs [data-ucat]").forEach(function (x) { x.setAttribute("aria-selected", x.getAttribute("data-ucat") === ucat ? "true" : "false"); });
        fillUnitSelects();
        $("unitFrom").value = a.idx; $("unitTo").value = b.idx;
        $("unitFromVal").value = m[1];
        convertUnit("from");
        msg.textContent = "Got it — see the result below."; msg.className = "msg ok";
      });

      /* Word counter — smart summary & readability */
      function countSyllables(word) {
        var w = word.toLowerCase().replace(/[^a-z]/g, "");
        if (!w) return 0;
        if (w.length <= 3) return 1;
        var groups = (w.replace(/e$/, "").match(/[aeiouy]+/g) || []).length;
        return Math.max(1, groups);
      }
      $("wcSmartBtn").addEventListener("click", function () {
        var text = $("wcText").value;
        var box = $("wcSmartBox");
        if (!text.trim()) { box.hidden = false; $("wcSmart").textContent = "Paste some text first, then run the smart analysis."; return; }
        var wordsArr = text.trim().split(/\s+/);
        var sents = splitSentences(text);
        var syll = 0; wordsArr.forEach(function (w) { syll += countSyllables(w); });
        var flesch = 206.835 - 1.015 * (wordsArr.length / Math.max(1, sents.length)) - 84.6 * (syll / wordsArr.length);
        flesch = Math.max(0, Math.min(100, Math.round(flesch)));
        var level = flesch >= 70 ? "Easy to read" : flesch >= 50 ? "Fairly readable" : flesch >= 30 ? "Quite dense — shorter sentences would help" : "Very dense — consider simplifying";
        var sum = summarizeText(text, 3);
        $("wcSmart").textContent = "";
        var p1 = document.createElement("p"); p1.style.margin = "0 0 8px";
        p1.textContent = "Readability score " + flesch + "/100 — " + level + ". Average sentence: " + Math.round(wordsArr.length / Math.max(1, sents.length)) + " words.";
        var p2 = document.createElement("p"); p2.style.margin = "0";
        p2.textContent = sum.sentences.length ? "Summary: " + sum.sentences.join(" ") : "Summary: not enough full sentences to summarise.";
        $("wcSmart").appendChild(p1); $("wcSmart").appendChild(p2);
        box.hidden = false;
      });

      /* Password — memorable passphrase */
      $("pwPhrase").addEventListener("click", function () {
        var words = ["river", "sunset", "coffee", "garden", "mountain", "piano", "harbor", "meadow", "candle", "voyage", "breeze", "falcon", "willow", "marble", "saddle", "compass", "lantern", "orchard", "velvet", "thunder", "cactus", "sailor", "pepper", "walnut", "breeze", "jungle", "mirror", "rocket", "saffron", "temple", "violet", "winter", "yellow", "zephyr", "anchor", "bamboo", "coral", "desert", "ember", "fjord"];
        var buf = new Uint32Array(8); window.crypto.getRandomValues(buf);
        function pick(n, i) { return buf[i % buf.length] % n; }
        var chosen = [];
        for (var i = 0; i < 4; i++) chosen.push(words[pick(words.length, i)]);
        chosen[0] = chosen[0].charAt(0).toUpperCase() + chosen[0].slice(1);
        var phrase = chosen.join("-") + "-" + (10 + pick(89, 5));
        $("pwOut").value = phrase;
        $("pwBar").style.width = "82%";
        $("pwBar").style.background = "var(--good)";
        $("pwStrengthText").textContent = "Strength: Strong and memorable — four random words plus a number. Easy to type, hard to guess.";
        $("pwMsg").textContent = ""; $("pwMsg").className = "msg";
      });

      /* JSON — smart fix */
      $("jsonFix").addEventListener("click", function () {
        var msg = $("jsonMsg");
        var raw = $("jsonIn").value;
        if (!raw.trim()) { msg.textContent = "Paste some JSON first."; msg.className = "msg err"; return; }
        var fixed = raw.replace(/^\uFEFF/, "")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/(^|[^:])\/\/.*$/gm, "$1")
          .replace(/,\s*([}\]])/g, "$1")
          .replace(/([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)(\s*:)/g, '$1"$2"$3');
        try {
          var obj = JSON.parse(fixed);
          $("jsonIn").value = fixed;
          $("jsonOut").value = JSON.stringify(obj, null, 2);
          msg.textContent = "Smart fix applied — comments, trailing commas and unquoted keys repaired. The JSON is valid now.";
          msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Smart fix could not repair this one: " + e.message;
          msg.className = "msg err";
        }
      });

      /* Image — smart quality */
      $("imgAuto").addEventListener("click", function () {
        if (!imgState.file) return;
        var s = imgState.file.size;
        var q = s > 5 * 1024 * 1024 ? 70 : s > 2 * 1024 * 1024 ? 78 : s > 800 * 1024 ? 85 : 92;
        if (s > 2 * 1024 * 1024 && imgState.file.type !== "image/png") $("imgFormat").value = "image/webp";
        $("imgQuality").value = q;
        $("imgQualityVal").textContent = q;
        compressImage();
        $("imgMsg").textContent = "Smart quality set to " + q + "% based on your file's size and type.";
        $("imgMsg").className = "msg ok";
      });

      /* ================= Templates ================= */
      /* ===== Templates XLSX (node-testable) ===== */
      /* ===== Templates XLSX (node-testable) ===== */
      /* Templates used to download as CSV. csvCell wrapped every "=..." value
         in double quotes, and Excel/Sheets then treat a quoted "=SUM(...)"
         as TEXT, so totals showed as literal "=SUM(B5:B7)". Templates now
         download as real .xlsx via SheetJS: formula cells carry a real
         formula plus a cached value computed by the small evaluator below
         (SUM, SUMIF and arithmetic with cell refs — the only patterns the
         templates use). If SheetJS fails to load, tplDownload falls back
         to the old CSV download so the button never dies. */
      function tplColToNum(letters) {
        var n = 0;
        for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
        return n - 1;
      }
      function tplAddr(r, c) {
        var letters = "";
        var n = c + 1;
        while (n > 0) { var m = (n - 1) % 26; letters = String.fromCharCode(65 + m) + letters; n = Math.floor((n - 1) / 26); }
        return letters + (r + 1);
      }
      function tplParseRef(ref) {
        var m = /^([A-Za-z]+)([0-9]+)$/.exec(ref);
        if (!m) return null;
        return { r: parseInt(m[2], 10) - 1, c: tplColToNum(m[1].toUpperCase()) };
      }
      function tplRawCell(grid, r, c) {
        if (r < 0 || c < 0 || r >= grid.length) return "";
        var row = grid[r];
        if (!row || c >= row.length) return "";
        var v = row[c];
        return v == null ? "" : v;
      }
      function tplCellNum(grid, ref, memo, seen) {
        var p = tplParseRef(ref);
        if (!p) return 0;
        var key = ref.toUpperCase();
        if (memo.hasOwnProperty(key)) return memo[key];
        if (seen[key]) return 0;
        var v = tplRawCell(grid, p.r, p.c);
        var out = 0;
        if (typeof v === "number") out = v;
        else if (typeof v === "string" && v.charAt(0) === "=") {
          seen[key] = true;
          out = tplEvalFormula(v.slice(1), grid, memo, seen);
          delete seen[key];
        } else if (typeof v === "string" && v !== "" && !isNaN(Number(v))) out = Number(v);
        memo[key] = out;
        return out;
      }
      function tplSumRange(grid, a, b, memo, seen) {
        var total = 0;
        var rTop = Math.min(a.r, b.r), rBot = Math.max(a.r, b.r);
        var cL = Math.min(a.c, b.c), cR = Math.max(a.c, b.c);
        for (var r = rTop; r <= rBot; r++) {
          for (var c = cL; c <= cR; c++) total += tplCellNum(grid, tplAddr(r, c), memo, seen);
        }
        return total;
      }
      function tplSumIf(grid, a1, b1, crit, a2, b2, memo, seen) {
        var total = 0;
        var rows = Math.abs(b1.r - a1.r) + 1, cols = Math.abs(b1.c - a1.c) + 1;
        var r0 = Math.min(a1.r, b1.r), c0 = Math.min(a1.c, b1.c);
        var s0r = Math.min(a2.r, b2.r), s0c = Math.min(a2.c, b2.c);
        for (var i = 0; i < rows; i++) {
          for (var j = 0; j < cols; j++) {
            var raw = tplRawCell(grid, r0 + i, c0 + j);
            if (String(raw) === String(crit)) total += tplCellNum(grid, tplAddr(s0r + i, s0c + j), memo, seen);
          }
        }
        return total;
      }
      function tplEvalFormula(f, grid, memo, seen) {
        var pos = 0;
        function skipWs() { while (f[pos] === " " || f[pos] === "\t") pos++; }
        function parseRange() {
          skipWs();
          var m = /^([A-Za-z]+)([0-9]+)/.exec(f.slice(pos));
          if (!m) return { a: { r: 0, c: 0 }, b: { r: 0, c: 0 } };
          pos += m[0].length;
          var a = tplParseRef(m[0]);
          skipWs();
          if (f[pos] === ":") {
            pos++; skipWs();
            var m2 = /^([A-Za-z]+)([0-9]+)/.exec(f.slice(pos));
            if (!m2) return { a: a, b: a };
            pos += m2[0].length;
            return { a: a, b: tplParseRef(m2[0]) };
          }
          return { a: a, b: a };
        }
        function parseFactor() {
          skipWs();
          var ch = f[pos];
          if (!ch) return 0;
          if (ch === "(") { pos++; var v = parseExpr(); skipWs(); if (f[pos] === ")") pos++; return v; }
          if (ch === "-") { pos++; return -parseFactor(); }
          if (ch === "+") { pos++; return parseFactor(); }
          if (ch === '"') {
            var end = f.indexOf('"', pos + 1);
            var s = end < 0 ? "" : f.slice(pos + 1, end);
            pos = end < 0 ? f.length : end + 1;
            return s;
          }
          if (/[0-9.]/.test(ch)) { var m = /^[0-9]+(?:\.[0-9]*)?/.exec(f.slice(pos)); pos += m[0].length; return parseFloat(m[0]); }
          if (/[A-Za-z]/.test(ch)) {
            var m = /^([A-Za-z]+)([0-9]*)/.exec(f.slice(pos));
            var name = m[1].toUpperCase();
            if (m[2] === "") {
              pos += m[1].length;
              skipWs();
              if (f[pos] === "(") {
                pos++;
                if (name === "SUM") { var rng = parseRange(); skipWs(); if (f[pos] === ")") pos++; return tplSumRange(grid, rng.a, rng.b, memo, seen); }
                if (name === "SUMIF") {
                  var r1 = parseRange(); skipWs(); if (f[pos] === ",") pos++;
                  var crit = parseFactor(); skipWs(); if (f[pos] === ",") pos++;
                  var r2 = parseRange(); skipWs(); if (f[pos] === ")") pos++;
                  return tplSumIf(grid, r1.a, r1.b, crit, r2.a, r2.b, memo, seen);
                }
                return 0;
              }
              return 0;
            }
            pos += m[0].length;
            return tplCellNum(grid, m[0], memo, seen);
          }
          pos++;
          return 0;
        }
        function parseTerm() {
          var v = parseFactor();
          for (;;) { skipWs(); var ch = f[pos]; if (ch === "*" || ch === "/") { pos++; var r = parseFactor(); v = ch === "*" ? v * r : v / r; } else return v; }
        }
        function parseExpr() {
          var v = parseTerm();
          for (;;) { skipWs(); var ch = f[pos]; if (ch === "+" || ch === "-") { pos++; var r = parseTerm(); v = ch === "+" ? v + r : v - r; } else return v; }
        }
        var out = parseExpr();
        return typeof out === "number" && isFinite(out) ? out : 0;
      }
      function tplBuildWorkbook(t) {
        var rows = t.rows();
        var ws = XLSX.utils.aoa_to_sheet(rows);
        var memo = {};
        Object.keys(ws).forEach(function (addr) {
          if (addr.charAt(0) === "!") return;
          var cell = ws[addr];
          if (cell && typeof cell.v === "string" && cell.v.charAt(0) === "=") {
            var f = cell.v.slice(1);
            ws[addr] = { f: f, t: "n", v: tplEvalFormula(f, rows, memo, {}) };
          }
        });
        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        return wb;
      }
      function tplDownload(t) {
        if (typeof XLSX !== "undefined") {
          try {
            var wb = tplBuildWorkbook(t);
            var buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
            downloadBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), t.file);
            return;
          } catch (e) { /* fall through to CSV */ }
        }
        downloadBlob(new Blob(["\ufeff" + rowsToCsv(t.rows())], { type: "text/csv;charset=utf-8" }), t.file.replace(/\.xlsx$/i, ".csv"));
      }
      /* ===== End Templates XLSX ===== */
      function csvCell(v) {
        v = String(v == null ? "" : v);
        if (/^[=+\-@]/.test(v) && !/^=/.test(v)) v = "'" + v;
        if (/[",\n]/.test(v) || /^=/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
        return v;
      }
      function rowsToCsv(rows) { return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n"); }
      var TEMPLATES = [
        { name: "Monthly Budget Planner", file: "monthly-budget-planner.xlsx",
          desc: "Income, bills, groceries, transport and savings with automatic totals and a what's-left summary.",
          rows: function () {
            var r = [["Monthly Budget Planner", "", "", ""], ["Month:", "", "", ""], [],
              ["INCOME", "Planned", "Actual", "Difference"],
              ["Salary", 3000, "", "=C5-B5"], ["Side income", 200, "", "=C6-B6"], ["Other", 0, "", "=C7-B7"],
              ["Total income", "=SUM(B5:B7)", "=SUM(C5:C7)", "=C8-B8"], [],
              ["EXPENSES", "Planned", "Actual", "Difference"],
              ["Rent / housing", 900, "", "=C11-B11"], ["Utilities", 150, "", "=C12-B12"], ["Groceries", 400, "", "=C13-B13"],
              ["Transport", 200, "", "=C14-B14"], ["Phone & internet", 80, "", "=C15-B15"], ["Eating out", 120, "", "=C16-B16"],
              ["Shopping", 150, "", "=C17-B17"], ["Health", 60, "", "=C18-B18"], ["Entertainment", 100, "", "=C19-B19"], ["Other", 50, "", "=C20-B20"],
              ["Total expenses", "=SUM(B11:B20)", "=SUM(C11:C20)", "=C21-B21"], [],
              ["SUMMARY", "Planned", "Actual", ""],
              ["Money left", "=B8-B21", "=C8-C21", ""], ["Savings goal", 300, "", ""]];
            return r;
          } },
        { name: "Invoice Template", file: "invoice-template.xlsx",
          desc: "A clean invoice layout with your details, client details, line items, tax and a grand total formula.",
          rows: function () {
            return [["INVOICE", "", "", ""], ["Invoice number:", "INV-001", "", ""], ["Date:", "", "Due date:", ""], [],
              ["FROM", "", "BILL TO", ""], ["Your name / business", "", "Client name", ""], ["Address", "", "Address", ""], ["Email", "", "Email", ""], [],
              ["Description", "Quantity", "Unit price", "Amount"],
              ["Service / product 1", 1, 100, "=B11*C11"], ["Service / product 2", 2, 100, "=B12*C12"], ["", "", "", "=B13*C13"], ["", "", "", "=B14*C14"],
              ["", "", "Subtotal", "=SUM(D11:D14)"], ["", "", "Tax %", 0], ["", "", "Tax amount", "=D15*C16/100"],
              ["", "", "TOTAL DUE", "=D15+D17"], [], ["Payment details:", "", "", ""], ["Notes / thank you:", "", "", ""]];
          } },
        { name: "Expense Tracker", file: "expense-tracker.xlsx",
          desc: "Log daily spending by category and payment method, with a running total and per-category sums.",
          rows: function () {
            return [["Date", "Description", "Category", "Payment method", "Amount"],
              ["2026-01-01", "Weekly groceries", "Groceries", "Card", 85.50],
              ["2026-01-02", "Fuel", "Transport", "Cash", 40],
              ["2026-01-03", "Coffee with a friend", "Eating out", "Card", 12],
              ["", "", "", "", ""], ["", "", "", "", ""],
              ["TOTAL", "", "", "", "=SUM(E2:E6)"], [],
              ["TOTALS BY CATEGORY", "", "", "", ""],
              ["Groceries", '=SUMIF(C2:C6,"Groceries",E2:E6)', "", "", ""],
              ["Transport", '=SUMIF(C2:C6,"Transport",E2:E6)', "", "", ""],
              ["Eating out", '=SUMIF(C2:C6,"Eating out",E2:E6)', "", "", ""]];
          } },
        { name: "Weekly Planner", file: "weekly-planner.xlsx",
          desc: "Plan the week day by day — top priority, tasks, appointments and notes for each day.",
          rows: function () {
            var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
            var r = [["Weekly Planner", "Week of:", "", ""], [], ["Day", "Top priority", "Tasks", "Appointments", "Notes"]];
            days.forEach(function (d) { r.push([d, "", "", "", ""]); });
            r.push([], ["Weekly goals", "", "", "", ""], ["1.", "", "", "", ""], ["2.", "", "", "", ""], ["3.", "", "", "", ""]);
            return r;
          } },
        { name: "To-Do List", file: "to-do-list.xlsx",
          desc: "A simple task list with priority, due date and status columns that sort and filter cleanly.",
          rows: function () {
            return [["Task", "Priority", "Due date", "Status", "Notes"],
              ["Example: Book dentist appointment", "Medium", "", "Not started", ""],
              ["", "High", "", "Not started", ""], ["", "Medium", "", "In progress", ""],
              ["", "Low", "", "Done", ""], ["", "", "", "", ""]];
          } },
        { name: "Content Calendar", file: "content-calendar.xlsx",
          desc: "Plan blog posts, pins and social posts ahead — platform, topic, status and publish date in one sheet.",
          rows: function () {
            return [["Publish date", "Platform", "Topic / title", "Keywords", "Status", "Link"],
              ["", "Blog", "", "", "Idea", ""], ["", "Pinterest", "", "", "Draft", ""],
              ["", "Instagram", "", "", "Scheduled", ""], ["", "YouTube", "", "", "Published", ""], ["", "", "", "", "", ""]];
          } }
      ];
      var tplGrid = $("tplGrid");
      TEMPLATES.forEach(function (t) {
        var card = document.createElement("div");
        card.className = "tpl";
        var h = document.createElement("h3"); h.textContent = t.name;
        var lg = document.createElement("div"); lg.className = "fmt-row"; lg.setAttribute("aria-hidden", "true");
        lg.innerHTML = '<span class="fmt fmt-excel"><i>X</i>Excel</span><span class="fmt fmt-excel fmt-plain">XLSX</span>';
        var p = document.createElement("p"); p.textContent = t.desc;
        var b = document.createElement("button");
        b.type = "button"; b.className = "btn"; b.textContent = "Download template";
        b.addEventListener("click", function () {
          tplDownload(t);
        });
        card.appendChild(h); card.appendChild(lg); card.appendChild(p); card.appendChild(b);
        tplGrid.appendChild(card);
      });

      /* ================= Image compressor ================= */
      var imgState = { file: null, url: null, blob: null };
      var imgEditTimer = null;
      var imgEditor = makeSingleEditor($("imgEditMount"), function () {
        if (imgEditTimer) clearTimeout(imgEditTimer);
        imgEditTimer = setTimeout(compressImage, 140);
      });
      function handleImageFile(file) {
        var msg = $("imgMsg");
        if (!file || !/^image\//.test(file.type)) { msg.textContent = "Please choose an image file."; msg.className = "msg err"; return; }
        imgState.file = file;
        if (imgState.url) URL.revokeObjectURL(imgState.url);
        imgState.url = URL.createObjectURL(file);
        $("imgBefore").src = imgState.url;
        $("imgBeforeSize").textContent = fmtBytes(file.size);
        $("imgControls").hidden = false;
        msg.textContent = ""; msg.className = "msg";
        var im = new Image();
        im.onload = function () { imgEditor.setImage(im); compressImage(); };
        im.src = imgState.url;
      }
      wireDrop($("imgDrop"), $("imgFile"), function (files) { handleImageFile(files[0]); });
      function compressImage() {
        if (!imgState.file) return;
        var srcCv = imgEditor.has() ? imgEditor.render(2600) : null;
        if (!srcCv) return;
        var maxW = parseInt($("imgMaxW").value, 10);
        var scale = maxW > 0 && srcCv.width > maxW ? maxW / srcCv.width : 1;
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(srcCv.width * scale);
        canvas.height = Math.round(srcCv.height * scale);
        var ctx = canvas.getContext("2d");
        ctx.drawImage(srcCv, 0, 0, canvas.width, canvas.height);
        var format = $("imgFormat").value;
        var q = parseInt($("imgQuality").value, 10) / 100;
        canvas.toBlob(function (blob) {
          if (!blob) return;
          if (imgState.blob) URL.revokeObjectURL(imgState.blob);
          imgState.blob = URL.createObjectURL(blob);
          $("imgAfter").src = imgState.blob;
          $("imgAfterSize").textContent = fmtBytes(blob.size) + " · " + canvas.width + "×" + canvas.height;
          var savedPct = imgState.file.size ? Math.round((1 - blob.size / imgState.file.size) * 100) : 0;
          $("imgSaved").textContent = savedPct > 0 ? "(" + savedPct + "% smaller)" : "";
          var ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
          var dl = $("imgDownload");
          dl.href = imgState.blob;
          dl.setAttribute("download", imgState.file.name.replace(/\.[^.]+$/, "") + "-compressed." + ext);
        }, format, q);
      }
      ["imgQuality", "imgMaxW", "imgFormat"].forEach(function (id) {
        $(id).addEventListener("input", function () { $("imgQualityVal").textContent = $("imgQuality").value; compressImage(); });
        $(id).addEventListener("change", function () { $("imgQualityVal").textContent = $("imgQuality").value; compressImage(); });
      });

      /* ================= Password generator ================= */
      function genPassword() {
        var sets = "";
        var pools = [];
        if ($("pwUpper").checked) { pools.push("ABCDEFGHJKLMNPQRSTUVWXYZ"); }
        if ($("pwLower").checked) { pools.push("abcdefghijkmnpqrstuvwxyz"); }
        if ($("pwDigits").checked) { pools.push("23456789"); }
        if ($("pwSymbols").checked) { pools.push("!@#$%^&*()-_=+[]{}<>?"); }
        var msg = $("pwMsg");
        if (!pools.length) { msg.textContent = "Tick at least one character type."; msg.className = "msg err"; return; }
        msg.textContent = ""; msg.className = "msg";
        pools.forEach(function (p) { sets += p; });
        var len = parseInt($("pwLen").value, 10);
        var chars = [];
        var buf = new Uint32Array(len * 2);
        window.crypto.getRandomValues(buf);
        var bi = 0;
        function rnd(n) { return buf[bi++] % n; }
        pools.forEach(function (p) { chars.push(p.charAt(rnd(p.length))); });
        while (chars.length < len) chars.push(sets.charAt(rnd(sets.length)));
        for (var i = chars.length - 1; i > 0; i--) { var j = rnd(i + 1); var tmp = chars[i]; chars[i] = chars[j]; chars[j] = tmp; }
        var pw = chars.join("");
        $("pwOut").value = pw;
        var variety = pools.length;
        var score = Math.min(100, Math.round(len * 3.2 + variety * 11));
        if (len < 10) score = Math.min(score, 45);
        $("pwBar").style.width = score + "%";
        $("pwBar").style.background = score < 40 ? "var(--bad)" : score < 70 ? "var(--amber)" : "var(--good)";
        $("pwStrengthText").textContent = "Strength: " + (score < 40 ? "Weak — make it longer" : score < 70 ? "Good" : "Excellent") + " · " + len + " characters, " + variety + " character types";
      }
      $("pwGen").addEventListener("click", genPassword);
      $("pwLen").addEventListener("input", function () { $("pwLenVal").textContent = $("pwLen").value; genPassword(); });
      ["pwUpper", "pwLower", "pwDigits", "pwSymbols"].forEach(function (id) { $(id).addEventListener("change", genPassword); });
      $("pwCopy").addEventListener("click", function () { copyText($("pwOut").value, $("pwMsg"), "Password copied to clipboard."); });

      /* ================= QR generator (qrcodejs) ================= */
      var qrCanvas = null;
      function genQR() {
        var msg = $("qrMsg");
        var text = $("qrText").value.trim();
        if (!text) { msg.textContent = "Enter a link or some text first."; msg.className = "msg err"; return; }
        if (typeof QRCode === "undefined") { msg.textContent = "The QR engine could not load — check your internet connection and try again."; msg.className = "msg err"; return; }
        var size = parseInt($("qrSize").value, 10) || 512;
        var out = $("qrOut");
        out.innerHTML = "";
        qrCanvas = null;
        $("qrDownload").disabled = true;
        try {
          new QRCode(out, {
            text: text,
            width: size,
            height: size,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel ? QRCode.CorrectLevel.M : 0
          });
        } catch (e) {
          out.innerHTML = '<span style="color:var(--ink-3);font-weight:700">Your QR code will appear here</span>';
          msg.textContent = "That text is too long for one QR code."; msg.className = "msg err";
          return;
        }
        qrCanvas = out.querySelector("canvas");
        var qrImg = out.querySelector("img");
        if (!qrCanvas && !qrImg) {
          msg.textContent = "The QR code could not be created — try shorter text."; msg.className = "msg err";
          return;
        }
        $("qrDownload").disabled = false;
        msg.textContent = "QR code ready — scan it with any phone camera to test it."; msg.className = "msg ok";
      }
      $("qrGen").addEventListener("click", genQR);
      $("qrDownload").addEventListener("click", function () {
        var out = $("qrOut");
        var msg = $("qrMsg");
        var srcCanvas = (qrCanvas && qrCanvas.width) ? qrCanvas : out.querySelector("canvas");
        var srcImg = out.querySelector("img");
        var size = parseInt($("qrSize").value, 10) || 512;
        function exportFrom(source, w, h) {
          var pad = Math.max(16, Math.round(size * 0.06));
          var c = document.createElement("canvas");
          c.width = w + pad * 2;
          c.height = h + pad * 2;
          var ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(source, pad, pad, w, h);
          c.toBlob(function (b) { if (b) downloadBlob(b, "qr-code.png"); }, "image/png");
        }
        if (srcCanvas && srcCanvas.width) { exportFrom(srcCanvas, srcCanvas.width, srcCanvas.height); return; }
        if (srcImg && srcImg.src) {
          var im = new Image();
          im.onload = function () { exportFrom(im, im.naturalWidth || size, im.naturalHeight || size); };
          im.onerror = function () { msg.textContent = "Download failed — generate the QR code again."; msg.className = "msg err"; };
          im.src = srcImg.src;
          return;
        }
        msg.textContent = "Generate a QR code first."; msg.className = "msg err";
      });

      /* ================= Word counter ================= */
      function updateWordCount() {
        var text = $("wcText").value;
        var words = text.trim() ? text.trim().split(/\s+/) : [];
        $("wcWords").textContent = words.length;
        $("wcChars").textContent = text.length;
        $("wcNoSpace").textContent = text.replace(/\s/g, "").length;
        var sentences = text.split(/[.!?]+/).filter(function (s) { return s.trim().length > 0; }).length;
        $("wcSent").textContent = text.trim() ? sentences : 0;
        var paras = text.split(/\n\s*\n/).filter(function (s) { return s.trim().length > 0; }).length;
        $("wcPara").textContent = text.trim() ? paras : 0;
        $("wcRead").textContent = words.length ? Math.max(1, Math.round(words.length / 200)) + " min" : "0 min";
        var freq = {};
        words.forEach(function (w) {
          var k = w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
          if (k.length > 2) freq[k] = (freq[k] || 0) + 1;
        });
        var top = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 5);
        if (top.length) {
          $("wcTopBox").hidden = false;
          $("wcTop").textContent = top.map(function (k) { return k + " × " + freq[k]; }).join("   ·   ");
        } else { $("wcTopBox").hidden = true; }
      }
      $("wcText").addEventListener("input", updateWordCount);
      $("wcClear").addEventListener("click", function () { $("wcText").value = ""; updateWordCount(); $("wcText").focus(); });

      /* ================= JSON formatter ================= */
      function runJson(minify) {
        var msg = $("jsonMsg");
        var raw = $("jsonIn").value.trim();
        if (!raw) { msg.textContent = "Paste some JSON first."; msg.className = "msg err"; return; }
        try {
          var obj = JSON.parse(raw);
          $("jsonOut").value = minify ? JSON.stringify(obj) : JSON.stringify(obj, null, 2);
          msg.textContent = "Valid JSON."; msg.className = "msg ok";
        } catch (e) {
          $("jsonOut").value = "";
          msg.textContent = "Invalid JSON: " + e.message; msg.className = "msg err";
        }
      }
      $("jsonFormat").addEventListener("click", function () { runJson(false); });
      $("jsonMinify").addEventListener("click", function () { runJson(true); });
      $("jsonCopy").addEventListener("click", function () { if ($("jsonOut").value) copyText($("jsonOut").value, $("jsonMsg"), "Output copied to clipboard."); });

      /* ================= Age calculator ================= */
      $("ageGo").addEventListener("click", function () {
        var msg = $("ageMsg");
        var dobVal = $("ageDob").value, atVal = $("ageAt").value;
        if (!dobVal || !atVal) { msg.textContent = "Choose both dates."; msg.className = "msg err"; return; }
        var dob = new Date(dobVal + "T00:00:00"), at = new Date(atVal + "T00:00:00");
        if (isNaN(dob) || isNaN(at) || at < dob) { msg.textContent = "The “age at” date must be after the date of birth."; msg.className = "msg err"; return; }
        msg.textContent = ""; msg.className = "msg";
        var years = at.getFullYear() - dob.getFullYear();
        var months = at.getMonth() - dob.getMonth();
        var days = at.getDate() - dob.getDate();
        if (days < 0) { months--; var prev = new Date(at.getFullYear(), at.getMonth(), 0); days += prev.getDate(); }
        if (months < 0) { years--; months += 12; }
        var totalDays = Math.floor((at - dob) / 86400000);
        var nextB = new Date(at.getFullYear(), dob.getMonth(), dob.getDate());
        if (nextB <= at) nextB.setFullYear(nextB.getFullYear() + 1);
        var nextIn = Math.ceil((nextB - at) / 86400000);
        $("ageYears").textContent = years;
        $("ageMonths").textContent = months;
        $("ageDays").textContent = days;
        $("ageTotalDays").textContent = totalDays.toLocaleString("en-US");
        $("ageNext").textContent = nextIn + (nextIn === 1 ? " day" : " days");
        $("ageSummary").textContent = "Born on " + dob.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
          " — that is " + years + " years, " + months + " months and " + days + " days. Next birthday: " +
          nextB.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + ".";
        $("ageResult").hidden = false;
      });

      /* ================= BMI ================= */
      var bmiMode = "metric";
      function setBmiMode(m) {
        bmiMode = m;
        $("bmiMetric").setAttribute("aria-selected", m === "metric" ? "true" : "false");
        $("bmiImperial").setAttribute("aria-selected", m === "imperial" ? "true" : "false");
        $("bmiMetricFields").hidden = m !== "metric";
        $("bmiImperialFields").hidden = m !== "imperial";
      }
      $("bmiMetric").addEventListener("click", function () { setBmiMode("metric"); });
      $("bmiImperial").addEventListener("click", function () { setBmiMode("imperial"); });
      $("bmiGo").addEventListener("click", function () {
        var msg = $("bmiMsg");
        var kg, m;
        if (bmiMode === "metric") {
          kg = parseFloat($("bmiKg").value); m = parseFloat($("bmiCm").value) / 100;
        } else {
          kg = parseFloat($("bmiLb").value) * 0.45359237;
          m = (parseFloat($("bmiFt").value || 0) * 12 + parseFloat($("bmiIn").value || 0)) * 0.0254;
        }
        if (!kg || !m || kg <= 0 || m <= 0) { msg.textContent = "Enter a valid weight and height."; msg.className = "msg err"; $("bmiResult").hidden = true; return; }
        msg.textContent = ""; msg.className = "msg";
        var bmi = kg / (m * m);
        $("bmiValue").textContent = bmi.toFixed(1);
        var cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy weight" : bmi < 30 ? "Overweight" : "Obese";
        $("bmiCategory").textContent = "Category: " + cat + " · Height " + m.toFixed(2) + " m · Weight " + kg.toFixed(1) + " kg";
        $("bmiResult").hidden = false;
      });

      /* ================= Percentage ================= */
      function updatePercent() {
        var a = parseFloat($("pctA").value), b = parseFloat($("pctB").value);
        $("pctOut1").textContent = (!isNaN(a) && !isNaN(b)) ? fmtNum(a / 100 * b, 4) : "—";
        var f = parseFloat($("pctFrom").value), t = parseFloat($("pctTo").value);
        if (!isNaN(f) && !isNaN(t) && f !== 0) {
          var ch = (t - f) / Math.abs(f) * 100;
          $("pctOut2").textContent = (ch > 0 ? "+" : "") + fmtNum(ch, 2) + "%";
          $("pctOut2Note").textContent = ch === 0 ? "No change." : (ch > 0 ? "An increase" : "A decrease") + " of " + fmtNum(Math.abs(t - f), 4) + ".";
        } else { $("pctOut2").textContent = "—"; $("pctOut2Note").textContent = ""; }
        var price = parseFloat($("pctPrice").value), off = parseFloat($("pctOff").value);
        if (!isNaN(price) && !isNaN(off)) {
          var finalPrice = price * (1 - off / 100);
          $("pctOut3").textContent = fmtNum(finalPrice, 2);
          $("pctOut3Note").textContent = "You save " + fmtNum(price - finalPrice, 2) + " (" + fmtNum(off, 2) + "% off " + fmtNum(price, 2) + ").";
        } else { $("pctOut3").textContent = "—"; $("pctOut3Note").textContent = ""; }
      }
      ["pctA", "pctB", "pctFrom", "pctTo", "pctPrice", "pctOff"].forEach(function (id) { $(id).addEventListener("input", updatePercent); });

      /* ================= PDF Studio — advanced tools ================= */
      function zipReady(msgEl) {
        if (typeof JSZip === "undefined") {
          if (msgEl) { msgEl.textContent = "The file-pack engine could not load — check your internet connection and try again."; msgEl.className = "msg err"; }
          return false;
        }
        return true;
      }
      async function jsPdfDoc(file) {
        var data = new Uint8Array(await file.arrayBuffer());
        return await pdfjsLib.getDocument({ data: data }).promise;
      }
      async function renderPdfPage(pdf, n, scale) {
        var page = await pdf.getPage(n);
        var viewport = page.getViewport({ scale: scale });
        var canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: viewport }).promise;
        return canvas;
      }
      function canvasPngBytes(canvas) {
        return new Promise(function (res, rej) {
          canvas.toBlob(function (b) { if (b) b.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }, rej); else rej(new Error("canvas")); }, "image/png");
        });
      }
      async function extractTextByPage(file) {
        var pdf = await jsPdfDoc(file);
        var arr = [];
        for (var i = 1; i <= pdf.numPages; i++) {
          var page = await pdf.getPage(i);
          var tc = await page.getTextContent();
          var line = "", lines = [];
          tc.items.forEach(function (it) {
            if (it.hasEOL) { lines.push(line + it.str); line = ""; }
            else line += it.str + " ";
          });
          if (line.trim()) lines.push(line);
          arr.push(lines.join("\n"));
        }
        return arr;
      }
      async function buildTextPdf(blocks, opts) {
        opts = opts || {};
        var doc = await PDFLib.PDFDocument.create();
        var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
        var bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
        var dims = opts.letter ? [612, 792] : [595.28, 841.89];
        var margin = 54, maxW = dims[0] - margin * 2;
        var page = doc.addPage(dims), y = dims[1] - margin;
        function newPage() { page = doc.addPage(dims); y = dims[1] - margin; }
        function wrap(text, fnt, size) {
          var words = String(text).split(/\s+/).filter(Boolean), lines = [], cur = "";
          words.forEach(function (w) {
            var test = cur ? cur + " " + w : w;
            if (fnt.widthOfTextAtSize(test, size) > maxW && cur) { lines.push(cur); cur = w; }
            else cur = test;
          });
          if (cur) lines.push(cur);
          return lines;
        }
        function drawBlock(text, fnt, size, gapAfter) {
          wrap(text, fnt, size).forEach(function (line) {
            if (y < margin + size * 1.5) newPage();
            page.drawText(line, { x: margin, y: y, size: size, font: fnt, color: PDFLib.rgb(0.1, 0.1, 0.1) });
            y -= size * 1.5;
          });
          y -= gapAfter;
        }
        blocks.forEach(function (b) {
          if (b.heading === 1) drawBlock(b.text, bold, 17, 8);
          else if (b.heading === 2) drawBlock(b.text, bold, 13.5, 5);
          else if (b.mono) drawBlock(b.text, font, 8.5, 1);
          else drawBlock(b.text, font, 11, 6);
        });
        if (opts.title) doc.setTitle(opts.title);
        return new Blob([await doc.save()], { type: "application/pdf" });
      }
      async function imagesToPdfBlob(files, mode) {
        var doc = await PDFLib.PDFDocument.create();
        for (var i = 0; i < files.length; i++) {
          var f = files[i], bytes = await f.arrayBuffer(), emb;
          if (f.type === "image/jpeg" || f.type === "image/jpg") emb = await doc.embedJpg(bytes);
          else if (f.type === "image/png") emb = await doc.embedPng(bytes);
          else emb = await doc.embedPng(await fileToPngBytes(f));
          var pw, ph;
          if (mode === "fit") { pw = emb.width; ph = emb.height; }
          else if (mode === "letter") { pw = 612; ph = 792; }
          else { pw = 595.28; ph = 841.89; }
          var page = doc.addPage([pw, ph]);
          var margin = mode === "fit" ? 0 : 36;
          var scale = Math.min((pw - margin * 2) / emb.width, (ph - margin * 2) / emb.height);
          var w = emb.width * scale, h = emb.height * scale;
          page.drawImage(emb, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
        return new Blob([await doc.save()], { type: "application/pdf" });
      }
      function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

      /* ----- Organize: page thumbnails with tap-to-keep ----- */
      var orgSel = {};
      wireDrop($("orgDrop"), $("orgFile"), async function (files) {
        var grid = $("orgThumbs"); grid.innerHTML = "";
        $("orgThumbHint").textContent = "";
        orgSel = {};
        if (!pdfJsReady(null)) return;
        try {
          var pdf = await jsPdfDoc(files[0]);
          for (var i = 1; i <= pdf.numPages; i++) {
            var canvas = await renderPdfPage(pdf, i, 0.45);
            var fig = document.createElement("figure");
            fig.className = "sel";
            var cap = document.createElement("figcaption"); cap.textContent = "Page " + i + " ✓";
            fig.appendChild(canvas); fig.appendChild(cap);
            (function (figEl, capEl, n) {
              orgSel[n] = true;
              figEl.addEventListener("click", function () {
                orgSel[n] = !orgSel[n];
                figEl.className = orgSel[n] ? "sel" : "";
                capEl.textContent = "Page " + n + (orgSel[n] ? " ✓" : "");
                var kept = Object.keys(orgSel).filter(function (k) { return orgSel[k]; }).map(Number).sort(function (a, b) { return a - b; });
                $("orgMode").value = "keep";
                $("orgRange").value = kept.join(", ");
              });
            })(fig, cap, i);
            grid.appendChild(fig);
          }
          $("orgThumbHint").textContent = "Tap a page thumbnail to keep or drop it — the Pages box below updates itself. You can still type ranges by hand, or switch to Reorder mode.";
          $("orgThumbHint").className = "msg ok";
        } catch (e) { /* the main loader already reports unreadable files */ }
      });

      /* ----- Scan to PDF ----- */
      var scanStudio = makePageStudio($("scanStudio"), $("scanMsg"), {
        onPagesChanged: function (n) { $("scanGo").disabled = n < 1; }
      });
      var scanStream = null;
      wireDrop($("scanDrop"), $("scanFiles"), async function (files) {
        var n = await scanStudio.addFiles(files);
        if (n) { var msg = $("scanMsg"); msg.textContent = n + " page(s) added and auto-cropped. Tap Edit on any page to adjust crop, rotation and filters."; msg.className = "msg ok"; }
      });
      $("scanClear").addEventListener("click", function () { scanStudio.clear(); });
      $("scanCamBtn").addEventListener("click", async function () {
        var msg = $("scanMsg");
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          msg.textContent = "This browser cannot open a live camera here — use the photo picker above instead, it opens your camera app on most phones."; msg.className = "msg err"; return;
        }
        try {
          scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
          var v = $("scanVideo");
          v.srcObject = scanStream; v.hidden = false;
          $("scanSnap").hidden = false; $("scanCamStop").hidden = false; $("scanCamBtn").hidden = true;
          msg.textContent = "Camera open — point it at a page and tap Capture page. Capture as many pages as you like."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Camera permission was not given — use the photo picker above instead."; msg.className = "msg err";
        }
      });
      function stopScanCam() {
        if (scanStream) { scanStream.getTracks().forEach(function (t) { t.stop(); }); scanStream = null; }
        $("scanVideo").hidden = true; $("scanSnap").hidden = true; $("scanCamStop").hidden = true; $("scanCamBtn").hidden = false;
      }
      $("scanCamStop").addEventListener("click", stopScanCam);
      $("scanSnap").addEventListener("click", function () {
        var v = $("scanVideo");
        if (!v.videoWidth) return;
        var canvas = document.createElement("canvas");
        canvas.width = v.videoWidth; canvas.height = v.videoHeight;
        canvas.getContext("2d").drawImage(v, 0, 0);
        canvas.toBlob(async function (b) {
          if (!b) return;
          try {
            await scanStudio.addBlob(b);
            var msg = $("scanMsg");
            msg.textContent = "Page " + scanStudio.count() + " captured and auto-cropped — keep scanning, or close the camera and edit your pages."; msg.className = "msg ok";
          } catch (e) {}
        }, "image/jpeg", 0.92);
      });
      $("scanGo").addEventListener("click", async function () {
        var msg = $("scanMsg");
        var pages = scanStudio.pages();
        if (!pages.length || !pdfLibReady(msg)) return;
        msg.textContent = "Building your scanned PDF — applying crop, rotation and filters to " + pages.length + " page(s)…"; msg.className = "msg";
        try {
          var files = [];
          for (var i = 0; i < pages.length; i++) {
            var cv = ixRender(pages[i], 2000);
            var blob = await new Promise(function (res) { cv.toBlob(res, "image/jpeg", 0.9); });
            files.push(new File([blob], "page-" + (i + 1) + ".jpg", { type: "image/jpeg" }));
          }
          var out = await imagesToPdfBlob(files, $("scanSize").value);
          downloadBlob(out, "scanned.pdf");
          msg.textContent = "Done — scanned.pdf downloaded with " + pages.length + " page(s)."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong building the PDF. Try again with fewer or smaller photos."; msg.className = "msg err";
        }
      });

      /* ----- Repair PDF ----- */
      var repairStore = { file: null };
      wireSinglePdf("repairDrop", "repairFile", "repairInfo", "repairGo", repairStore);
      $("repairGo").addEventListener("click", async function () {
        var msg = $("repairMsg");
        if (!repairStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Repairing…"; msg.className = "msg";
        var bytes = await repairStore.file.arrayBuffer();
        try {
          var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true, throwOnInvalidObject: false });
          var out = await PDFLib.PDFDocument.create();
          var pages = await out.copyPages(doc, doc.getPageIndices());
          pages.forEach(function (p) { out.addPage(p); });
          try { out.setTitle(doc.getTitle() || ""); out.setAuthor(doc.getAuthor() || ""); } catch (e) {}
          downloadBlob(new Blob([await out.save({ useObjectStreams: true })], { type: "application/pdf" }), baseName(repairStore.file) + "-repaired.pdf");
          msg.textContent = "Repaired — the rebuilt PDF has all " + out.getPageCount() + " page(s), with a fresh, clean file structure."; msg.className = "msg ok";
          return;
        } catch (e1) { /* fall through to image recovery */ }
        if (!pdfJsReady(msg)) return;
        try {
          var pdf = await jsPdfDoc(repairStore.file);
          var out2 = await PDFLib.PDFDocument.create();
          for (var i = 1; i <= pdf.numPages; i++) {
            var canvas = await renderPdfPage(pdf, i, 2);
            var png = await canvasPngBytes(canvas);
            var emb = await out2.embedPng(png);
            var pg = out2.addPage([emb.width / 2, emb.height / 2]);
            pg.drawImage(emb, { x: 0, y: 0, width: emb.width / 2, height: emb.height / 2 });
          }
          downloadBlob(new Blob([await out2.save()], { type: "application/pdf" }), baseName(repairStore.file) + "-recovered.pdf");
          msg.textContent = "Deep recovery done — the file was too damaged to rebuild normally, so its " + pdf.numPages + " page(s) were recovered as page pictures in a new PDF."; msg.className = "msg ok";
        } catch (e2) {
          msg.textContent = "This file could not be repaired — it may not be a PDF at all, or it is password-protected (try Unlock first)."; msg.className = "msg err";
        }
      });


      /* ===== Smart Layout Engine (25 Dec 2026): position-aware PDF reading =====
         Real heuristic reconstruction, runs on-device: groups PDF.js text items
         into lines by Y, splits cells by X gaps, detects table blocks from
         repeated column positions. Not a paid AI service. */
      async function extractLayoutPages(file){
        var pdf=await jsPdfDoc(file),pages=[];
        for(var i=1;i<=pdf.numPages;i++){
          var page=await pdf.getPage(i),tc=await page.getTextContent(),vp=page.getViewport({scale:1});
          var items=[];
          tc.items.forEach(function(it){
            if(!it.str||!it.str.trim())return;
            var tr=it.transform,size=Math.hypot(tr[2],tr[3])||it.height||11;
            items.push({text:it.str,x:tr[4],y:tr[5],w:it.width||0,size:size,
              bold:/bold|black|heavy/i.test(it.fontName||''),font:it.fontName||''});
          });
          items.sort(function(a,b){return b.y-a.y||a.x-b.x;});
          var lines=[];
          items.forEach(function(it){
            var ln=null;
            for(var j=0;j<lines.length;j++){if(Math.abs(lines[j].y-it.y)<=Math.max(2,it.size*0.35)){ln=lines[j];break;}}
            if(!ln){ln={y:it.y,size:it.size,items:[]};lines.push(ln);}
            ln.items.push(it);ln.size=Math.max(ln.size,it.size);
          });
          lines.sort(function(a,b){return b.y-a.y;});
          lines.forEach(function(ln){
            ln.items.sort(function(a,b){return a.x-b.x;});
            ln.cells=[];var cur=null;
            ln.items.forEach(function(it){
              var gap=cur?it.x-(cur.x+cur.w):0;
              if(!cur||gap>Math.max(14,it.size*1.4)){cur={x:it.x,w:it.w,text:it.text,size:it.size,bold:it.bold};ln.cells.push(cur);}
              else{cur.text+=(gap>it.size*0.25?' ':'')+it.text;cur.w=(it.x+it.w)-cur.x;cur.bold=cur.bold||it.bold;}
            });
            ln.text=ln.cells.map(function(c){return c.text.trim();}).join('  ');
            ln.x=ln.cells.length?ln.cells[0].x:0;
          });
          pages.push({width:vp.width,height:vp.height,lines:lines});
        }
        return pages;
      }
      function detectBlocks(pages){
        var blocks=[];
        pages.forEach(function(pg,pi){
          if(pi>0)blocks.push({type:'pagebreak'});
          var sizes=pg.lines.map(function(l){return l.size;}).sort(function(a,b){return a-b;});
          var body=sizes.length?sizes[Math.floor(sizes.length/2)]:11;
          var i=0;
          while(i<pg.lines.length){
            var ln=pg.lines[i];
            // Table: run of >=2 lines with >=2 cells sharing column starts
            if(ln.cells.length>=2){
              var run=[ln],j=i+1;
              while(j<pg.lines.length&&pg.lines[j].cells.length>=2){
                var a=ln.cells,b=pg.lines[j].cells,match=0;
                b.forEach(function(c){a.forEach(function(d){if(Math.abs(c.x-d.x)<28)match++;});});
                if(match>=Math.min(2,b.length-0)||b.length===a.length)run.push(pg.lines[j]);else break;
                j++;
              }
              if(run.length>=2){
                var cols=Math.max.apply(null,run.map(function(r){return r.cells.length;}));
                blocks.push({type:'table',rows:run.map(function(r){
                  var row=r.cells.map(function(c){return {text:c.text.trim(),bold:c.bold};});
                  while(row.length<cols)row.push({text:'',bold:false});
                  return row;})});
                i=j;continue;
              }
            }
            var t=ln.text.trim();
            if(t){
              var align=ln.x>pg.width*0.32&&ln.x<pg.width*0.62&&t.length<70?'center':(ln.x>pg.width*0.62?'right':'left');
              if(ln.size>=body*1.55&&t.length<120)blocks.push({type:'h1',text:t,align:align});
              else if(ln.size>=body*1.22&&t.length<120)blocks.push({type:'h2',text:t,align:align});
              else blocks.push({type:'p',text:t,align:align,size:Math.round(ln.size),bold:ln.cells.some(function(c){return c.bold;})});
            }
            i++;
          }
        });
        return blocks;
      }
      function xmlEsc(s){return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
      function docxPara(b){
        var style=b.type==='h1'?'Heading1':b.type==='h2'?'Heading2':'Normal';
        var sz=b.type==='h1'?34:b.type==='h2'?28:Math.max(18,Math.min(26,(b.size||11)*2));
        var jc=b.align==='center'?'<w:jc w:val="center"/>':b.align==='right'?'<w:jc w:val="right"/>':'';
        var bold=(b.bold||b.type!=='p')?'<w:b/>':'';
        return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/>'+jc+'<w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr>'+
          '<w:r><w:rPr>'+bold+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+xmlEsc(b.text)+'</w:t></w:r></w:p>';
      }
      function docxTable(b){
        var cols=b.rows[0].length,grid='';
        for(var c=0;c<cols;c++)grid+='<w:gridCol w:w="'+Math.floor(9000/cols)+'"/>';
        var rows=b.rows.map(function(row,ri){
          var cells=row.map(function(cell){
            var bold=(ri===0||cell.bold)?'<w:b/>':'';
            var shd=ri===0?'<w:shd w:val="clear" w:fill="D9E2F3"/>':'';
            return '<w:tc><w:tcPr>'+shd+'<w:tcBorders><w:top w:val="single" w:sz="6" w:color="8EA9DB"/><w:left w:val="single" w:sz="6" w:color="8EA9DB"/><w:bottom w:val="single" w:sz="6" w:color="8EA9DB"/><w:right w:val="single" w:sz="6" w:color="8EA9DB"/></w:tcBorders></w:tcPr>'+
              '<w:p><w:r><w:rPr>'+bold+'<w:sz w:val="21"/></w:rPr><w:t xml:space="preserve">'+xmlEsc(cell.text)+'</w:t></w:r></w:p></w:tc>';
          }).join('');
          return '<w:tr>'+cells+'</w:tr>';
        }).join('');
        return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblLayout w:type="autofit"/></w:tblPr><w:tblGrid>'+grid+'</w:tblGrid>'+rows+'</w:tbl><w:p/>';
      }
      async function buildDocx(blocks,title){
        var body=blocks.map(function(b){
          if(b.type==='table')return docxTable(b);
          if(b.type==='pagebreak')return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
          return docxPara(b);
        }).join('');
        var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>';
        var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
        '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>'+
        '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:spacing w:before="240" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="34"/><w:color w:val="1F3864"/></w:rPr></w:style>'+
        '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:spacing w:before="200" w:after="100"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="2E5496"/></w:rPr></w:style></w:styles>';
        var zip=new JSZip();
        zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>');
        zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>');
        zip.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
        zip.file('word/document.xml',doc);zip.file('word/styles.xml',styles);
        zip.file('docProps/core.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+xmlEsc(title||'Blue Eyes Tools')+'</dc:title><dc:creator>Blue Eyes Tools</dc:creator></cp:coreProperties>');
        return await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
      }
      /* Smart text helpers (on-device heuristics, labelled Smart not AI) */
      function smartClean(t){return String(t||'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n')
        .replace(/([a-z])-\n([a-z])/g,'$1$2').split('\n').map(function(l){return l.trim();}).join('\n').trim();}
      function smartKeywords(t){return summarizeText(t,5).keywords;}
      function smartDetect(file){
        var n=(file&&file.name||'').toLowerCase(),ext=(n.match(/\.([a-z0-9]+)$/)||[])[1]||'';
        var kind={pdf:'PDF document',docx:'Word document',xlsx:'Excel spreadsheet',pptx:'PowerPoint',png:'PNG image',jpg:'JPEG image',jpeg:'JPEG image',txt:'Text file'}[ext]||'File';
        var tip=file&&file.size>5*1024*1024?'Large file — Compress tool recommended before sharing.':'Size looks fine for sharing.';
        return 'Smart detect: '+kind+' • '+fmtBytes(file?file.size:0)+'. '+tip;
      }

      /* ----- PDF to Word (layout + real tables, .docx) ----- */
      var wordStore = { file: null };
      wireDrop($("wordDrop"), $("wordFile"), function (files) {
        wordStore.file = files[0];
        $("wordInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("wordInfo").className = "msg ok";
        $("wordGo").disabled = false;
      });
      $("wordGo").addEventListener("click", async function () {
        var msg = $("wordMsg");
        if (!wordStore.file || !pdfJsReady(msg) || !zipReady(msg)) return;
        msg.textContent = "Smart layout reading — detecting headings, columns and tables…"; msg.className = "msg";
        try {
          var pages = await extractLayoutPages(wordStore.file);
          var blocks = detectBlocks(pages);
          var tables = blocks.filter(function(b){return b.type==='table';}).length;
          if (!blocks.some(function(b){return b.text||b.type==='table';})) {
            msg.textContent = "No readable text found — this PDF looks scanned. Run OCR first, then convert."; msg.className = "msg err"; return;
          }
          var blob = await buildDocx(blocks, baseName(wordStore.file));
          downloadBlob(blob, baseName(wordStore.file) + ".docx");
          msg.textContent = "Done — Word (.docx) downloaded with layout preserved: " + tables + " table(s) rebuilt as real Word tables, headings and alignment kept.";
          msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be read. If it is scanned images, run OCR first, then convert the result."; msg.className = "msg err";
        }
      });

      /* ----- PDF to PowerPoint (real .pptx) ----- */
      var pptStore = { file: null };
      wireDrop($("pptDrop"), $("pptFile"), function (files) {
        pptStore.file = files[0];
        $("pptInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("pptInfo").className = "msg ok";
        $("pptGo").disabled = false;
      });
      $("pptGo").addEventListener("click", async function () {
        var msg = $("pptMsg");
        if (!pptStore.file || !pdfJsReady(msg) || !zipReady(msg)) return;
        msg.textContent = "Building your presentation…"; msg.className = "msg";
        try {
          var pdf = await jsPdfDoc(pptStore.file);
          var scale = parseFloat($("pptScale").value);
          var zip = new JSZip();
          var CX = 12192000, CY = 6858000;
          var ct = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'];
          var presIds = "", presRels = '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>';
          for (var i = 1; i <= pdf.numPages; i++) {
            var canvas = await renderPdfPage(pdf, i, scale);
            var png = await canvasPngBytes(canvas);
            zip.file("ppt/media/image" + i + ".png", png);
            ct.push('<Override PartName="/ppt/slides/slide' + i + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>');
            presIds += '<p:sldId id="' + (255 + i) + '" r:id="rId' + (i + 1) + '"/>';
            presRels += '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + i + '.xml"/>';
            zip.file("ppt/slides/slide" + i + ".xml",
              '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:pic><p:nvPicPr><p:cNvPr id="2" name="Page ' + i + '"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + CX + '" cy="' + CY + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>');
            zip.file("ppt/slides/_rels/slide" + i + ".xml.rels",
              '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image' + i + '.png"/></Relationships>');
            msg.textContent = "Building slide " + i + " of " + pdf.numPages + "…";
          }
          ct.push("</Types>");
          zip.file("[Content_Types].xml", ct.join(""));
          zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>');
          zip.file("ppt/presentation.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>' + presIds + '</p:sldIdLst><p:sldSz cx="' + CX + '" cy="' + CY + '" type="wide"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>');
          zip.file("ppt/_rels/presentation.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + presRels + '</Relationships>');
          zip.file("ppt/slideMasters/slideMaster1.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:defRPr sz="2800"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>');
          zip.file("ppt/slideMasters/_rels/slideMaster1.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>');
          zip.file("ppt/slideLayouts/slideLayout1.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>');
          zip.file("ppt/slideLayouts/_rels/slideLayout1.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>');
          zip.file("ppt/theme/theme1.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>');
          var blob = await zip.generateAsync({ type: "blob" });
          downloadBlob(blob, baseName(pptStore.file) + ".pptx");
          msg.textContent = "Done — PowerPoint downloaded with " + pdf.numPages + " slide(s), one per page."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be converted."; msg.className = "msg err";
        }
      });

      /* ----- PDF to Excel (CSV) ----- */
      var excelStore = { file: null };
      wireDrop($("excelDrop"), $("excelFile"), function (files) {
        excelStore.file = files[0];
        $("excelInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("excelInfo").className = "msg ok";
        $("excelGo").disabled = false;
      });
      $("excelGo").addEventListener("click", async function () {
        var msg = $("excelMsg");
        if (!excelStore.file || !pdfJsReady(msg)) return;
        msg.textContent = "Converting…"; msg.className = "msg";
        try {
          var layoutPages = await extractLayoutPages(excelStore.file);
          var rows = [];
          layoutPages.forEach(function (pg) {
            pg.lines.forEach(function (ln) {
              if (ln.text.trim()) rows.push(ln.cells.map(function(c){return c.text.trim();}));
            });
          });
          if (!rows.length) { msg.textContent = "No readable text found — if this PDF is scanned images, run OCR first."; msg.className = "msg err"; return; }
          downloadBlob(new Blob(["\ufeff" + rowsToCsv(rows)], { type: "text/csv;charset=utf-8" }), baseName(excelStore.file) + ".csv");
          msg.textContent = "Done — spreadsheet downloaded with " + rows.length + " row(s). Open it in Excel or Google Sheets."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be read."; msg.className = "msg err";
        }
      });

      /* ----- Word / PPTX / spreadsheet to PDF ----- */
      function xmlDoc(text) { return new DOMParser().parseFromString(text, "text/xml"); }
      function nodeText(el, tag) {
        var parts = [];
        var nodes = el.getElementsByTagName(tag);
        for (var i = 0; i < nodes.length; i++) parts.push(nodes[i].textContent);
        return parts.join("");
      }
      var wordInStore = { file: null };
      wireDrop($("wordInDrop"), $("wordInFile"), function (files) {
        wordInStore.file = files[0];
        $("wordInInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("wordInInfo").className = "msg ok";
        $("wordInGo").disabled = false;
      });
      $("wordInGo").addEventListener("click", async function () {
        var msg = $("wordInMsg");
        if (!wordInStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Converting…"; msg.className = "msg";
        try {
          var blocks = [];
          if (/\.txt$/i.test(wordInStore.file.name)) {
            (await wordInStore.file.text()).split(/\n\s*\n/).forEach(function (p) { if (p.trim()) blocks.push({ text: p.trim() }); });
          } else {
            if (!zipReady(msg)) return;
            var zip = await JSZip.loadAsync(await wordInStore.file.arrayBuffer());
            var docFile = zip.file("word/document.xml");
            if (!docFile) throw new Error("docx");
            var doc = xmlDoc(await docFile.async("text"));
            var paras = doc.getElementsByTagName("w:p");
            for (var i = 0; i < paras.length; i++) {
              var p = paras[i];
              var txt = nodeText(p, "w:t").trim();
              if (!txt) continue;
              var heading = 0;
              var styles = p.getElementsByTagName("w:pStyle");
              if (styles.length) {
                var v = (styles[0].getAttribute("w:val") || "").toLowerCase();
                if (v.indexOf("heading1") !== -1 || v === "title") heading = 1;
                else if (v.indexOf("heading") !== -1) heading = 2;
              }
              blocks.push({ text: txt, heading: heading });
            }
          }
          if (!blocks.length) { msg.textContent = "No readable text was found in that file."; msg.className = "msg err"; return; }
          var blob = await buildTextPdf(blocks, { title: baseName(wordInStore.file) });
          downloadBlob(blob, baseName(wordInStore.file) + ".pdf");
          msg.textContent = "Done — PDF downloaded (" + blocks.length + " paragraphs and headings)."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That file could not be converted. Make sure it is a real .docx or .txt file."; msg.className = "msg err";
        }
      });

      var pptInStore = { file: null };
      wireDrop($("pptInDrop"), $("pptInFile"), function (files) {
        pptInStore.file = files[0];
        $("pptInInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("pptInInfo").className = "msg ok";
        $("pptInGo").disabled = false;
      });
      $("pptInGo").addEventListener("click", async function () {
        var msg = $("pptInMsg");
        if (!pptInStore.file || !pdfLibReady(msg) || !zipReady(msg)) return;
        msg.textContent = "Converting…"; msg.className = "msg";
        try {
          var zip = await JSZip.loadAsync(await pptInStore.file.arrayBuffer());
          var mediaNames = Object.keys(zip.files).filter(function (n) { return /^ppt\/media\/[^/]+\.(png|jpe?g)$/i.test(n); }).sort();
          if (mediaNames.length) {
            var files = [];
            for (var i = 0; i < mediaNames.length; i++) {
              var blob = await zip.file(mediaNames[i]).async("blob");
              var ext = /\.png$/i.test(mediaNames[i]) ? "png" : "jpg";
              files.push(new File([blob], "slide-" + (i + 1) + "." + ext, { type: ext === "png" ? "image/png" : "image/jpeg" }));
            }
            downloadBlob(await imagesToPdfBlob(files, "fit"), baseName(pptInStore.file) + ".pdf");
            msg.textContent = "Done — PDF downloaded with " + files.length + " slide picture(s)."; msg.className = "msg ok";
            return;
          }
          var slideNames = Object.keys(zip.files).filter(function (n) { return /^ppt\/slides\/slide\d+\.xml$/.test(n); }).sort(function (a, b) { return parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10); });
          if (!slideNames.length) { msg.textContent = "No slides were found in that file."; msg.className = "msg err"; return; }
          var blocks = [];
          for (var s = 0; s < slideNames.length; s++) {
            var sdoc = xmlDoc(await zip.file(slideNames[s]).async("text"));
            var texts = [];
            var tnodes = sdoc.getElementsByTagName("a:t");
            for (var t = 0; t < tnodes.length; t++) texts.push(tnodes[t].textContent);
            blocks.push({ text: "Slide " + (s + 1), heading: 1 });
            texts.forEach(function (tx) { if (tx.trim()) blocks.push({ text: tx.trim() }); });
          }
          downloadBlob(await buildTextPdf(blocks, { title: baseName(pptInStore.file), letter: true }), baseName(pptInStore.file) + ".pdf");
          msg.textContent = "Done — this deck had no slide pictures, so its text was laid out as a PDF (" + slideNames.length + " slides)."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That file could not be converted. Make sure it is a real .pptx file."; msg.className = "msg err";
        }
      });

      function parseCsv(text) {
        var rows = [], row = [], cur = "", inQ = false;
        for (var i = 0; i < text.length; i++) {
          var c = text[i];
          if (inQ) {
            if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
            else cur += c;
          } else if (c === '"') inQ = true;
          else if (c === ",") { row.push(cur); cur = ""; }
          else if (c === "\n" || c === "\r") {
            if (c === "\r" && text[i + 1] === "\n") i++;
            row.push(cur); cur = "";
            if (row.length > 1 || row[0] !== "") rows.push(row);
            row = [];
          } else cur += c;
        }
        if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
        return rows;
      }
      async function sheetRowsFromXlsx(file) {
        var zip = await JSZip.loadAsync(await file.arrayBuffer());
        var strings = [];
        var ssFile = zip.file("xl/sharedStrings.xml");
        if (ssFile) {
          var ss = xmlDoc(await ssFile.async("text"));
          var sis = ss.getElementsByTagName("si");
          for (var i = 0; i < sis.length; i++) strings.push(nodeText(sis[i], "t"));
        }
        var sheetName = Object.keys(zip.files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); }).sort()[0];
        if (!sheetName) return [];
        var sheet = xmlDoc(await zip.file(sheetName).async("text"));
        var rows = [];
        var rowEls = sheet.getElementsByTagName("row");
        for (var r = 0; r < rowEls.length; r++) {
          var cells = rowEls[r].getElementsByTagName("c");
          var outRow = [];
          for (var c = 0; c < cells.length; c++) {
            var cell = cells[c];
            var ref = cell.getAttribute("r") || "";
            var col = 0;
            var letters = (ref.match(/^[A-Z]+/) || ["A"])[0];
            for (var li = 0; li < letters.length; li++) col = col * 26 + (letters.charCodeAt(li) - 64);
            while (outRow.length < col - 1) outRow.push("");
            var type = cell.getAttribute("t");
            var vEls = cell.getElementsByTagName("v");
            var val = "";
            if (type === "inlineStr") val = nodeText(cell, "t");
            else if (vEls.length) { val = vEls[0].textContent; if (type === "s") val = strings[parseInt(val, 10)] || ""; }
            outRow.push(val);
          }
          rows.push(outRow);
        }
        return rows;
      }
      var excelInStore = { file: null };
      wireDrop($("excelInDrop"), $("excelInFile"), function (files) {
        excelInStore.file = files[0];
        $("excelInInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to convert.";
        $("excelInInfo").className = "msg ok";
        $("excelInGo").disabled = false;
      });
      $("excelInGo").addEventListener("click", async function () {
        var msg = $("excelInMsg");
        if (!excelInStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Converting…"; msg.className = "msg";
        try {
          var rows;
          if (/\.csv$/i.test(excelInStore.file.name)) rows = parseCsv(await excelInStore.file.text());
          else { if (!zipReady(msg)) return; rows = await sheetRowsFromXlsx(excelInStore.file); }
          rows = rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
          if (!rows.length) { msg.textContent = "No data rows were found in that sheet."; msg.className = "msg err"; return; }
          var doc = await PDFLib.PDFDocument.create();
          var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
          var bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
          var dims = [841.89, 595.28];
          var margin = 40, cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
          var colW = (dims[0] - margin * 2) / cols, rowH = 15;
          var page = doc.addPage(dims), y = dims[1] - margin;
          function newPage() { page = doc.addPage(dims); y = dims[1] - margin; }
          rows.forEach(function (r, ri) {
            if (y < margin + rowH) newPage();
            for (var c = 0; c < cols; c++) {
              var txt = String(r[c] == null ? "" : r[c]);
              var fnt = ri === 0 ? bold : font, size = 8.5;
              while (txt.length && fnt.widthOfTextAtSize(txt, size) > colW - 6) txt = txt.slice(0, -1);
              page.drawText(txt, { x: margin + c * colW + 3, y: y, size: size, font: fnt, color: PDFLib.rgb(0.1, 0.1, 0.1) });
            }
            page.drawLine({ start: { x: margin, y: y - 4 }, end: { x: dims[0] - margin, y: y - 4 }, thickness: 0.4, color: PDFLib.rgb(0.8, 0.8, 0.8) });
            y -= rowH;
          });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(excelInStore.file) + ".pdf");
          msg.textContent = "Done — PDF table downloaded (" + rows.length + " rows, " + doc.getPageCount() + " page(s))."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That file could not be converted. Make sure it is a real .csv or .xlsx file."; msg.className = "msg err";
        }
      });

      /* ----- HTML to PDF ----- */
      $("htmlSample").addEventListener("click", function () {
        $("htmlIn").value = "<h1>Blue Eyes — Winter Sale</h1>\n<p>Our coziest home finds of the season, now up to 30% off.</p>\n<h2>Bestsellers</h2>\n<ul><li>Scented candle set</li><li>Knitted throw blanket</li><li>Ceramic mug pair</li></ul>\n<p>Visit the blog for the full list and decorating ideas.</p>";
        $("htmlMsg").textContent = "Sample loaded — now tap Preview or Convert."; $("htmlMsg").className = "msg ok";
      });
      $("htmlPreviewBtn").addEventListener("click", function () {
        var box = $("htmlPreview");
        box.innerHTML = $("htmlIn").value;
        box.hidden = false;
      });
      $("htmlGo").addEventListener("click", async function () {
        var msg = $("htmlMsg");
        if (!$("htmlIn").value.trim()) { msg.textContent = "Paste some HTML first."; msg.className = "msg err"; return; }
        if (typeof html2canvas === "undefined" || !pdfLibReady(msg)) { msg.textContent = "The HTML renderer could not load — check your internet connection and try again."; msg.className = "msg err"; return; }
        msg.textContent = "Rendering…"; msg.className = "msg";
        try {
          var box = $("htmlPreview");
          box.innerHTML = $("htmlIn").value;
          box.hidden = false;
          var canvas = await html2canvas(box, { scale: 2, backgroundColor: "#ffffff" });
          var doc = await PDFLib.PDFDocument.create();
          var A4W = 595.28, A4H = 841.89;
          var pagePxH = Math.floor(canvas.width * A4H / A4W);
          var pages = Math.max(1, Math.ceil(canvas.height / pagePxH));
          for (var i = 0; i < pages; i++) {
            var slice = document.createElement("canvas");
            slice.width = canvas.width;
            slice.height = Math.min(pagePxH, canvas.height - i * pagePxH);
            slice.getContext("2d").drawImage(canvas, 0, -i * pagePxH);
            var emb = await doc.embedPng(await canvasPngBytes(slice));
            var pg = doc.addPage([A4W, A4H]);
            pg.drawImage(emb, { x: 0, y: A4H - slice.height / canvas.width * A4W, width: A4W, height: slice.height / canvas.width * A4W });
          }
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), "web-page.pdf");
          msg.textContent = "Done — web-page.pdf downloaded (" + pages + " page(s))."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That HTML could not be rendered. Very complex pages with external images may fail — try simpler markup."; msg.className = "msg err";
        }
      });

      /* ----- PDF to PDF/A (archival copy) ----- */
      var pdfaStore = { file: null };
      wireSinglePdf("pdfaDrop", "pdfaFile", "pdfaInfo", "pdfaGo", pdfaStore);
      $("pdfaGo").addEventListener("click", async function () {
        var msg = $("pdfaMsg");
        if (!pdfaStore.file || !pdfLibReady(msg)) return;
        msg.textContent = "Creating archival copy…"; msg.className = "msg";
        try {
          var src = await PDFLib.PDFDocument.load(await pdfaStore.file.arrayBuffer(), { ignoreEncryption: true });
          var out = await PDFLib.PDFDocument.create();
          var pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach(function (p) { out.addPage(p); });
          out.setTitle($("pdfaTitle").value.trim() || src.getTitle() || baseName(pdfaStore.file));
          out.setAuthor($("pdfaAuthor").value.trim() || src.getAuthor() || "");
          out.setSubject("Archival copy created with Blue Eyes Tools PDF Studio");
          out.setKeywords(["archive", "PDF/A-style", "long-term storage"]);
          out.setProducer("Blue Eyes Tools PDF Studio");
          out.setCreator("Blue Eyes Tools PDF Studio");
          var now = new Date();
          out.setCreationDate(now); out.setModificationDate(now);
          downloadBlob(new Blob([await out.save({ useObjectStreams: false })], { type: "application/pdf" }), baseName(pdfaStore.file) + "-archive.pdf");
          msg.textContent = "Done — archival copy downloaded with standardised metadata and a clean, uncompressed structure for long-term keeping."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- PDF to Markdown ----- */
      var mdStore = { file: null };
      wireDrop($("mdDrop"), $("mdFile"), async function (files) {
        mdStore.file = files[0];
        var info = $("mdInfo"), msg = $("mdMsg");
        $("mdCopy").disabled = true; $("mdDownload").disabled = true;
        $("mdOut").value = "";
        if (!pdfJsReady(info)) return;
        info.textContent = "Reading…"; info.className = "msg";
        try {
          var pdf = await jsPdfDoc(mdStore.file);
          var outLines = [];
          for (var i = 1; i <= pdf.numPages; i++) {
            var page = await pdf.getPage(i);
            var tc = await page.getTextContent();
            var lines = [], cur = null;
            tc.items.forEach(function (it) {
              var size = Math.abs(it.transform[3]) || 10;
              if (!cur || Math.abs(cur.y - it.transform[5]) > 2) { cur = { y: it.transform[5], size: size, text: it.str }; lines.push(cur); }
              else { cur.text += " " + it.str; cur.size = Math.max(cur.size, size); }
              if (it.hasEOL) cur = null;
            });
            var sizes = lines.map(function (l) { return l.size; }).sort(function (a, b) { return a - b; });
            var body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 10;
            lines.forEach(function (l) {
              var t = l.text.trim();
              if (!t) return;
              if (l.size >= body * 1.7) outLines.push("\n# " + t + "\n");
              else if (l.size >= body * 1.25) outLines.push("\n## " + t + "\n");
              else outLines.push(t);
            });
            if (i < pdf.numPages) outLines.push("\n---\n");
          }
          var md = outLines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
          if (!md) { info.textContent = "No readable text found — if this PDF is scanned images, run OCR first."; info.className = "msg err"; return; }
          $("mdOut").value = md;
          info.textContent = mdStore.file.name + " — Markdown ready (" + md.split(/\s+/).length.toLocaleString("en-US") + " words).";
          info.className = "msg ok";
          $("mdCopy").disabled = false; $("mdDownload").disabled = false;
        } catch (e) {
          info.textContent = "That PDF could not be read."; info.className = "msg err";
        }
      });
      $("mdCopy").addEventListener("click", function () { if ($("mdOut").value) copyText($("mdOut").value, $("mdMsg"), "Markdown copied to clipboard."); });
      $("mdDownload").addEventListener("click", function () {
        if ($("mdOut").value) downloadBlob(new Blob([$("mdOut").value], { type: "text/markdown;charset=utf-8" }), baseName(mdStore.file, "document") + ".md");
      });
      /* ----- Edit PDF ----- */
      var editStore = { file: null };
      wireSinglePdf("editDrop", "editFile", "editInfo", "editGo", editStore);
      $("editX").addEventListener("input", function () { $("editXVal").textContent = $("editX").value; });
      $("editY").addEventListener("input", function () { $("editYVal").textContent = $("editY").value; });
      $("editGo").addEventListener("click", async function () {
        var msg = $("editMsg");
        if (!editStore.file || !pdfLibReady(msg)) return;
        var text = $("editText").value.trim();
        var imgFile = $("editImg").files && $("editImg").files[0];
        var hl = $("editHl").checked;
        if (!text && !imgFile && !hl) { msg.textContent = "Add some text, a picture, or tick the highlight box first."; msg.className = "msg err"; return; }
        msg.textContent = "Applying edits…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.load(await editStore.file.arrayBuffer(), { ignoreEncryption: true });
          var pages = doc.getPages();
          var pIdx = Math.min(Math.max(parseInt($("editPage").value, 10) || 1, 1), pages.length) - 1;
          var page = pages[pIdx];
          var size = page.getSize();
          var x = parseFloat($("editX").value) / 100 * size.width;
          var yTop = parseFloat($("editY").value) / 100 * size.height;
          if (hl) {
            page.drawRectangle({ x: x, y: size.height - yTop - 26, width: size.width * 0.35, height: 26, color: PDFLib.rgb(1, 0.92, 0.35), opacity: 0.45 });
          }
          if (text) {
            var font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
            var fsize = Math.min(Math.max(parseInt($("editSize").value, 10) || 16, 6), 72);
            var colors = { dark: PDFLib.rgb(0.1, 0.1, 0.1), blue: PDFLib.rgb(0.05, 0.3, 0.8), red: PDFLib.rgb(0.8, 0.1, 0.15), green: PDFLib.rgb(0.05, 0.5, 0.2) };
            page.drawText(text, { x: x, y: size.height - yTop - fsize, size: fsize, font: font, color: colors[$("editColor").value] || colors.dark });
          }
          if (imgFile) {
            var bytes = await imgFile.arrayBuffer(), emb;
            if (imgFile.type === "image/jpeg" || imgFile.type === "image/jpg") emb = await doc.embedJpg(bytes);
            else if (imgFile.type === "image/png") emb = await doc.embedPng(bytes);
            else emb = await doc.embedPng(await fileToPngBytes(imgFile));
            var w = size.width * 0.25, h = emb.height * (w / emb.width);
            page.drawImage(emb, { x: x, y: size.height - yTop - h, width: w, height: h });
          }
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(editStore.file) + "-edited.pdf");
          msg.textContent = "Done — edits applied to page " + (pIdx + 1) + " and the PDF downloaded."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- Sign PDF ----- */
      var signStore = { file: null };
      wireSinglePdf("signDrop", "signFile", "signInfo", "signGo", signStore);
      var signMode = "draw";
      function setSignMode(m) {
        signMode = m;
        ["draw", "upload", "type"].forEach(function (k) {
          var btn = document.querySelector("[data-sign-mode=\"" + k + "\"]");
          if (btn) btn.setAttribute("aria-selected", k === m ? "true" : "false");
        });
        $("signDrawPanel").hidden = m !== "draw";
        $("signUploadPanel").hidden = m !== "upload";
        $("signTypePanel").hidden = m !== "type";
        $("signMsg").textContent = "";
      }
      $$("[data-sign-mode]").forEach(function (b) {
        b.addEventListener("click", function () { setSignMode(b.getAttribute("data-sign-mode")); });
      });
      var signPad = $("signPad"), signCtx = signPad.getContext("2d"), signDrawing = false, signHasInk = false, signLast = null;
      signCtx.lineWidth = 2.6; signCtx.lineCap = "round"; signCtx.lineJoin = "round"; signCtx.strokeStyle = "#12305e";
      function signPoint(e) {
        var r = signPad.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        var cx, cy;
        if (e.touches && e.touches.length) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
        else { cx = e.clientX; cy = e.clientY; }
        if (typeof cx !== "number" || typeof cy !== "number") return null;
        return { x: (cx - r.left) * signPad.width / r.width, y: (cy - r.top) * signPad.height / r.height };
      }
      function signDot(p) {
        signCtx.beginPath(); signCtx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); signCtx.fillStyle = "#12305e"; signCtx.fill();
      }
      function signStart(e) {
        var p = signPoint(e); if (!p) return;
        signDrawing = true; signLast = p; signHasInk = true; signDot(p);
        if (signPad.setPointerCapture && typeof e.pointerId !== "undefined") { try { signPad.setPointerCapture(e.pointerId); } catch (err) {} }
        e.preventDefault();
      }
      function signMove(e) {
        if (!signDrawing) return;
        var p = signPoint(e); if (!p) return;
        signCtx.beginPath(); signCtx.moveTo(signLast.x, signLast.y); signCtx.lineTo(p.x, p.y); signCtx.stroke();
        signLast = p; signHasInk = true;
        e.preventDefault();
      }
      function signEnd() { signDrawing = false; }
      if (window.PointerEvent) {
        signPad.addEventListener("pointerdown", signStart);
        signPad.addEventListener("pointermove", signMove);
        ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { signPad.addEventListener(ev, signEnd); });
      } else {
        signPad.addEventListener("mousedown", signStart);
        signPad.addEventListener("mousemove", signMove);
        signPad.addEventListener("touchstart", signStart, { passive: false });
        signPad.addEventListener("touchmove", signMove, { passive: false });
        ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach(function (ev) { signPad.addEventListener(ev, signEnd); });
      }
      $("signClear").addEventListener("click", function () { signCtx.clearRect(0, 0, signPad.width, signPad.height); signHasInk = false; });
      $("signWidth").addEventListener("input", function () { $("signWidthVal").textContent = $("signWidth").value; });
      function signCanvasHasInk() {
        if (signHasInk) return true;
        try {
          var data = signCtx.getImageData(0, 0, signPad.width, signPad.height).data;
          for (var i = 3; i < data.length; i += 4) { if (data[i] > 8) { signHasInk = true; return true; } }
        } catch (e) {}
        return false;
      }
      function canvasToTrimmedPngBytes(srcCanvas) {
        return new Promise(function (res) {
          try {
            var w = srcCanvas.width, h = srcCanvas.height;
            var ctx = srcCanvas.getContext("2d");
            var data = ctx.getImageData(0, 0, w, h).data;
            var minX = w, minY = h, maxX = -1, maxY = -1;
            for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
              if (data[(y * w + x) * 4 + 3] > 8) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
            }
            if (maxX < 0) { res(null); return; }
            var pad = 8;
            minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
            maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
            var c = document.createElement("canvas");
            c.width = maxX - minX + 1; c.height = maxY - minY + 1;
            c.getContext("2d").drawImage(srcCanvas, minX, minY, c.width, c.height, 0, 0, c.width, c.height);
            if (!c.toBlob) { res(null); return; }
            c.toBlob(function (b) {
              if (!b) { res(null); return; }
              b.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }, function () { res(null); });
            }, "image/png");
          } catch (e) { res(null); }
        });
      }
      function typedSignatureBytes(name) {
        var c = document.createElement("canvas");
        c.width = 720; c.height = 200;
        var x = c.getContext("2d");
        x.font = "italic 92px 'Segoe Script','Brush Script MT',cursive";
        x.fillStyle = "#12305e";
        x.textBaseline = "middle";
        x.fillText(name, 20, 105);
        return canvasToTrimmedPngBytes(c);
      }
      /* Uploaded signature picture */
      var signImgFileObj = null, signImgBytes = null;
      function clearSignImage() {
        signImgFileObj = null; signImgBytes = null;
        $("signImgFile").value = "";
        $("signImgInfo").textContent = ""; $("signImgInfo").className = "msg";
        $("signImgPreviewWrap").hidden = true;
        $("signImgPreview").removeAttribute("src");
      }
      $("signImgClear").addEventListener("click", clearSignImage);
      function processSignImage() {
        var info = $("signImgInfo");
        if (!signImgFileObj) return;
        var url = URL.createObjectURL(signImgFileObj);
        var img = new Image();
        img.onload = function () {
          try {
            var maxW = 1200, maxH = 700;
            var scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
            var c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(img.naturalWidth * scale));
            c.height = Math.max(1, Math.round(img.naturalHeight * scale));
            var ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            if ($("signImgBg").value === "remove") {
              var id = ctx.getImageData(0, 0, c.width, c.height), d = id.data;
              for (var i = 0; i < d.length; i += 4) {
                var mn = Math.min(d[i], d[i + 1], d[i + 2]);
                if (mn > 242) { d[i + 3] = 0; }
                else if (mn > 205) { d[i + 3] = Math.round(d[i + 3] * (242 - mn) / 37); }
              }
              ctx.putImageData(id, 0, 0);
            }
            canvasToTrimmedPngBytes(c).then(function (bytes) {
              if (!bytes) {
                signImgBytes = null;
                info.textContent = "That picture looks blank — try a clearer photo of your signature on plain white paper."; info.className = "msg err";
                $("signImgPreviewWrap").hidden = true;
                return;
              }
              signImgBytes = bytes;
              /* Preview shows exactly the trimmed, background-removed version that will be stamped. */
              var blobUrl = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
              $("signImgPreview").src = blobUrl;
              $("signImgPreviewWrap").hidden = false;
              info.textContent = signImgFileObj.name + " — ready. It will be stamped when you tap Sign & download."; info.className = "msg ok";
            });
          } catch (e) {
            signImgBytes = null;
            info.textContent = "That picture could not be read — try a PNG or JPG photo of your signature."; info.className = "msg err";
          }
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          signImgBytes = null;
          info.textContent = "That picture could not be read — try a PNG or JPG photo of your signature."; info.className = "msg err";
        };
        img.src = url;
      }
      wireDrop($("signImgDrop"), $("signImgFile"), function (files) {
        var f = files && files[0];
        var info = $("signImgInfo");
        if (!f) return;
        var isImg = (f.type && f.type.indexOf("image/") === 0) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || "");
        if (!isImg) { info.textContent = "That is not a picture — choose a PNG or JPG image of your signature."; info.className = "msg err"; return; }
        signImgFileObj = f; signImgBytes = null;
        processSignImage();
      });
      $("signImgBg").addEventListener("change", function () { if (signImgFileObj) processSignImage(); });
      $("signGo").addEventListener("click", async function () {
        var msg = $("signMsg");
        if (!signStore.file) { msg.textContent = "Choose a PDF first — tap the box at the top and pick the PDF you want to sign."; msg.className = "msg err"; return; }
        if (!pdfLibReady(msg)) return;
        var sigBytes = null;
        if (signMode === "upload") {
          if (!signImgBytes) { msg.textContent = "Upload a picture of your signature first — tap “Upload picture” and choose a PNG or JPG."; msg.className = "msg err"; return; }
          sigBytes = signImgBytes;
        } else if (signMode === "type") {
          var name = $("signName").value.trim();
          if (!name) { msg.textContent = "Type your name first — it will be drawn in a script style as your signature."; msg.className = "msg err"; return; }
          sigBytes = await typedSignatureBytes(name);
          if (!sigBytes) { msg.textContent = "Your typed name could not be drawn — try a shorter name."; msg.className = "msg err"; return; }
        } else {
          if (!signCanvasHasInk()) { msg.textContent = "Draw your signature in the box first — use your mouse or finger. Or switch to “Upload picture” or “Type name” above."; msg.className = "msg err"; return; }
          sigBytes = await canvasToTrimmedPngBytes(signPad);
          if (!sigBytes) { msg.textContent = "Draw your signature in the box first — use your mouse or finger."; msg.className = "msg err"; return; }
        }
        msg.textContent = "Signing…"; msg.className = "msg";
        $("signGo").disabled = true;
        try {
          var doc = await PDFLib.PDFDocument.load(await signStore.file.arrayBuffer(), { ignoreEncryption: true });
          var pages = doc.getPages();
          var pIdx = Math.min(Math.max(parseInt($("signPage").value, 10) || 1, 1), pages.length) - 1;
          var page = pages[pIdx];
          var size = page.getSize();
          var emb = await doc.embedPng(sigBytes);
          var wPt = parseInt($("signWidth").value, 10);
          if (!(wPt > 0)) wPt = 170;
          if (wPt > size.width - 24) wPt = Math.max(60, size.width - 24);
          var hPt = emb.height * (wPt / emb.width);
          if (hPt > size.height - 24) { hPt = Math.max(30, size.height - 24); wPt = emb.width * (hPt / emb.height); }
          var pos = $("signPos").value, m = 36;
          var x = pos === "br" || pos === "tr" ? size.width - m - wPt : pos === "bc" ? (size.width - wPt) / 2 : m;
          var y = pos === "tr" || pos === "tl" ? size.height - m - hPt : m;
          page.drawImage(emb, { x: x, y: y, width: wPt, height: hPt });
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(signStore.file) + "-signed.pdf");
          msg.textContent = "Done — signature stamped on page " + (pIdx + 1) + " and the signed PDF downloaded. Check your downloads if it did not open."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF — it could not be signed. Try another copy of the file."; msg.className = "msg err";
        } finally {
          $("signGo").disabled = !signStore.file;
        }
      });

      /* ----- Crop PDF ----- */
      var cropStore = { file: null };
      wireSinglePdf("cropDrop", "cropFile", "cropInfo", "cropGo", cropStore);
      $("cropGo").addEventListener("click", async function () {
        var msg = $("cropMsg");
        if (!cropStore.file || !pdfLibReady(msg)) return;
        var t = Math.max(0, parseFloat($("cropTop").value) || 0), b = Math.max(0, parseFloat($("cropBottom").value) || 0),
            l = Math.max(0, parseFloat($("cropLeft").value) || 0), r = Math.max(0, parseFloat($("cropRight").value) || 0);
        if (!t && !b && !l && !r) { msg.textContent = "Enter at least one margin to trim."; msg.className = "msg err"; return; }
        msg.textContent = "Cropping…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.load(await cropStore.file.arrayBuffer(), { ignoreEncryption: true });
          var bad = false;
          doc.getPages().forEach(function (page) {
            var s = page.getSize();
            if (l + r >= s.width - 40 || t + b >= s.height - 40) { bad = true; return; }
            page.setCropBox(l, b, s.width - l - r, s.height - t - b);
            page.setMediaBox(0, 0, s.width, s.height);
          });
          if (bad) { msg.textContent = "Those trims are too big — they would leave almost no page. Reduce them and try again."; msg.className = "msg err"; return; }
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(cropStore.file) + "-cropped.pdf");
          msg.textContent = "Done — margins trimmed on every page."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong with that PDF."; msg.className = "msg err";
        }
      });

      /* ----- Redact PDF ----- */
      var redactStore = { file: null }, redactRects = [], redactDraw = null, redactLoadedPage = 1, redactBaseCanvas = null;
      wireDrop($("redactDrop"), $("redactFile"), function (files) {
        redactStore.file = files[0];
        $("redactInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Choose a page and load it.";
        $("redactInfo").className = "msg ok";
        $("redactLoad").disabled = false;
        $("redactCanvas").hidden = true;
        redactRects = []; redactBaseCanvas = null; redactDraw = null;
        $("redactBoxes").textContent = "";
        $("redactGo").disabled = true; $("redactClear").disabled = true;
      });
      function drawRedactCanvas() {
        var canvas = $("redactCanvas"), base = redactBaseCanvas;
        if (!base) return;
        canvas.width = base.width; canvas.height = base.height;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(base, 0, 0);
        ctx.fillStyle = "rgba(0,0,0,0.92)";
        redactRects.forEach(function (rc) { ctx.fillRect(rc.x * canvas.width, rc.y * canvas.height, rc.w * canvas.width, rc.h * canvas.height); });
        if (redactDraw) {
          ctx.fillStyle = "rgba(0,0,0,0.55)";
          ctx.fillRect(redactDraw.x * canvas.width, redactDraw.y * canvas.height, redactDraw.w * canvas.width, redactDraw.h * canvas.height);
        }
        canvas.hidden = false;
        $("redactBoxes").textContent = redactRects.length ? redactRects.length + " redaction box(es) on page " + redactLoadedPage + "." : "Drag on the page to draw black boxes over anything private.";
        $("redactBoxes").className = "msg";
        $("redactGo").disabled = redactRects.length < 1;
        $("redactClear").disabled = redactRects.length < 1 && !redactDraw;
      }
      $("redactLoad").addEventListener("click", async function () {
        if (!redactStore.file || !pdfJsReady($("redactMsg"))) return;
        redactRects = []; redactDraw = null; redactBaseCanvas = null;
        $("redactBoxes").textContent = "Loading page…"; $("redactBoxes").className = "msg";
        try {
          var pdf = await jsPdfDoc(redactStore.file);
          var n = Math.min(Math.max(parseInt($("redactPage").value, 10) || 1, 1), pdf.numPages);
          redactLoadedPage = n;
          redactBaseCanvas = await renderPdfPage(pdf, n, 2);
          drawRedactCanvas();
        } catch (e) {
          $("redactBoxes").textContent = "That page could not be loaded."; $("redactBoxes").className = "msg err";
        }
      });
      (function () {
        var canvas = $("redactCanvas"), startPt = null;
        function pt(e) {
          var r = canvas.getBoundingClientRect();
          var cx = e.touches ? e.touches[0].clientX : e.clientX;
          var cy = e.touches ? e.touches[0].clientY : e.clientY;
          return { x: Math.min(Math.max((cx - r.left) / r.width, 0), 1), y: Math.min(Math.max((cy - r.top) / r.height, 0), 1) };
        }
        function norm(a, b) { return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) }; }
        canvas.addEventListener("mousedown", function (e) { startPt = pt(e); redactDraw = norm(startPt, startPt); });
        canvas.addEventListener("touchstart", function (e) { startPt = pt(e); redactDraw = norm(startPt, startPt); e.preventDefault(); }, { passive: false });
        canvas.addEventListener("mousemove", function (e) { if (startPt) { redactDraw = norm(startPt, pt(e)); drawRedactCanvas(); } });
        canvas.addEventListener("touchmove", function (e) { if (startPt) { redactDraw = norm(startPt, pt(e)); drawRedactCanvas(); e.preventDefault(); } }, { passive: false });
        function finish() {
          if (startPt && redactDraw && redactDraw.w > 0.008 && redactDraw.h > 0.008) redactRects.push(redactDraw);
          startPt = null; redactDraw = null;
          if (redactStore.file) drawRedactCanvas();
        }
        canvas.addEventListener("mouseup", finish);
        canvas.addEventListener("touchend", finish);
        canvas.addEventListener("mouseleave", function () { if (startPt) finish(); });
      })();
      $("redactClear").addEventListener("click", function () { redactRects = []; drawRedactCanvas(); });
      $("redactGo").addEventListener("click", async function () {
        var msg = $("redactMsg");
        if (!redactStore.file || !redactRects.length || !pdfLibReady(msg)) return;
        msg.textContent = "Redacting — rebuilding the page as a flattened picture…"; msg.className = "msg";
        try {
          var src = await PDFLib.PDFDocument.load(await redactStore.file.arrayBuffer(), { ignoreEncryption: true });
          var total = src.getPageCount();
          var out = await PDFLib.PDFDocument.create();
          for (var i = 1; i <= total; i++) {
            if (i !== redactLoadedPage) {
              var cp = await out.copyPages(src, [i - 1]);
              out.addPage(cp[0]);
            } else {
              var canvas = $("redactCanvas");
              var png = await canvasPngBytes(canvas);
              var emb = await out.embedPng(png);
              var srcPage = src.getPages()[i - 1];
              var s = srcPage.getSize();
              var pg = out.addPage([s.width, s.height]);
              pg.drawImage(emb, { x: 0, y: 0, width: s.width, height: s.height });
            }
          }
          downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), baseName(redactStore.file) + "-redacted.pdf");
          msg.textContent = "Done — page " + redactLoadedPage + " was flattened with " + redactRects.length + " redaction(s) burned in. The hidden text is gone from the file, not just covered."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong redacting that PDF."; msg.className = "msg err";
        }
      });

      /* ----- PDF Forms ----- */
      var formsStore = { file: null, doc: null, fields: [] };
      wireDrop($("formsDrop"), $("formsFile"), async function (files) {
        var info = $("formsInfo"), list = $("formsList");
        formsStore.file = files[0]; formsStore.doc = null; formsStore.fields = [];
        list.innerHTML = "";
        $("formsSave").disabled = true; $("formsAdd").disabled = true; $("formsFlattenWrap").hidden = true;
        if (!pdfLibReady(info)) return;
        try {
          var doc = await PDFLib.PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
          formsStore.doc = doc;
          var form = doc.getForm();
          var fields = form.getFields();
          formsStore.fields = fields;
          if (!fields.length) {
            info.textContent = files[0].name + " — no fillable fields inside. You can add your own below.";
            info.className = "msg ok";
          } else {
            info.textContent = files[0].name + " — " + fields.length + " fillable field(s) found.";
            info.className = "msg ok";
            fields.forEach(function (f, idx) {
              var wrap = document.createElement("div");
              wrap.className = "field";
              var kind = f.constructor.name;
              var label = document.createElement("label");
              label.textContent = f.getName() + " (" + kind.replace("Field", "").toLowerCase() + ")";
              wrap.appendChild(label);
              var input = null;
              try {
                if (kind === "PDFTextField") {
                  input = document.createElement("input");
                  input.type = "text"; input.value = f.getText() || "";
                  input.setAttribute("data-form-idx", idx);
                } else if (kind === "PDFCheckBox") {
                  input = document.createElement("input");
                  input.type = "checkbox"; input.checked = f.isChecked();
                  input.setAttribute("data-form-idx", idx);
                  wrap.className = "check";
                } else if (kind === "PDFDropdown" || kind === "PDFOptionList") {
                  input = document.createElement("select");
                  f.getOptions().forEach(function (o) { var op = document.createElement("option"); op.value = o; op.textContent = o; input.appendChild(op); });
                  var sel = f.getSelected(); if (sel && sel.length) input.value = sel[0];
                  input.setAttribute("data-form-idx", idx);
                }
              } catch (e) { input = null; }
              if (input) wrap.appendChild(input);
              else { var note = document.createElement("small"); note.textContent = "This field type can be seen but not filled here."; wrap.appendChild(note); }
              list.appendChild(wrap);
            });
            $("formsFlattenWrap").hidden = false;
          }
          $("formsSave").disabled = false; $("formsAdd").disabled = false;
        } catch (e) {
          info.textContent = "That file could not be read as a PDF."; info.className = "msg err";
        }
      });
      $("formsNewX").addEventListener("input", function () { $("formsNewXVal").textContent = $("formsNewX").value; });
      $("formsNewY").addEventListener("input", function () { $("formsNewYVal").textContent = $("formsNewY").value; });
      $("formsSave").addEventListener("click", async function () {
        var msg = $("formsMsg");
        if (!formsStore.doc) return;
        msg.textContent = "Saving…"; msg.className = "msg";
        try {
          var form = formsStore.doc.getForm();
          $$("#formsList [data-form-idx]").forEach(function (input) {
            var f = formsStore.fields[parseInt(input.getAttribute("data-form-idx"), 10)];
            if (!f) return;
            try {
              if (input.type === "checkbox") { if (input.checked) f.check(); else f.uncheck(); }
              else if (input.tagName === "SELECT") f.select(input.value);
              else f.setText(input.value);
            } catch (e) {}
          });
          try { form.updateFieldAppearances(); } catch (e) {}
          if ($("formsFlatten").checked) { try { form.flatten(); } catch (e) {} }
          downloadBlob(new Blob([await formsStore.doc.save()], { type: "application/pdf" }), baseName(formsStore.file) + "-filled.pdf");
          msg.textContent = "Done — filled form downloaded."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Something went wrong saving that form."; msg.className = "msg err";
        }
      });
      $("formsAdd").addEventListener("click", async function () {
        var msg = $("formsMsg");
        if (!formsStore.doc) return;
        var name = $("formsNewName").value.trim();
        if (!name) { msg.textContent = "Give the new field a name first, e.g. “Full name”."; msg.className = "msg err"; return; }
        msg.textContent = "Adding field…"; msg.className = "msg";
        try {
          var form = formsStore.doc.getForm();
          var existing = form.getFields().map(function (f) { return f.getName(); });
          var unique = name, n = 2;
          while (existing.indexOf(unique) !== -1) { unique = name + " " + n; n++; }
          var field = form.createTextField(unique);
          var pages = formsStore.doc.getPages();
          var pIdx = Math.min(Math.max(parseInt($("formsNewPage").value, 10) || 1, 1), pages.length) - 1;
          var page = pages[pIdx];
          var s = page.getSize();
          var w = s.width * 0.45, h = 22;
          var x = parseFloat($("formsNewX").value) / 100 * s.width;
          var yTop = parseFloat($("formsNewY").value) / 100 * s.height;
          field.addToPage(page, { x: x, y: s.height - yTop - h, width: w, height: h, borderWidth: 1, borderColor: PDFLib.rgb(0.4, 0.4, 0.4), backgroundColor: PDFLib.rgb(0.96, 0.97, 1) });
          downloadBlob(new Blob([await formsStore.doc.save()], { type: "application/pdf" }), baseName(formsStore.file) + "-form.pdf");
          msg.textContent = "Done — your PDF now has a fillable “" + unique + "” field on page " + (pIdx + 1) + ". Anyone can type into it, including with the Forms tool here."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That field could not be added."; msg.className = "msg err";
        }
      });

      /* ----- Unlock & Protect (AES-256 seal via Web Crypto) ----- */
      var SEAL_MAGIC = "BESEAL1";
      function bufToB64(buf) { var s = "", bytes = new Uint8Array(buf); for (var i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); return btoa(s); }
      function b64ToBuf(b64) { var s = atob(b64); var bytes = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); return bytes.buffer; }
      async function sealKey(password, salt) {
        var km = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
        return await crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 150000, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      }
      async function sealPdfBytes(pdfBuf, password) {
        var salt = crypto.getRandomValues(new Uint8Array(16));
        var iv = crypto.getRandomValues(new Uint8Array(12));
        var key = await sealKey(password, salt);
        var cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, pdfBuf);
        var payload = JSON.stringify({ magic: SEAL_MAGIC, salt: bufToB64(salt), iv: bufToB64(iv), data: bufToB64(cipher) });
        return new Blob([payload], { type: "application/octet-stream" });
      }
      async function unsealPdfBytes(file, password) {
        var payload = JSON.parse(await file.text());
        if (payload.magic !== SEAL_MAGIC) throw new Error("notsealed");
        var key = await sealKey(password, new Uint8Array(b64ToBuf(payload.salt)));
        var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(b64ToBuf(payload.iv)) }, key, b64ToBuf(payload.data));
        return new Blob([plain], { type: "application/pdf" });
      }
      var protectStore = { file: null };
      wireDrop($("protectDrop"), $("protectFile"), function (files) {
        protectStore.file = files[0];
        $("protectInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to seal.";
        $("protectInfo").className = "msg ok";
        $("protectGo").disabled = false;
      });
      $("protectGo").addEventListener("click", async function () {
        var msg = $("protectMsg");
        if (!protectStore.file) return;
        var pw = $("protectPw").value, pw2 = $("protectPw2").value;
        if (pw.length < 6) { msg.textContent = "Use a password of at least 6 characters."; msg.className = "msg err"; return; }
        if (pw !== pw2) { msg.textContent = "The two passwords do not match."; msg.className = "msg err"; return; }
        if (!window.crypto || !crypto.subtle) { msg.textContent = "This browser does not offer the encryption engine here — try a modern browser over HTTPS."; msg.className = "msg err"; return; }
        msg.textContent = "Encrypting on your device…"; msg.className = "msg";
        try {
          var blob = await sealPdfBytes(await protectStore.file.arrayBuffer(), pw);
          downloadBlob(blob, baseName(protectStore.file) + ".pdf.lock");
          msg.textContent = "Sealed — " + baseName(protectStore.file) + ".pdf.lock downloaded. Share it freely; only someone with the password (and the free Unlock tool above) can open it. Keep the password safe: it cannot be recovered."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "Encryption failed in this browser."; msg.className = "msg err";
        }
      });

      var unlockStore = { file: null };
      wireDrop($("unlockDrop"), $("unlockFile"), function (files) {
        unlockStore.file = files[0];
        $("unlockInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + (/\.lock$/i.test(files[0].name) ? ". A sealed file — enter its password." : ". Ready to unlock.");
        $("unlockInfo").className = "msg ok";
        $("unlockGo").disabled = false;
      });
      $("unlockGo").addEventListener("click", async function () {
        var msg = $("unlockMsg");
        if (!unlockStore.file) return;
        var pw = $("unlockPw").value;
        if (!pw) { msg.textContent = "Enter the file's password first."; msg.className = "msg err"; return; }
        msg.textContent = "Unlocking…"; msg.className = "msg";
        try {
          if (/\.lock$/i.test(unlockStore.file.name)) {
            var plain = await unsealPdfBytes(unlockStore.file, pw);
            downloadBlob(plain, unlockStore.file.name.replace(/\.lock$/i, ""));
            msg.textContent = "Opened — the unsealed PDF downloaded."; msg.className = "msg ok";
            return;
          }
        } catch (e) {
          msg.textContent = "That password did not open this sealed file."; msg.className = "msg err";
          return;
        }
        if (!pdfJsReady(msg) || !pdfLibReady(msg)) return;
        try {
          var data = new Uint8Array(await unlockStore.file.arrayBuffer());
          var pdf = await pdfjsLib.getDocument({ data: data, password: pw }).promise;
          var out = await PDFLib.PDFDocument.create();
          for (var i = 1; i <= pdf.numPages; i++) {
            var canvas = await renderPdfPage(pdf, i, 2);
            var emb = await out.embedPng(await canvasPngBytes(canvas));
            var pg = out.addPage([emb.width / 2, emb.height / 2]);
            pg.drawImage(emb, { x: 0, y: 0, width: emb.width / 2, height: emb.height / 2 });
            msg.textContent = "Unlocking — page " + i + " of " + pdf.numPages + "…";
          }
          downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), baseName(unlockStore.file) + "-unlocked.pdf");
          msg.textContent = "Unlocked — the new PDF opens with no password (" + pdf.numPages + " pages)."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That password did not open this PDF — check it and try again."; msg.className = "msg err";
        }
      });

      /* ----- OCR PDF ----- */
      var ocrStore = { file: null }, ocrResults = [];
      wireDrop($("ocrDrop"), $("ocrFile"), function (files) {
        ocrStore.file = files[0];
        $("ocrInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready for OCR.";
        $("ocrInfo").className = "msg ok";
        $("ocrGo").disabled = false;
        $("ocrOut").value = "";
        $("ocrCopy").disabled = true; $("ocrTxt").disabled = true; $("ocrPdf").disabled = true;
        ocrResults = [];
      });
      $("ocrGo").addEventListener("click", async function () {
        var msg = $("ocrMsg");
        if (!ocrStore.file || !pdfJsReady(msg)) return;
        if (typeof Tesseract === "undefined") { msg.textContent = "The OCR reader could not load — check your internet connection and try again."; msg.className = "msg err"; return; }
        msg.textContent = "Starting OCR — the first run downloads the language reader…"; msg.className = "msg";
        $("ocrGo").disabled = true;
        try {
          var pdf = await jsPdfDoc(ocrStore.file);
          var lang = $("ocrLang").value;
          var worker = await Tesseract.createWorker(lang);
          ocrResults = [];
          var allText = [];
          for (var i = 1; i <= pdf.numPages; i++) {
            msg.textContent = "Reading page " + i + " of " + pdf.numPages + " on your device…";
            var canvas = await renderPdfPage(pdf, i, 2);
            var res = await worker.recognize(canvas);
            var lines = (res.data && res.data.lines) ? res.data.lines.map(function (ln) {
              return { text: ln.text.replace(/\s+$/g, ""), x: ln.bbox.x0 / 2, y: ln.bbox.y0 / 2, h: Math.max(6, (ln.bbox.y1 - ln.bbox.y0) / 2) };
            }) : [];
            ocrResults.push({ canvas: canvas, text: res.data.text, lines: lines });
            allText.push(res.data.text.trim());
          }
          await worker.terminate();
          $("ocrOut").value = allText.join("\n\n");
          var words = $("ocrOut").value.split(/\s+/).filter(Boolean).length;
          if (!words) { msg.textContent = "OCR finished but found no readable words — the pages may be blank or too faint."; msg.className = "msg err"; }
          else {
            msg.textContent = "Done — OCR read about " + words.toLocaleString("en-US") + " words from " + pdf.numPages + " page(s), all on your device."; msg.className = "msg ok";
            $("ocrCopy").disabled = false; $("ocrTxt").disabled = false; $("ocrPdf").disabled = false;
          }
        } catch (e) {
          msg.textContent = "OCR could not run here — the language reader may have failed to download. Check your connection and try again."; msg.className = "msg err";
        }
        $("ocrGo").disabled = false;
      });
      $("ocrCopy").addEventListener("click", function () { if ($("ocrOut").value) copyText($("ocrOut").value, $("ocrMsg"), "OCR text copied to clipboard."); });
      $("ocrTxt").addEventListener("click", function () {
        if ($("ocrOut").value) downloadBlob(new Blob([$("ocrOut").value], { type: "text/plain;charset=utf-8" }), baseName(ocrStore.file, "scanned") + "-ocr.txt");
      });
      $("ocrPdf").addEventListener("click", async function () {
        var msg = $("ocrMsg");
        if (!ocrResults.length || !pdfLibReady(msg)) return;
        msg.textContent = "Building the searchable PDF…"; msg.className = "msg";
        try {
          var doc = await PDFLib.PDFDocument.create();
          var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
          for (var i = 0; i < ocrResults.length; i++) {
            var r = ocrResults[i];
            var emb = await doc.embedPng(await canvasPngBytes(r.canvas));
            var pw = emb.width / 2, ph = emb.height / 2;
            var page = doc.addPage([pw, ph]);
            page.drawImage(emb, { x: 0, y: 0, width: pw, height: ph });
            r.lines.forEach(function (ln) {
              if (!ln.text.trim()) return;
              try { page.drawText(ln.text, { x: ln.x, y: ph - ln.y - ln.h, size: ln.h * 0.82, font: font, opacity: 0 }); } catch (e) {}
            });
            if (!r.lines.length && r.text.trim()) {
              var yy = ph - 30;
              r.text.split("\n").slice(0, 60).forEach(function (tl) {
                if (tl.trim()) { try { page.drawText(tl.slice(0, 110), { x: 24, y: yy, size: 9, font: font, opacity: 0 }); } catch (e) {} yy -= 12; }
              });
            }
          }
          downloadBlob(new Blob([await doc.save()], { type: "application/pdf" }), baseName(ocrStore.file) + "-searchable.pdf");
          msg.textContent = "Done — searchable PDF downloaded. Open it and try Ctrl+F: the recognised text is layered over the page pictures."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "The searchable PDF could not be built."; msg.className = "msg err";
        }
      });

      /* ----- Compare PDF ----- */
      var cmpStore = { a: null, b: null }, cmpPagesA = [], cmpPagesB = [];
      function cmpWire(dropId, inputId, infoId, key) {
        wireDrop($(dropId), $(inputId), function (files) {
          cmpStore[key] = files[0];
          $(infoId).textContent = files[0].name + " — " + fmtBytes(files[0].size) + ".";
          $(infoId).className = "msg ok";
          $("cmpGo").disabled = !(cmpStore.a && cmpStore.b);
        });
      }
      cmpWire("cmpDropA", "cmpFileA", "cmpInfoA", "a");
      cmpWire("cmpDropB", "cmpFileB", "cmpInfoB", "b");
      function normText(t) { return String(t || "").replace(/\s+/g, " ").trim().toLowerCase(); }
      function fillDiffBox(box, mine, theirs) {
        box.innerHTML = "";
        var theirSet = {};
        theirs.split("\n").forEach(function (l) { theirSet[normText(l)] = 1; });
        mine.split("\n").forEach(function (l) {
          if (!l.trim() && mine.split("\n").length > 1) return;
          var d = document.createElement("span");
          d.className = "dl" + (normText(l) && !theirSet[normText(l)] ? (box.id === "cmpBoxA" ? " del" : " add") : "");
          d.textContent = l || " ";
          box.appendChild(d);
        });
        if (!box.children.length) box.textContent = "(no text on this page)";
      }
      function showCmpPage(n) {
        fillDiffBox($("cmpBoxA"), cmpPagesA[n - 1] || "", cmpPagesB[n - 1] || "");
        fillDiffBox($("cmpBoxB"), cmpPagesB[n - 1] || "", cmpPagesA[n - 1] || "");
      }
      $("cmpGo").addEventListener("click", async function () {
        var msg = $("cmpMsg");
        if (!cmpStore.a || !cmpStore.b || !pdfJsReady(msg)) return;
        msg.textContent = "Comparing…"; msg.className = "msg";
        try {
          cmpPagesA = await extractTextByPage(cmpStore.a);
          cmpPagesB = await extractTextByPage(cmpStore.b);
          var maxP = Math.max(cmpPagesA.length, cmpPagesB.length);
          var diffPages = [];
          var freqA = wordFreq(cmpPagesA.join(" ")), freqB = wordFreq(cmpPagesB.join(" "));
          var inter = 0, uni = 0;
          var allKeys = {};
          Object.keys(freqA).forEach(function (k) { allKeys[k] = 1; });
          Object.keys(freqB).forEach(function (k) { allKeys[k] = 1; });
          Object.keys(allKeys).forEach(function (k) { inter += Math.min(freqA[k] || 0, freqB[k] || 0); uni += Math.max(freqA[k] || 0, freqB[k] || 0); });
          for (var i = 0; i < maxP; i++) if (normText(cmpPagesA[i]) !== normText(cmpPagesB[i])) diffPages.push(i + 1);
          $("cmpScore").textContent = (uni ? Math.round(inter / uni * 100) : 100) + "%";
          $("cmpPagesA").textContent = cmpPagesA.length;
          $("cmpPagesB").textContent = cmpPagesB.length;
          $("cmpDiffCount").textContent = diffPages.length;
          var sel = $("cmpPageSel"); sel.innerHTML = "";
          for (var p = 1; p <= maxP; p++) {
            var op = document.createElement("option");
            op.value = p;
            op.textContent = "Page " + p + (diffPages.indexOf(p) !== -1 ? " — differs" : " — same");
            sel.appendChild(op);
          }
          if (diffPages.length) sel.value = diffPages[0];
          $("cmpResult").hidden = false;
          showCmpPage(parseInt(sel.value, 10));
          msg.textContent = diffPages.length ? "Done — differences found on page(s): " + diffPages.join(", ") + "." : "Done — the text of the two PDFs is identical.";
          msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "One of those PDFs could not be read."; msg.className = "msg err";
        }
      });
      $("cmpPageSel").addEventListener("change", function () { showCmpPage(parseInt($("cmpPageSel").value, 10)); });

      /* ----- Translate PDF (on-device extraction; visitor pastes into Google Translate themselves) ----- */
      var trStore = { file: null };
      wireDrop($("trDrop"), $("trFile"), function (files) {
        trStore.file = files[0];
        $("trInfo").textContent = files[0].name + " — " + fmtBytes(files[0].size) + ". Ready to extract the text.";
        $("trInfo").className = "msg ok";
        $("trGo").disabled = false;
        $("trOut").value = "";
        $("trCopy").disabled = true; $("trDownload").disabled = true;
        $("trMsg").textContent = "";
      });
      $("trGo").addEventListener("click", async function () {
        var msg = $("trMsg");
        if (!trStore.file || !pdfJsReady(msg)) return;
        msg.textContent = "Extracting text on your device…"; msg.className = "msg";
        try {
          var res = await extractPdfText(trStore.file);
          var text = res.text.trim();
          if (!text) { msg.textContent = "No readable text found — if this PDF is scanned images, run OCR first, then use the OCR text here."; msg.className = "msg err"; return; }
          $("trOut").value = text;
          $("trCopy").disabled = false; $("trDownload").disabled = false;
          msg.textContent = "Done — " + text.length.toLocaleString() + " characters extracted. Copy the text, then paste it into Google Translate."; msg.className = "msg ok";
        } catch (e) {
          msg.textContent = "That PDF could not be read on this device."; msg.className = "msg err";
        }
      });
      $("trCopy").addEventListener("click", function () { if ($("trOut").value) copyText($("trOut").value, $("trMsg"), "Text copied — now paste it into Google Translate."); });
      $("trDownload").addEventListener("click", function () {
        if ($("trOut").value) downloadBlob(new Blob([$("trOut").value], { type: "text/plain;charset=utf-8" }), baseName(trStore.file, "document") + "-text.txt");
      });
      /* ================= Currency converter ================= */
      var curRates = null, curRatesDate = "", curLoading = false;
      var CUR_LIST = ["USD", "EUR", "GBP", "SAR", "PKR", "INR", "AED", "CNY", "JPY", "CAD", "AUD", "TRY", "CHF", "QAR", "KWD"];
      var CUR_NAMES = { USD: "US Dollar", EUR: "Euro", GBP: "British Pound", SAR: "Saudi Riyal", PKR: "Pakistani Rupee", INR: "Indian Rupee", AED: "UAE Dirham", CNY: "Chinese Yuan", JPY: "Japanese Yen", CAD: "Canadian Dollar", AUD: "Australian Dollar", TRY: "Turkish Lira", CHF: "Swiss Franc", QAR: "Qatari Riyal", KWD: "Kuwaiti Dinar" };
      (function fillCurSelects() {
        ["curFrom", "curTo"].forEach(function (id) {
          var sel = $(id);
          CUR_LIST.forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c + " — " + CUR_NAMES[c]; sel.appendChild(o); });
        });
        $("curFrom").value = "SAR"; $("curTo").value = "PKR";
      })();
      function loadCurRates() {
        if (curRates || curLoading) return;
        curLoading = true;
        var msg = $("curMsg");
        msg.textContent = "Fetching live exchange rates…"; msg.className = "msg";
        fetch("https://open.er-api.com/v6/latest/USD").then(function (r) { if (!r.ok) throw new Error("rates unavailable"); return r.json(); }).then(function (d) {
          curLoading = false;
          if (!d || d.result !== "success" || !d.rates) throw new Error("bad rates");
          curRates = d.rates; curRatesDate = d.time_last_update_utc || "";
          msg.textContent = ""; msg.className = "msg";
          $("curUpdated").textContent = curRatesDate ? "Live rates · updated " + curRatesDate + " · Source: open.er-api.com" : "Live rates · Source: open.er-api.com";
          convertCurrency();
        }).catch(function () {
          curLoading = false;
          msg.textContent = "Could not fetch live exchange rates — check your internet connection and try again. No rates are shown until the live feed loads.";
          msg.className = "msg err";
        });
      }
      function convertCurrency() {
        var msg = $("curMsg");
        var amount = parseFloat($("curAmount").value);
        if (isNaN(amount) || amount < 0) { msg.textContent = "Enter a valid amount (0 or more)."; msg.className = "msg err"; $("curResult").hidden = true; return; }
        if (!curRates) { loadCurRates(); return; }
        var from = $("curFrom").value, to = $("curTo").value;
        var rateFrom = curRates[from], rateTo = curRates[to];
        if (!rateFrom || !rateTo) { msg.textContent = "That currency is not in today's live rates — try another one."; msg.className = "msg err"; return; }
        msg.textContent = ""; msg.className = "msg";
        var out = amount * rateTo / rateFrom;
        var rate = rateTo / rateFrom;
        $("curOut").textContent = fmtNum(amount, 2) + " " + from + " = " + fmtNum(out, 2) + " " + to;
        $("curRate").textContent = "1 " + from + " = " + fmtNum(rate, 4) + " " + to + " · 1 " + to + " = " + fmtNum(1 / rate, 4) + " " + from;
        $("curResult").hidden = false;
      }
      $("curGo").addEventListener("click", convertCurrency);
      $("curSwap").addEventListener("click", function () { var f = $("curFrom").value; $("curFrom").value = $("curTo").value; $("curTo").value = f; convertCurrency(); });
      ["curAmount", "curFrom", "curTo"].forEach(function (id) {
        $(id).addEventListener("input", convertCurrency);
        $(id).addEventListener("change", convertCurrency);
      });

      /* ================= EMI calculator ================= */
      var emiTenureMode = "months";
      function setEmiMode(m) {
        emiTenureMode = m;
        $("emiMonthsBtn").setAttribute("aria-selected", m === "months" ? "true" : "false");
        $("emiYearsBtn").setAttribute("aria-selected", m === "years" ? "true" : "false");
        $("emiTenureLabel").textContent = m === "months" ? "Tenure (months)" : "Tenure (years)";
        calcEmi();
      }
      $("emiMonthsBtn").addEventListener("click", function () { setEmiMode("months"); });
      $("emiYearsBtn").addEventListener("click", function () { setEmiMode("years"); });
      function calcEmi() {
        var msg = $("emiMsg");
        var p = parseFloat($("emiAmount").value);
        var annual = parseFloat($("emiRate").value);
        var t = parseFloat($("emiTenure").value);
        if (isNaN(p) || p <= 0 || isNaN(annual) || annual < 0 || isNaN(t) || t <= 0) {
          msg.textContent = "Enter a loan amount above 0, an interest rate of 0 or more, and a tenure above 0.";
          msg.className = "msg err"; $("emiResult").hidden = true; return;
        }
        msg.textContent = ""; msg.className = "msg";
        var n = emiTenureMode === "years" ? Math.round(t * 12) : Math.round(t);
        var r = annual / 100 / 12;
        var emi = r === 0 ? p / n : p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
        var total = emi * n, interest = total - p;
        $("emiMonthly").textContent = fmtNum(emi, 2);
        $("emiInterest").textContent = fmtNum(interest, 2);
        $("emiTotal").textContent = fmtNum(total, 2);
        $("emiNote").textContent = "Loan " + fmtNum(p, 2) + " · " + fmtNum(annual, 2) + "% per year · " + n + " monthly payments" + (emiTenureMode === "years" ? " (" + fmtNum(t, 2) + " years)" : "") + ".";
        $("emiResult").hidden = false;
      }
      $("emiGo").addEventListener("click", calcEmi);
      ["emiAmount", "emiRate", "emiTenure"].forEach(function (id) { $(id).addEventListener("input", calcEmi); });

      /* ================= Image resizer ================= */
      var rzState = { file: null, url: null, blob: null, w: 0, h: 0, img: null };
      function handleResizeFile(file) {
        var msg = $("rzMsg");
        if (!file || !/^image\//.test(file.type)) { msg.textContent = "Please choose an image file."; msg.className = "msg err"; return; }
        rzState.file = file;
        if (rzState.url) URL.revokeObjectURL(rzState.url);
        rzState.url = URL.createObjectURL(file);
        $("rzBefore").src = rzState.url;
        $("rzBeforeSize").textContent = fmtBytes(file.size);
        $("rzControls").hidden = false;
        msg.textContent = ""; msg.className = "msg";
        var im = new Image();
        im.onload = function () {
          rzState.img = im; rzState.w = im.naturalWidth; rzState.h = im.naturalHeight;
          $("rzWidth").value = im.naturalWidth; $("rzHeight").value = im.naturalHeight;
          $("rzBeforeSize").textContent = fmtBytes(file.size) + " · " + im.naturalWidth + "×" + im.naturalHeight;
          resizeImage();
        };
        im.src = rzState.url;
      }
      wireDrop($("rzDrop"), $("rzFile"), function (files) { handleResizeFile(files[0]); });
      function resizeImage() {
        if (!rzState.img) return;
        var w = parseInt($("rzWidth").value, 10), h = parseInt($("rzHeight").value, 10);
        if (!w || !h || w <= 0 || h <= 0 || w > 8000 || h > 8000) { $("rzMsg").textContent = "Enter a width and height between 1 and 8000 pixels."; $("rzMsg").className = "msg err"; return; }
        $("rzMsg").textContent = ""; $("rzMsg").className = "msg";
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(rzState.img, 0, 0, w, h);
        var format = $("rzFormat").value;
        var q = parseInt($("rzQuality").value, 10) / 100;
        canvas.toBlob(function (blob) {
          if (!blob) return;
          if (rzState.blob) URL.revokeObjectURL(rzState.blob);
          rzState.blob = URL.createObjectURL(blob);
          $("rzAfter").src = rzState.blob;
          $("rzAfterSize").textContent = fmtBytes(blob.size) + " · " + w + "×" + h;
          var ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
          var dl = $("rzDownload");
          dl.href = rzState.blob;
          dl.setAttribute("download", rzState.file.name.replace(/\.[^.]+$/, "") + "-resized-" + w + "x" + h + "." + ext);
        }, format, q);
      }
      $("rzWidth").addEventListener("input", function () {
        if ($("rzKeep").checked && rzState.w) { var w = parseInt($("rzWidth").value, 10); if (w > 0) $("rzHeight").value = Math.max(1, Math.round(w * rzState.h / rzState.w)); }
        resizeImage();
      });
      $("rzHeight").addEventListener("input", function () {
        if ($("rzKeep").checked && rzState.w) { var h = parseInt($("rzHeight").value, 10); if (h > 0) $("rzWidth").value = Math.max(1, Math.round(h * rzState.w / rzState.h)); }
        resizeImage();
      });
      $("rzScale").addEventListener("change", function () {
        var pct = parseInt($("rzScale").value, 10);
        if (pct > 0 && rzState.w) {
          $("rzWidth").value = Math.max(1, Math.round(rzState.w * pct / 100));
          $("rzHeight").value = Math.max(1, Math.round(rzState.h * pct / 100));
          resizeImage();
        }
      });
      ["rzQuality", "rzFormat"].forEach(function (id) {
        $(id).addEventListener("input", function () { $("rzQualityVal").textContent = $("rzQuality").value; resizeImage(); });
        $(id).addEventListener("change", function () { $("rzQualityVal").textContent = $("rzQuality").value; resizeImage(); });
      });

      /* ================= Color picker & palette ================= */
      function hexToRgb(hex) {
        hex = hex.replace("#", "");
        if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
        var n = parseInt(hex, 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
      }
      function rgbToHex(r, g, b) {
        function p(v) { var s = Math.round(v).toString(16); return s.length === 1 ? "0" + s : s; }
        return ("#" + p(r) + p(g) + p(b)).toUpperCase();
      }
      function rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
        if (max !== min) {
          var d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60;
        }
        return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
      }
      function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
        var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
        return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
      }
      var colorScheme = "complementary";
      var colorBase = "#2563EB";
      function setColorBase(hex, fromPicker) {
        if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
        colorBase = hex.toUpperCase();
        var rgb = hexToRgb(colorBase), hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        if (!fromPicker) $("colorPick").value = colorBase;
        $("colorHexIn").value = colorBase;
        $("colorHex").textContent = colorBase;
        $("colorRgb").textContent = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
        $("colorHsl").textContent = "hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)";
        $("colorPreview").style.background = colorBase;
        renderPalette();
      }
      function paletteColors() {
        var rgb = hexToRgb(colorBase), hsl = rgbToHsl(rgb.r, rgb.g, rgb.b), h = hsl.h, s = hsl.s, l = hsl.l;
        function fromHsl(hh, ss, ll) { var c = hslToRgb(hh, ss, ll); return rgbToHex(c.r, c.g, c.b); }
        if (colorScheme === "complementary") return [colorBase, fromHsl(h + 180, s, l), fromHsl(h + 180, s, Math.max(10, l - 20)), fromHsl(h, s, Math.min(90, l + 20)), fromHsl(h + 180, s, Math.min(90, l + 20))];
        if (colorScheme === "analogous") return [fromHsl(h - 30, s, l), fromHsl(h - 15, s, l), colorBase, fromHsl(h + 15, s, l), fromHsl(h + 30, s, l)];
        if (colorScheme === "triadic") return [colorBase, fromHsl(h + 120, s, l), fromHsl(h + 240, s, l), fromHsl(h + 120, s, Math.min(90, l + 18)), fromHsl(h + 240, s, Math.max(12, l - 18))];
        if (colorScheme === "shades") return [fromHsl(h, s, Math.min(92, l + 30)), fromHsl(h, s, Math.min(90, l + 15)), colorBase, fromHsl(h, s, Math.max(10, l - 15)), fromHsl(h, s, Math.max(8, l - 30))];
        return [fromHsl(h, s, Math.min(95, l + 35)), fromHsl(h, s, Math.min(92, l + 18)), colorBase, fromHsl(h, Math.max(10, s - 25), Math.min(92, l + 18)), fromHsl(h, Math.max(10, s - 25), Math.min(95, l + 35))];
      }
      function renderPalette() {
        var wrap = $("colorSwatches");
        wrap.innerHTML = "";
        paletteColors().forEach(function (hex) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "swatch"; b.title = "Copy " + hex;
          var chip = document.createElement("i"); chip.style.background = hex;
          var lab = document.createElement("span"); lab.textContent = hex;
          b.appendChild(chip); b.appendChild(lab);
          b.addEventListener("click", function () { setColorBase(hex); copyText(hex, $("colorMsg"), hex + " copied to clipboard."); });
          wrap.appendChild(b);
        });
        $$("#colorSchemes [data-scheme]").forEach(function (x) { x.setAttribute("aria-selected", x.getAttribute("data-scheme") === colorScheme ? "true" : "false"); });
      }
      $("colorPick").addEventListener("input", function () { setColorBase($("colorPick").value, true); });
      $("colorHexIn").addEventListener("change", function () {
        var v = $("colorHexIn").value.trim();
        if (v.charAt(0) !== "#") v = "#" + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) { setColorBase(v); $("colorMsg").textContent = ""; $("colorMsg").className = "msg"; }
        else { $("colorMsg").textContent = "Enter a valid 6-digit HEX code, e.g. #2563EB."; $("colorMsg").className = "msg err"; }
      });
      $("colorCopyHex").addEventListener("click", function () { copyText(colorBase, $("colorMsg"), "HEX copied to clipboard."); });
      $("colorCopyRgb").addEventListener("click", function () { copyText($("colorRgb").textContent, $("colorMsg"), "RGB copied to clipboard."); });
      $("colorCopyHsl").addEventListener("click", function () { copyText($("colorHsl").textContent, $("colorMsg"), "HSL copied to clipboard."); });
      $$("#colorSchemes [data-scheme]").forEach(function (b) { b.addEventListener("click", function () { colorScheme = b.getAttribute("data-scheme"); renderPalette(); }); });
      $("colorRandom").addEventListener("click", function () {
        var h = Math.floor(Math.random() * 360);
        var c = hslToRgb(h, 65 + Math.floor(Math.random() * 25), 45 + Math.floor(Math.random() * 15));
        setColorBase(rgbToHex(c.r, c.g, c.b));
      });
      setColorBase("#2563EB");


      /* ===== Smart tools enhancer: adds on-device Smart buttons to every text tool ===== */
      (function(){
        try{
          var css=document.createElement('style');
          css.textContent='.smartBar{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.smartBar button{font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid #b9cdf5;background:#eef4ff;cursor:pointer}.smartNote{font-size:12px;color:#466}';
          document.head.appendChild(css);
          window.__smartScan=function(){document.querySelectorAll('textarea').forEach(function(ta){
            if(ta.nextElementSibling&&ta.nextElementSibling.className==='smartBar')return;if(ta.readOnly&&ta.value)return;
            var bar=document.createElement('div');bar.className='smartBar';
            [['✨ Smart Clean',function(){ta.value=smartClean(ta.value);ta.dispatchEvent(new Event('input',{bubbles:true}));}],
             ['✨ Smart Summary',function(){var r=summarizeText(ta.value,5);if(r.sentences.length)ta.value=r.sentences.join(' ')+'\n\nKeywords: '+r.keywords.join(', ');}],
             ['✨ Keywords',function(){var k=smartKeywords(ta.value);if(k.length)ta.value=ta.value+'\n\nKeywords: '+k.join(', ');}],
             ['✨ Word Count',function(){var w=ta.value.split(/\s+/).filter(Boolean).length;alert(w+' words • '+ta.value.length+' characters • ~'+Math.max(1,Math.round(w/200))+' min read');}]
            ].forEach(function(pair){
              var b=document.createElement('button');b.type='button';b.textContent=pair[0];
              b.title='Runs on your device — no data is uploaded';
              b.addEventListener('click',pair[1]);bar.appendChild(b);
            });
            ta.parentNode.insertBefore(bar,ta.nextSibling);
          });
          document.querySelectorAll('input[type=file]').forEach(function(inp){
            inp.addEventListener('change',function(){
              if(!inp.files||!inp.files[0])return;
              var note=inp.parentNode.querySelector('.smartNote');
              if(!note){note=document.createElement('div');note.className='smartNote';inp.parentNode.appendChild(note);}
              note.textContent='✨ '+smartDetect(inp.files[0]);
            });
          });};window.__smartScan();setInterval(window.__smartScan,1500);
        }catch(e){}
      })();

      window.__betMainReady = true;
    
/* ================= Website Authority Checker (PageRank via OppAlerts) ================= */
/* Blue Eyes Tools — Free Website Authority Checker (PageRank)
   Fresh code, written Dec 2026. NOT Ahrefs DR and NOT Moz DA:
   it reports OppAlerts PageRank (0-100) for the domain and the host,
   computed from public link-graph data. No traffic or country data.
   Data comes from the OppAlerts free PageRank API, which sends no CORS
   headers, so the browser cannot call it directly. Calls go through a
   tiny free Cloudflare Worker proxy (see cloudflare-worker-pagerank-proxy.js).
   Set WORKER_URL to the deployed Worker URL. Leave it empty and the tool
   shows a setup message instead of failing silently. */

(function () {
  "use strict";

  var WORKER_URL = ""; // e.g. "https://bet-pagerank.<your-subdomain>.workers.dev"

  function $(id) { return document.getElementById(id); }

  function band(score) {
    if (score === null || score === undefined) return "No score";
    if (score <= 10) return "Very weak — very few links";
    if (score <= 30) return "Low";
    if (score <= 50) return "Moderate";
    if (score <= 70) return "Strong";
    return "Very strong";
  }

  function bar(score) {
    var pct = Math.max(0, Math.min(100, score || 0));
    return '<div style="height:10px;background:#e5e7eb;border-radius:6px;overflow:hidden">'
      + '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#3b82f6,#22c55e);border-radius:6px"></div></div>';
  }

  function show(html) {
    var out = $("authResult");
    if (out) { out.innerHTML = html; out.hidden = false; }
  }

  function cleanHost(raw) {
    var h = (raw || "").trim().toLowerCase();
    h = h.replace(/^https?:\/\//, "").replace(/^www\./, "");
    h = h.split("/")[0].split("?")[0].split("#")[0].split(":")[0];
    return h;
  }

  async function check() {
    var input = $("authInput");
    var btn = $("authCheckBtn");
    var host = cleanHost(input ? input.value : "");
    if (!host || host.indexOf(".") === -1) {
      show('<p style="color:#dc2626">Please enter a valid domain, e.g. example.com</p>');
      return;
    }
    if (!WORKER_URL) {
      show('<p>The checker is being connected to its data service. Please try again shortly.</p>');
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
    show('<p>Checking ' + host + '…</p>');
    try {
      var res = await fetch(WORKER_URL + "/?host=" + encodeURIComponent(host));
      var data = await res.json();
      if (data.status === "not_indexed") {
        show('<p>No PageRank score found for <b>' + host + '</b> — the link graph has no record of this domain yet.</p>');
      } else if (data.status === "error") {
        show('<p style="color:#dc2626">' + (data.error_message || "Check failed. Please try again.") + '</p>');
      } else {
        var d = data.pr_domain, h = data.pr_host;
        show(
          '<p style="font-size:18px;margin:6px 0"><b>' + host + '</b></p>'
          + '<p style="margin:4px 0">Domain PageRank: <b>' + (d === null ? "—" : d + " / 100") + '</b> — ' + band(d) + '</p>' + bar(d)
          + '<p style="margin:12px 0 4px">Host PageRank: <b>' + (h === null ? "—" : h + " / 100") + '</b> — ' + band(h) + '</p>' + bar(h)
          + '<p style="color:#6b7280;font-size:13px;margin-top:12px">PageRank (0–100) from public link data. This is not Ahrefs Domain Rating or Moz Domain Authority, and it does not include traffic estimates.</p>'
        );
      }
    } catch (e) {
      show('<p style="color:#dc2626">Could not reach the checker service. Please try again in a moment.</p>');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Check Authority"; }
    }
  }

  function bind() {
    var btn = $("authCheckBtn");
    var input = $("authInput");
    if (btn) btn.addEventListener("click", check);
    if (input) input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();

  window.BETAuthorityChecker = { check: check };
})();
