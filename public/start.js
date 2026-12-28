// Runs before the first paint. It is a file because the content policy does not allow scripts inside the page.
// The address used before the site had its own domain.
if (location.hostname === "portfolio.david-galdamez.workers.dev") {
  location.replace("https://davidgaldamez.dev" + location.pathname + location.search + location.hash);
}
// So a saved theme never flashes.
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}
