(function () {
    function escapeHtml(str) {
          return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

   function renderResults(results) {
         var existing = document.getElementById("axeScanOverlay");
         if (existing) existing.remove();

      var overlay = document.createElement("div");
         overlay.id = "axeScanOverlay";
         overlay.style.cssText = "position:fixed;top:0;right:0;width:400px;height:100%;background:#111;color:#eee;z-index:2147483647;overflow:auto;font-family:sans-serif;font-size:12px;box-shadow:-4px 0 12px rgba(0,0,0,0.5);";

      var closeBtn = document.createElement("button");
         closeBtn.textContent = "Close";
         closeBtn.style.cssText = "position:sticky;top:0;width:100%;padding:10px;background:#222;color:#fff;border:none;cursor:pointer;";
         closeBtn.onclick = function () { overlay.remove(); };
         overlay.appendChild(closeBtn);

      var summary = document.createElement("div");
         summary.style.cssText = "padding:10px;border-bottom:1px solid #333;";
         summary.innerHTML = "<b>Axe Scan Results</b><br>Fail: " + results.violations.length + " | Pass: " + results.passes.length + " | N/A: " + results.inapplicable.length + " | Needs review: " + results.incomplete.length;
         overlay.appendChild(summary);

      function addSection(title, items, statusLabel, color) {
              var header = document.createElement("div");
              header.style.cssText = "padding:8px 10px;background:#1a1a1a;font-weight:bold;color:" + color + ";";
              header.textContent = title + " (" + items.length + ")";
              overlay.appendChild(header);

           items.forEach(function (item) {
                     var block = document.createElement("div");
                     block.style.cssText = "padding:8px 10px;border-bottom:1px solid #2a2a2a;";

                                 var wcagTags = item.tags.filter(function (tag) { return tag.indexOf("wcag") === 0; }).join(", ");

                                 var nodesHtml = "";
                     if (item.nodes && item.nodes.length) {
                                 var shown = item.nodes.slice(0, 3).map(function (node) { return "<code>" + escapeHtml((node.target || []).join(" ")) + "</code>"; }).join(", ");
                                 var more = item.nodes.length > 3 ? " +" + (item.nodes.length - 3) + " more" : "";
                                 nodesHtml = "<div style='margin-top:4px;color:#aaa;font-size:11px;'>Elements: " + shown + more + "</div>";
                     }

                                 var fixLink = item.helpUrl ? "<div style='margin-top:4px;'><a href='" + item.helpUrl + "' target='_blank' style='color:#4ea1ff;'>How to fix -&gt;</a></div>" : "";

                                 block.innerHTML = "<div style='color:" + color + ";font-weight:bold;'>" + statusLabel + ": " + item.id + "</div><div>" + escapeHtml(item.description) + "</div><div style='color:#8ab4ff;margin-top:2px;'>WCAG: " + (wcagTags || "n/a") + "</div>" + nodesHtml + fixLink;

                                 overlay.appendChild(block);
           });
      }

      addSection("FAIL", results.violations, "FAIL", "#ff6666");
         addSection("NEEDS REVIEW", results.incomplete, "REVIEW", "#ffcc66");
         addSection("PASS", results.passes, "PASS", "#66cc99");
         addSection("N/A", results.inapplicable, "N/A", "#888888");

      document.body.appendChild(overlay);
   }

   function runScan() {
         window.axe.run().then(renderResults).catch(function (err) { alert("Axe scan failed: " + err.message); });
   }

   if (window.axe) {
         runScan();
   } else {
         var script = document.createElement("script");
         script.src = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.9.1/axe.min.js";
         script.onload = runScan;
         script.onerror = function () { alert("Could not load axe-core. This site may be blocking third-party scripts."); };
         document.head.appendChild(script);
   }
})();
