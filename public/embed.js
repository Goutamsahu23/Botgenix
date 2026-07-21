(function () {
  var script =
    document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      return scripts[scripts.length - 1];
    })();

  if (!script) return;

  var botId = script.getAttribute("data-bot-id");
  if (!botId) {
    console.error("[Botgenix] data-bot-id is required on the embed script.");
    return;
  }

  var appUrl =
    script.getAttribute("data-app-url") ||
    (script.src ? new URL(script.src).origin : window.location.origin);
  var theme = script.getAttribute("data-theme") || "#4361EE";
  var position = script.getAttribute("data-position") || "right";
  var parentOrigin = encodeURIComponent(window.location.origin);

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open chat");
  launcher.innerHTML =
    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H10l-4 4v-4.5A2.5 2.5 0 0 1 5 12.5v-6Z" fill="currentColor"/></svg>';
  launcher.style.cssText = [
    "position:fixed",
    "bottom:24px",
    position === "left" ? "left:24px" : "right:24px",
    "z-index:2147483000",
    "width:56px",
    "height:56px",
    "border-radius:999px",
    "border:none",
    "cursor:pointer",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "color:#fff",
    "background:" + theme,
    "box-shadow:0 12px 30px rgba(15,23,42,.28)",
    "transition:transform .2s ease, opacity .2s ease",
  ].join(";");

  var panel = document.createElement("div");
  panel.style.cssText = [
    "position:fixed",
    "bottom:96px",
    position === "left" ? "left:24px" : "right:24px",
    "z-index:2147483000",
    "width:min(400px, calc(100vw - 32px))",
    "height:min(640px, calc(100vh - 140px))",
    "border-radius:24px",
    "overflow:hidden",
    "box-shadow:0 24px 60px rgba(15,23,42,.28)",
    "display:none",
    "background:#fff",
  ].join(";");

  var iframe = document.createElement("iframe");
  iframe.title = "Botgenix chat";
  iframe.src =
    appUrl.replace(/\/$/, "") +
    "/widget/" +
    encodeURIComponent(botId) +
    "?embed=1&origin=" +
    parentOrigin;
  iframe.style.cssText = "width:100%;height:100%;border:0;background:#fff;";
  iframe.allow = "clipboard-write";
  panel.appendChild(iframe);

  var open = false;
  launcher.addEventListener("click", function () {
    open = !open;
    panel.style.display = open ? "block" : "none";
    launcher.style.transform = open ? "scale(0.96)" : "scale(1)";
  });

  document.body.appendChild(panel);
  document.body.appendChild(launcher);
})();
