document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("status");
  const nameInput = form.querySelector("input[name='name']");
  const phoneInput = form.querySelector("input[name='phone']");
  const messageInput = form.querySelector("textarea[name='message']");
  const submitButton = form.querySelector("button[type='submit']");

  let submitting = false;

  // Защита от XSS
  function escapeHtml(unsafe) {
    if (typeof unsafe !== "string") return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Проверка телефона (узбекский)
  function validatePhone(phone) {
    const digits = phone.replace(/\D/g, "");
    return /^(998\d{9}|9\d{8})$/.test(digits);
  }

  // Проверка лимита отправок (5 за 10 минут)
  function isRateLimited() {
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;

    const stored = localStorage.getItem("successfulSubmissions");
    const submissions = stored ? JSON.parse(stored) : [];

    const recent = submissions.filter((time) => now - time <= windowMs);
    return recent.length >= 5;
  }

  function recordSubmission() {
    const now = Date.now();
    const stored = localStorage.getItem("successfulSubmissions");
    const submissions = stored ? JSON.parse(stored) : [];

    submissions.push(now);
    localStorage.setItem("successfulSubmissions", JSON.stringify(submissions));
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return;

    submitting = true;
    submitButton.disabled = true;
    status.textContent = "";

    const rawName = nameInput.value.trim();
    const rawPhone = phoneInput.value.trim();
    const rawMessage = messageInput.value.trim();

    let valid = true;

    // Проверка имени (только буквы и пробелы)
    const nameRegex = /^[A-Za-zА-Яа-яЁё\s]{2,}$/;
    if (!nameRegex.test(rawName)) {
      status.textContent =
        "⚠️ Имя должно содержать только буквы и пробелы (мин. 2 символа)";
      valid = false;
    }

    // Проверка телефона
    if (!validatePhone(rawPhone)) {
      status.textContent = "⚠️ Телефон в формате: 9xxxxxxxx или 998xxxxxxxxx";
      valid = false;
    }

    if (!valid) {
      submitting = false;
      submitButton.disabled = false;
      return;
    }

    // Проверка лимита
    if (isRateLimited()) {
      status.textContent = "⛔ Лимит: не более 5 заявок за 10 минут.";
      submitting = false;
      submitButton.disabled = false;
      return;
    }

    const formData = new FormData();
    formData.append("name", escapeHtml(rawName));
    formData.append("phone", escapeHtml(rawPhone));
    formData.append("message", escapeHtml(rawMessage));

    status.textContent = "⏳ Отправка...";

    try {
      const res = await fetch(
        "https://script.google.com/macros/s/AKfycbwlxGw1VxXE02iNO7Je8oCUgUA64cIVpLXx1PYMQzqSRKzLrilVmEn8tjVEfp0qFqHQYg/exec",
        {
          method: "POST",
          body: new URLSearchParams(formData),
        }
      );

      const text = await res.text();

      if (text === "OK") {
        status.textContent = "✅ Успешно отправлено!";
        recordSubmission();
        form.reset();
      } else {
        status.textContent = "⚠️ Ошибка сервера.";
      }
    } catch (err) {
      console.error("Ошибка:", err);
      status.textContent = "❌ Ошибка при отправке.";
    } finally {
      submitting = false;
      submitButton.disabled = false;
    }
  });
});

// Mobile Navigation Toggle
const mobileToggle = document.querySelector(".mobile-toggle");
const nav = document.querySelector("nav");

mobileToggle.addEventListener("click", () => {
  nav.classList.toggle("active");
  mobileToggle.textContent = nav.classList.contains("active") ? "✕" : "☰";
});

// Close mobile menu when clicking on a link
document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("active");
    mobileToggle.textContent = "☰";
  });
});

// Animation on Scroll
const animateOnScroll = () => {
  const elements = document.querySelectorAll(".animate-on-scroll");
  const windowHeight = window.innerHeight;
  const windowTopPosition = window.scrollY;
  const windowBottomPosition = windowTopPosition + windowHeight;

  elements.forEach((element) => {
    const elementHeight = element.offsetHeight;
    const elementTopPosition =
      element.getBoundingClientRect().top + windowTopPosition;
    const elementBottomPosition = elementTopPosition + elementHeight;

    if (
      elementBottomPosition >= windowTopPosition &&
      elementTopPosition <= windowBottomPosition
    ) {
      element.classList.add("visible");
    }
  });
};

window.addEventListener("scroll", animateOnScroll);
window.addEventListener("load", animateOnScroll);

// Hero Slider
const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".dot");
let currentSlide = 0;

function showSlide(index) {
  slides.forEach((slide) => slide.classList.remove("active"));
  dots.forEach((dot) => dot.classList.remove("active"));

  slides[index].classList.add("active");
  dots[index].classList.add("active");
  currentSlide = index;
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % slides.length;
  showSlide(currentSlide);
}

// Auto slide every 5 seconds
let slideInterval = setInterval(nextSlide, 5000);

// Click on dots
dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const slideIndex = parseInt(dot.getAttribute("data-index"));
    showSlide(slideIndex);
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
  });
});

// Form Submission

// Header scroll effect
window.addEventListener("scroll", () => {
  const header = document.querySelector("header");
  if (window.scrollY > 50) {
    header.style.backgroundColor = "rgba(255, 255, 255, 0.98)";
    header.style.padding = "10px 0";
  } else {
    header.style.backgroundColor = "rgba(255, 255, 255, 0.95)";
    header.style.padding = "15px 0";
  }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80,
        behavior: "smooth",
      });
    }
  });
});

// Animated counters
function animateCounters() {
  const counters = [
    { id: "projects", end: 500 },
    { id: "clients", end: 150 },
    { id: "years", end: 10 },
    { id: "awards", end: 25 },
  ];

  counters.forEach((counter) => {
    const element = document.getElementById(counter.id);
    const duration = 3000; // 3 seconds
    const steps = 60;
    const stepTime = duration / steps;
    const stepValue = counter.end / steps;
    let currentValue = 0;

    const timer = setInterval(() => {
      currentValue += stepValue;
      if (currentValue >= counter.end) {
        currentValue = counter.end;
        clearInterval(timer);
      }
      element.textContent = Math.floor(currentValue);
    }, stepTime);
  });
}

// Start counters when about section is visible
const aboutSection = document.getElementById("about");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounters();
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

observer.observe(aboutSection);
