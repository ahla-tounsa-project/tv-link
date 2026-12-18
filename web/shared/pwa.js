// Register the page-local service worker for installability and safe shell caching.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((error) => {
      console.warn("TV LINK offline support is unavailable:", error);
    });
  });
}
