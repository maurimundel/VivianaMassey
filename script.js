(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const navLinks = Array.from(document.querySelectorAll(".site-nav-link"));
  const header = document.querySelector(".site-header");

  // GSAP Intro Reveal Animations
  if (window.gsap && !reduceMotion) {
    window.gsap.fromTo(
      ".intro-reveal",
      { y: 38, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.82, stagger: 0.08, ease: "power4.out" }
    );
    window.gsap.fromTo(
      ".site-header",
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "back.out(1.5)" }
    );
  }

  // Header background on scroll
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  // Reveal observer for sections
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  // Active section scroll observer
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", active);
        });
      });
    },
    { threshold: 0.28, rootMargin: "-18% 0px -58% 0px" }
  );
  document.querySelectorAll("main section[id], footer[id]").forEach((section) => sectionObserver.observe(section));

  // Click interactions
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");
    });
  });

  // Motion graphics: entrada escalonada de los textos en "Sobre mí"
  const mgTargets = Array.from(document.querySelectorAll(".profile-section .mg-reveal"));
  if (mgTargets.length) {
    if (window.gsap && !reduceMotion) {
      window.gsap.set(mgTargets, { opacity: 0, y: 26, rotateX: -6, scale: 0.97, transformOrigin: "0% 100%" });
      const mgObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            window.gsap.to(mgTargets, {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.09,
              clearProps: "transform"
            });
            obs.disconnect();
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
      const profileSection = document.getElementById("sobre-mi");
      if (profileSection) mgObserver.observe(profileSection);
    } else {
      mgTargets.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // Despliegues de la sección Planificación
  // (eliminado: los puntos ahora se muestran siempre visibles, sin acordeón)

  // Efecto 3D con movimiento en la foto de perfil
  const portraitWrap = document.querySelector(".profile-portrait-wrap");
  const portraitCircle = document.querySelector(".profile-portrait-circle");
  if (portraitWrap && portraitCircle && !reduceMotion) {
    let rotX = 0, rotY = 0, targetX = 0, targetY = 0;
    let pointerActive = false;

    const applyTilt = () => {
      rotX += (targetX - rotX) * 0.08;
      rotY += (targetY - rotY) * 0.08;
      const idle = window.gsap ? Math.sin(Date.now() / 1400) * (pointerActive ? 0 : 4) : 0;
      const idleTilt = window.gsap ? Math.cos(Date.now() / 1600) * (pointerActive ? 0 : 2.4) : 0;
      portraitCircle.style.transform =
        `rotateX(${(-rotY + idleTilt).toFixed(2)}deg) rotateY(${(rotX + idle).toFixed(2)}deg) translateZ(${pointerActive ? 18 : 6}px)`;
      requestAnimationFrame(applyTilt);
    };
    requestAnimationFrame(applyTilt);

    const updateFromPointer = (clientX, clientY) => {
      const rect = portraitWrap.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width - 0.5;
      const py = (clientY - rect.top) / rect.height - 0.5;
      targetX = px * 22;
      targetY = py * 22;
    };

    portraitWrap.addEventListener("pointermove", (e) => {
      pointerActive = true;
      updateFromPointer(e.clientX, e.clientY);
    });
    portraitWrap.addEventListener("pointerleave", () => {
      pointerActive = false;
      targetX = 0;
      targetY = 0;
    });
  }
})();
