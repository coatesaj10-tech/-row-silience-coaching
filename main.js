const mobileNavigationQuery = window.matchMedia("(max-width: 680px)");
const mobileNavigationToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const heroBackground = document.querySelector(".hero-background");
const heroLoopPoster = document.querySelector(".hero-loop-poster");

if (heroBackground) {
  const heroLoopOffset = 0.3;
  const heroPositionKeyframes = [
    { time: 0, position: 44 },
    { time: 1.5, position: 30 },
    { time: 2.5, position: 32 },
    { time: 3.5, position: 50 }
  ].map((frame) => ({
    ...frame,
    time: (frame.time - heroLoopOffset + 5) % 5
  })).sort((first, second) => first.time - second.time);

  let heroPositionFrame;
  let playbackAttemptPending = false;

  const setHeroVideoSource = () => {
    const sources = [...heroBackground.querySelectorAll("source")];
    const selectedSource = sources.find((source) => (
      !source.media || window.matchMedia(source.media).matches
    ));

    if (selectedSource && heroBackground.src !== selectedSource.src) {
      heroBackground.src = selectedSource.src;
      heroBackground.load();
    }
  };

  const updateHeroPoster = () => {
    if (!heroLoopPoster) return;

    const hasVideoFrame = heroBackground.readyState >= 2;
    heroLoopPoster.style.opacity = String(heroBackground.paused || !hasVideoFrame ? 1 : 0);
  };

  const getPositionSlope = (index, duration) => {
    const previousIndex = (index - 1 + heroPositionKeyframes.length) % heroPositionKeyframes.length;
    const nextIndex = (index + 1) % heroPositionKeyframes.length;
    const currentFrame = heroPositionKeyframes[index];
    const previousFrame = heroPositionKeyframes[previousIndex];
    const nextFrame = heroPositionKeyframes[nextIndex];
    const previousTime = previousFrame.time >= currentFrame.time
      ? previousFrame.time - duration
      : previousFrame.time;
    const nextTime = nextFrame.time <= currentFrame.time
      ? nextFrame.time + duration
      : nextFrame.time;

    return (nextFrame.position - previousFrame.position) / (nextTime - previousTime);
  };

  const updateHeroPosition = () => {
    if (!heroBackground.duration) return;

    const duration = heroBackground.duration;
    const time = heroBackground.currentTime % duration;

    if (!mobileNavigationQuery.matches) return;

    let nextFrameIndex = heroPositionKeyframes.findIndex((frame) => frame.time >= time);
    if (nextFrameIndex === -1) nextFrameIndex = 0;

    const previousFrameIndex = (nextFrameIndex - 1 + heroPositionKeyframes.length) % heroPositionKeyframes.length;
    const previousFrame = heroPositionKeyframes[previousFrameIndex];
    const nextFrame = heroPositionKeyframes[nextFrameIndex];
    let previousTime = previousFrame.time;
    let nextTime = nextFrame.time;
    if (previousFrameIndex > nextFrameIndex) {
      if (time <= nextFrame.time) {
        previousTime -= duration;
      } else {
        nextTime += duration;
      }
    }
    const segmentDuration = nextTime - previousTime;
    const progress = (time - previousTime) / segmentDuration;
    const startSlope = getPositionSlope(previousFrameIndex, duration);
    const endSlope = getPositionSlope(nextFrameIndex, duration);
    const progressSquared = progress * progress;
    const progressCubed = progressSquared * progress;
    const position =
      (2 * progressCubed - 3 * progressSquared + 1) * previousFrame.position +
      (progressCubed - 2 * progressSquared + progress) * segmentDuration * startSlope +
      (-2 * progressCubed + 3 * progressSquared) * nextFrame.position +
      (progressCubed - progressSquared) * segmentDuration * endSlope;

    heroBackground.style.setProperty("--hero-background-position", `${position}%`);
  };

  const animateHeroPosition = () => {
    updateHeroPosition();
    heroPositionFrame = requestAnimationFrame(animateHeroPosition);
  };

  const startHeroPositionAnimation = () => {
    if (!heroBackground.paused && heroPositionFrame === undefined) {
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

  const onHeroInteraction = () => {
    attemptHeroPlayback();
  };

  const removeHeroInteractionListeners = () => {
    window.removeEventListener("pointerdown", onHeroInteraction);
    window.removeEventListener("touchstart", onHeroInteraction);
    window.removeEventListener("keydown", onHeroInteraction);
  };

  const attemptHeroPlayback = () => {
    if (!heroBackground.paused || playbackAttemptPending) return;

    heroBackground.muted = true;
    heroBackground.playsInline = true;
    playbackAttemptPending = true;

    const finishHeroPlayback = () => {
      playbackAttemptPending = false;
      removeHeroInteractionListeners();
      startHeroPositionAnimation();
    };

    const playback = heroBackground.play();
    if (!playback || typeof playback.then !== "function") {
      if (!heroBackground.paused) finishHeroPlayback();
      else playbackAttemptPending = false;
      return;
    }

    playback.then(finishHeroPlayback).catch((error) => {
      playbackAttemptPending = false;
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
        console.error("Could not start the hero video.", error);
      }
    });
  };

  heroBackground.addEventListener("play", startHeroPositionAnimation);
  heroBackground.addEventListener("playing", updateHeroPoster);
  heroBackground.addEventListener("pause", () => {
    stopHeroPositionAnimation();
    updateHeroPoster();
  });
  heroBackground.addEventListener("loadedmetadata", () => {
    updateHeroPosition();
    updateHeroPoster();
  });
  heroBackground.addEventListener("loadeddata", () => {
    updateHeroPoster();
    attemptHeroPlayback();
  });
  heroBackground.addEventListener("canplay", attemptHeroPlayback);
  window.addEventListener("pageshow", attemptHeroPlayback);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") attemptHeroPlayback();
  });
  window.addEventListener("pointerdown", onHeroInteraction);
  window.addEventListener("touchstart", onHeroInteraction, { passive: true });
  window.addEventListener("keydown", onHeroInteraction);
  mobileNavigationQuery.addEventListener("change", () => {
    setHeroVideoSource();
    if (mobileNavigationQuery.matches) {
      startHeroPositionAnimation();
    } else {
      updateHeroPosition();
    }
    attemptHeroPlayback();
  });
  setHeroVideoSource();
  updateHeroPosition();
  updateHeroPoster();
  attemptHeroPlayback();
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
