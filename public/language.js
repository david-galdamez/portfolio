// Sends visitors of "/" to a language: the saved one, then the browser's, then English.
let lang = null;
try { lang = localStorage.getItem("lang"); } catch {}
if (lang !== "en" && lang !== "es") {
  const wanted = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
  lang = wanted.map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === "en" || l === "es") || "en";
}
location.replace("/" + lang + "/" + location.hash);
