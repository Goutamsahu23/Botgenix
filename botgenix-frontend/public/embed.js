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
  var theme = script.getAttribute("data-theme");
  var position = script.getAttribute("data-position") || "right";
  var parentOrigin = encodeURIComponent(window.location.origin);
  var appBase = appUrl.replace(/\/$/, "");
  var edge = position === "left" ? "left" : "right";
  var inset = "clamp(12px, 4vw, 24px)";

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open chat");
  launcher.setAttribute("aria-expanded", "false");
  var bubble = document.createElement("img");
  bubble.src = appBase + "/botgenix-chat-bubble.svg";
  bubble.alt = "";
  bubble.style.cssText = "width:60px;height:60px;display:block";
  launcher.appendChild(bubble);
  var mark = document.createElement("img");
  mark.src = appBase + "/botgenix-mark.png";
  mark.alt = "";
  mark.style.cssText = "position:absolute;left:22px;top:15px;width:16px;height:24px;object-fit:contain;display:block";
  launcher.appendChild(mark);
  launcher.style.cssText = [
    "position:fixed",
    "bottom:" + inset,
    edge + ":" + inset,
    "z-index:2147483000",
    "width:60px",
    "height:60px",
    "border-radius:22px",
    "border:0",
    "cursor:pointer",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "padding:0",
    "background:transparent",
    "filter:drop-shadow(0 8px 14px rgba(75,39,153,.33))",
  ].join(";");
  if (theme) launcher.style.outlineColor = theme;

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
    "border-radius:28px",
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
    if (event.source !== iframe.contentWindow || event.origin !== widgetOrigin || !event.data) return;
    if (open && event.data.type === "botgenix:close") setOpen(false);
  });

  document.body.appendChild(panel);
  document.body.appendChild(launcher);
})();
