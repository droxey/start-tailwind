const toggle = document.querySelector("[data-theme-toggle]");

if (toggle) {
  toggle.addEventListener("click", () => {
    const next = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(next));
    document.documentElement.dataset.theme = next ? "dark" : "light";
  });
}

const drawer = document.querySelector("[data-drawer]");
const openDrawer = document.querySelector("[data-open-drawer]");
const closeDrawer = document.querySelector("[data-close-drawer]");

if (drawer && openDrawer) {
  openDrawer.addEventListener("click", () => {
    drawer.showModal();
    openDrawer.setAttribute("aria-expanded", "true");
    drawer.querySelector("[data-drawer-nav] a")?.focus();
  });

  closeDrawer?.addEventListener("click", () => {
    drawer.close();
  });

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) {
      drawer.close();
    }
  });

  drawer.querySelectorAll("[data-drawer-nav] a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.close();
    });
  });

  drawer.addEventListener("close", () => {
    openDrawer.setAttribute("aria-expanded", "false");
    openDrawer.focus();
  });
}

const drawerSignup = document.querySelector("[data-drawer-signup]");

if (drawerSignup) {
  drawerSignup.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = drawerSignup.querySelector("[data-signup-status]");
    if (status) {
      status.textContent = "Thanks \u2014 you are on the list.";
    }
    drawerSignup.reset();
  });
}
