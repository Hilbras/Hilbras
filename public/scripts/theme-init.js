(function () {
  document.documentElement.classList.add("has-js");
  try {
    var stored = localStorage.getItem("hilbras-theme");
    var theme =
      stored || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = "dark";
  }

  // If the UI module never loads, do not leave the reveal content hidden.
  window.setTimeout(function () {
    if (!document.documentElement.hasAttribute("data-ui-ready")) {
      document.documentElement.classList.remove("has-js");
    }
  }, 3000);
})();
