const mobileNavigationQuery = window.matchMedia("(max-width: 680px)");
const mobileNavigationToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const heroBackground = document.querySelector(".hero-background");

if (heroBackground) {
  const heroPositionKeyframes = [
    { time: 0, position: 44 },
    { time: 1.5, position: 30 },
    { time: 2.5, position: 32 },
    { time: 3.5, position: 50 },
    { time: 5, position: 44 }
  ];

  let heroPositionFrame;

  const updateHeroPosition = () => {
    if (!mobileNavigationQuery.matches || !heroBackground.duration) return;

    const time = heroBackground.currentTime;
    const nextFrameIndex = heroPositionKeyframes.findIndex((frame) => frame.time >= time);
    const previousFrame = heroPositionKeyframes[Math.max(0, nextFrameIndex - 1)];
    const nextFrame = heroPositionKeyframes[nextFrameIndex] ?? previousFrame;
    const progress = nextFrame.time === previousFrame.time
      ? 0
      : (time - previousFrame.time) / (nextFrame.time - previousFrame.time);
    const position = previousFrame.position + (nextFrame.position - previousFrame.position) * progress;

    heroBackground.style.setProperty("--hero-background-position", `${position}%`);
  };

  const animateHeroPosition = () => {
    updateHeroPosition();
    heroPositionFrame = requestAnimationFrame(animateHeroPosition);
  };

  const startHeroPositionAnimation = () => {
    if (mobileNavigationQuery.matches && !heroBackground.paused && heroPositionFrame === undefined) {
      heroPositionFrame = requestAnimationFrame(animateHeroPosition);
    }
  };

  const stopHeroPositionAnimation = () => {
    if (heroPositionFrame !== undefined) {
      cancelAnimationFrame(heroPositionFrame);
      heroPositionFrame = undefined;
    }
    updateHeroPosition();
  };

  heroBackground.addEventListener("play", startHeroPositionAnimation);
  heroBackground.addEventListener("pause", stopHeroPositionAnimation);
  heroBackground.addEventListener("loadedmetadata", updateHeroPosition);
  mobileNavigationQuery.addEventListener("change", () => {
    if (mobileNavigationQuery.matches) {
      startHeroPositionAnimation();
    } else {
      stopHeroPositionAnimation();
    }
  });
  updateHeroPosition();
  startHeroPositionAnimation();
}

const pageProgress = document.createElement("div");
const pageProgressFill = document.createElement("span");
pageProgress.className = "mobile-page-progress";
pageProgress.setAttribute("role", "progressbar");
pageProgress.setAttribute("aria-label", "Page scroll progress");
pageProgress.setAttribute("aria-valuemin", "0");
pageProgress.setAttribute("aria-valuemax", "100");
pageProgress.setAttribute("aria-valuenow", "0");
pageProgress.append(pageProgressFill);
document.body.append(pageProgress);

const updatePageProgress = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const isVisible = mobileNavigationQuery.matches && scrollableHeight > 0;
  pageProgress.classList.toggle("is-visible", isVisible);

  if (!isVisible) return;

  const progress = Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100));
  pageProgress.style.setProperty("--page-scroll-progress", String(progress / 100));
  pageProgress.setAttribute("aria-valuenow", String(Math.round(progress)));
};

window.addEventListener("scroll", updatePageProgress, { passive: true });
window.addEventListener("resize", updatePageProgress);
mobileNavigationQuery.addEventListener("change", updatePageProgress);
window.addEventListener("load", updatePageProgress);
new ResizeObserver(updatePageProgress).observe(document.body);
updatePageProgress();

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
