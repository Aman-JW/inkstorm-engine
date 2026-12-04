const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

// Pause off-screen videos so the showcase does not play multiple films at once.
const videos = [...document.querySelectorAll(".video-frame video")];
if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
    }
  }, { threshold: 0.15 });
  videos.forEach(video => videoObserver.observe(video));
}
