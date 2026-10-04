import fs from "node:fs";

const targets = await fetch("http://127.0.0.1:9224/json/list").then((response) => response.json());
const target = targets.find((item) => item.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
let messageId = 0;

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  const request = pending.get(message.id);

  if (request) {
    pending.delete(message.id);
    request(message.result);
  }
});

await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));

function send(method, params = {}) {
  messageId += 1;

  return new Promise((resolve) => {
    pending.set(messageId, resolve);
    socket.send(JSON.stringify({ id: messageId, method, params }));
  });
}

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 1200,
  deviceScaleFactor: 1,
  mobile: true,
});
await send("Page.navigate", { url: "http://127.0.0.1:5175/dashboard-state-qa.html" });
await new Promise((resolve) => setTimeout(resolve, 1600));

const metrics = await send("Runtime.evaluate", {
  returnByValue: true,
  expression: `JSON.stringify({
    viewportWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    statCount: document.querySelectorAll(".dashboard-loading-skeleton__stat").length,
    incomingCardCount: document.querySelectorAll(".dashboard-loading-skeleton__incoming-card").length,
    shipmentCardCount: document.querySelectorAll(".dashboard-loading-skeleton__shipment-card").length,
    trackingVisible: Boolean(document.querySelector(".dashboard-loading-skeleton__tracking")),
    overflowing: [...document.querySelectorAll("*")]
      .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
      .map((element) => element.className)
      .filter(Boolean)
  })`,
});

const layout = await send("Page.getLayoutMetrics");
const screenshot = await send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
  clip: {
    x: 0,
    y: 0,
    width: layout.cssContentSize.width,
    height: layout.cssContentSize.height,
    scale: 1,
  },
});

fs.writeFileSync("dashboard-loading-mobile.png", Buffer.from(screenshot.data, "base64"));

await send("Page.navigate", {
  url: "http://127.0.0.1:5175/dashboard-state-qa.html?state=error",
});
await new Promise((resolve) => setTimeout(resolve, 1000));

const errorMetrics = await send("Runtime.evaluate", {
  returnByValue: true,
  expression: `JSON.stringify({
    documentWidth: document.documentElement.scrollWidth,
    buttonHeight: document.querySelector(".user-dashboard__data-state button")?.getBoundingClientRect().height,
    loadingVisible: Boolean(document.querySelector(".dashboard-loading-skeleton")),
    errorVisible: Boolean(document.querySelector(".user-dashboard__dashboard-error"))
  })`,
});

await send("Runtime.evaluate", {
  expression: `document.querySelector(".user-dashboard__data-state button").click()`,
});
await new Promise((resolve) => setTimeout(resolve, 800));

const retry = await send("Runtime.evaluate", {
  returnByValue: true,
  expression: `JSON.stringify({
    url: window.location.href,
    readyState: document.readyState
  })`,
});

console.log(metrics.result.value);
console.log(errorMetrics.result.value);
console.log(retry.result.value);
socket.close();
