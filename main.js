const mobileNavigationQuery = window.matchMedia("(max-width: 680px)");
const mobileNavigationToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

if (mobileNavigationToggle && primaryNavigation) {
  const updateMobileNavigation = () => {
    const isMobile = mobileNavigationQuery.matches;
    document.body.classList.toggle("mobile-menu-ready", isMobile);

    if (!isMobile) {
      primaryNavigation.classList.remove("is-open");
      mobileNavigationToggle.setAttribute("aria-expanded", "false");
    }
  };

  mobileNavigationToggle.addEventListener("click", () => {
    const isExpanded = mobileNavigationToggle.getAttribute("aria-expanded") === "true";
    primaryNavigation.classList.toggle("is-open", !isExpanded);
    mobileNavigationToggle.setAttribute("aria-expanded", String(!isExpanded));
  });

  primaryNavigation.addEventListener("click", (event) => {
    if (mobileNavigationQuery.matches && event.target instanceof Element && event.target.closest("a")) {
      primaryNavigation.classList.remove("is-open");
      mobileNavigationToggle.setAttribute("aria-expanded", "false");
      mobileNavigationToggle.focus({ preventScroll: true });
    }
  });

  updateMobileNavigation();
  mobileNavigationQuery.addEventListener("change", updateMobileNavigation);
}
