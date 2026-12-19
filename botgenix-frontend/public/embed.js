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
  var appBase = appUrl.replace(/\/$/, "");
  var edge = position === "left" ? "left" : "right";
  var inset = "clamp(12px, 4vw, 24px)";

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open chat");
  launcher.setAttribute("aria-expanded", "false");
  var mark = document.createElement("img");
  mark.src = appBase + "/botgenix-mark.png";
  mark.alt = "";
  mark.style.cssText = "width:21px;height:31px;object-fit:contain;display:block";
  launcher.appendChild(mark);
  launcher.style.cssText = [
    "position:fixed",
    "bottom:" + inset,
    edge + ":" + inset,
    "z-index:2147483000",
    "width:56px",
    "height:56px",
    "border-radius:18px",
    "border:2px solid",
    "cursor:pointer",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "padding:0",
    "background:#fbf8ff",
    "box-shadow:0 12px 30px rgba(29,20,64,.24)",
  ].join(";");
  launcher.style.borderColor = theme;

  var panel = document.createElement("div");
  panel.id = "botgenix-panel-" + botId;
  launcher.setAttribute("aria-controls", panel.id);
  panel.style.cssText = [
    "position:fixed",
    "bottom:calc(68px + " + inset + ")",
    edge + ":" + inset,
    "z-index:2147483000",
    "width:min(414px, calc(100vw - 2 * " + inset + "))",
    "height:min(650px, calc(100vh - 110px))",
    "height:min(650px, calc(100dvh - 68px - 2 * " + inset + "))",
    "border-radius:24px",
    "overflow:hidden",
    "border:1px solid rgba(129,105,187,.24)",
    "box-shadow:0 24px 64px rgba(29,20,64,.27)",
    "display:none",
    "background:#fff",
  ].join(";");

  var iframe = document.createElement("iframe");
  iframe.title = "Botgenix chat";
  iframe.src =
    appBase +
    "/widget/" +
    encodeURIComponent(botId) +
    "?embed=1&origin=" +
    parentOrigin;
  iframe.style.cssText = "display:block;width:100%;height:100%;border:0;background:#fff;";
  iframe.allow = "clipboard-write";
  panel.appendChild(iframe);

  var open = false;
  function setOpen(nextOpen) {
    open = nextOpen;
    panel.style.display = open ? "block" : "none";
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute("aria-label", open ? "Close chat" : "Open chat");
    if (open) iframe.focus();
    else launcher.focus();
  }
  launcher.addEventListener("click", function () {
    setOpen(!open);
  });
  var widgetOrigin = new URL(iframe.src).origin;
  window.addEventListener("message", function (event) {
    if (open && event.source === iframe.contentWindow && event.origin === widgetOrigin &&
        event.data && event.data.type === "botgenix:close") {
      setOpen(false);
    }
  });

  document.body.appendChild(panel);
  document.body.appendChild(launcher);
})();
