(function () {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".sidebar a[data-page]").forEach((a) => {
    if (a.getAttribute("data-page") === path) a.classList.add("active");
  });

  const sidebar = document.querySelector(".sidebar");
  const backdrop = document.querySelector(".backdrop");
  const toggle = document.querySelector(".menu-toggle");

  function close() {
    sidebar?.classList.remove("open");
    backdrop?.classList.remove("show");
  }

  toggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("open");
    backdrop?.classList.toggle("show");
  });
  backdrop?.addEventListener("click", close);
})();
