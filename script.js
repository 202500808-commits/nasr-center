/* ================= افتراضي (لو content.json مش موجود) ================= */
let CONTENT = {
  center: {
    short: "سنتر نصر",
    name: "سنتر نصر التعليمي للمرحلة الثانوية",
    wa: "",
    address: "دوران سيدي شحاته، خلف جزارة عباد الرحمن، بشارعين، كفر الدوار، البحيرة",
    mapsQuery: "دوران سيدي شحاته كفر الدوار البحيرة"
  },
  booking: { price: "يعلن", schedule: "تتحدد", note: "الأماكن محدودة — الحجز بيتم بالأولوية." },
  about: {},
  videos: [],
  bacVideos: [],
  fbLinks: [],
  commentsOpen: true
};

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const playIcon = '<span class="play"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';
const soonIcon = '<span class="play">هيترفع قريب</span>';

function waLink(text, num) {
  return "https://wa.me/" + (num || CONTENT.center.wa) + "?text=" + encodeURIComponent(text);
}

function fbEmbed(reel) {
  return "https://www.facebook.com/plugins/video.php?href=" +
    encodeURIComponent("https://www.facebook.com/reel/" + reel + "/") +
    "&show_text=0&autoplay=1&width=560";
}

function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* ================= تحميل المحتوى ================= */
function loadContent() {
  return fetch("content.json", { cache: "no-store" })
    .then(r => (r.ok ? r.json() : null))
    .then(d => { if (d && d.center) CONTENT = Object.assign({}, CONTENT, d); })
    .catch(() => {});
}

function applyText() {
  const c = CONTENT.center, b = CONTENT.booking, a = CONTENT.about || {};
  const set = (id, val) => { const el = document.getElementById(id); if (el && val != null && val !== "") el.textContent = val; };
  set("brandName", c.short);
  set("footName", c.short);
  set("siteAddress", c.address);
  set("bookPrice", b.price);
  set("bookSched", b.schedule);
  set("bookNote", b.note);
  set("quickSched", b.schedule);
  set("quickPrice", b.price);
  set("aboutTitle", a.title);
  set("aboutLead", a.lead);
  set("aboutP1", a.p1);
  set("aboutP2", a.p2);
  set("aboutP3", a.p3);
}

/* ================= فيديوهات ================= */
function videoCard(v, opts) {
  opts = opts || {};
  const reel = v.reel ? String(v.reel).trim() : "";
  const noEmbed = v.noEmbed === true || v.noEmbed === "1" || v.noEmbed === "true";
  const embed = (reel && !noEmbed) ? fbEmbed(reel) : (v.yt && !noEmbed ? "https://www.youtube.com/embed/" + v.yt + "?autoplay=1" : "");
  const href = v.url || (v.yt ? "https://www.youtube.com/watch?v=" + v.yt : "");
  const has = !!(embed || href);

  const el = document.createElement("div");
  el.className = "vcard" + (has ? "" : " soon") + (embed ? " playable" : "") + (opts.vertical ? " vertical" : "");
  el.innerHTML =
    '<div class="vthumb">' + (has ? playIcon : soonIcon) + '</div>' +
    '<div class="vbody"><h3>' + escapeHtml(v.title || "") + '</h3><span>' +
      escapeHtml(noEmbed && href ? "اتفرج عليه على فيسبوك" : (v.meta || "")) + '</span></div>';

  if (embed) {
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    const play = () => {
      if (el.classList.contains("playing")) return;
      el.classList.add("playing");
      const box = el.querySelector(".vthumb");
      const f = document.createElement("iframe");
      f.src = embed;
      f.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share");
      f.setAttribute("allowfullscreen", "");
      f.setAttribute("scrolling", "no");
      f.setAttribute("frameborder", "0");
      f.title = v.title || "video";
      box.innerHTML = "";
      box.appendChild(f);
    };
    el.addEventListener("click", play);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
  } else if (href) {
    el.setAttribute("role", "link");
    el.tabIndex = 0;
    el.addEventListener("click", () => window.open(href, "_blank", "noopener"));
  }
  return el;
}

function renderVideos(id, list, opts) {
  const box = document.getElementById(id);
  if (!box) return;
  box.innerHTML = "";
  (list || []).forEach(v => box.appendChild(videoCard(v, opts)));
}

/* ================= كومنتات ================= */
function initials(name) {
  const parts = String(name).trim().split(/\s+/);
  return (parts[0] || "؟").slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : "");
}

function renderComments(list) {
  const wrap = document.getElementById("wallList");
  const empty = document.getElementById("wallEmpty");
  const count = document.getElementById("wallCount");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!list || !list.length) {
    if (empty) empty.hidden = false;
    if (count) count.textContent = "0 كومنت";
    return;
  }
  if (empty) empty.hidden = true;
  if (count) count.textContent = list.length + " كومنت";
  list.forEach((c, i) => {
    const el = document.createElement("article");
    el.className = "cmt";
    el.style.animationDelay = Math.min(i * 60, 420) + "ms";
    el.innerHTML =
      '<div class="cmt-top">' +
        '<span class="cmt-av">' + escapeHtml(initials(c.name)) + '</span>' +
        '<span class="cmt-name">' + escapeHtml(c.name) + '</span>' +
        (c.grade ? '<span class="cmt-grade">' + escapeHtml(c.grade) + '</span>' : '') +
      '</div>' +
      '<p class="cmt-body">' + escapeHtml(c.text) + '</p>';
    wrap.appendChild(el);
  });
}

function loadComments() {
  fetch("comments.json", { cache: "no-store" })
    .then(r => (r.ok ? r.json() : []))
    .then(d => renderComments(Array.isArray(d) ? d : []))
    .catch(() => renderComments([]));
}

/* ================= init ================= */
function init() {
  applyText();
  renderVideos("videoGrid", CONTENT.videos);
  loadComments();

  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  /* خريطة */
  const q = encodeURIComponent(CONTENT.center.mapsQuery);
  const mapLink = $("#mapLink");
  if (mapLink) mapLink.href = "https://www.google.com/maps/search/?api=1&query=" + q;
  const frame = $("#mapFrame");
  const placeQ = frame && frame.dataset.place ? encodeURIComponent(frame.dataset.place) : q;
  if (frame) frame.src = "https://maps.google.com/maps?q=" + placeQ + "&z=16&hl=ar&output=embed";
  const mf = $("#mapFallbackLink");
  if (mf) mf.href = "https://www.google.com/maps/search/?api=1&query=" + q;

  /* واتساب */
  const generic = "السلام عليكم، عايز أستفسر عن حصص أولى ثانوي — ترم تاني";
  ["#footWa", "#fabWa", "#faqWa"].forEach(sel => {
    const a = $(sel);
    if (a) a.href = (CONTENT.center.waContact || CONTENT.center.wa) ? waLink(generic, CONTENT.center.waContact) : "#booking";
  });

  /* فيسبوك */
  const fbPage = document.getElementById("fbPage");
  const fbLinks = CONTENT.fbLinks || [];
  if (fbPage && fbLinks[0]) fbPage.href = fbLinks[0];
  const fbBox = document.getElementById("fbLinks");
  if (fbBox) {
    fbBox.innerHTML = "";
    fbLinks.forEach((url, i) => {
      const a = document.createElement("a");
      a.className = "fb-btn";
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = fbLinks.length > 1 ? "فيسبوك " + (i + 1) : "فيسبوك";
      fbBox.appendChild(a);
    });
  }

  /* فورم الحجز */
  const form = $("#bookForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#formMsg");
      const name = $("#fName").value.trim();
      const school = $("#fSchool").value.trim();
      const phone = $("#fPhone").value.trim();
      const note = $("#fNote").value.trim();
      const subjects = ($("#fSubjects") || {}).value ? $("#fSubjects").value.trim() : "";

      if (name.length < 3) { msg.className = "form-msg"; msg.textContent = "اكتب اسم الطالب بالكامل."; $("#fName").focus(); return; }
      if (!/^0?1[0-9]{9}$/.test(phone.replace(/[\s-]/g, ""))) { msg.className = "form-msg"; msg.textContent = "رقم الواتساب لازم يبقى 11 رقم ويبدأ بـ 01."; $("#fPhone").focus(); return; }

      const text = [
        "حجز الترم التاني — أولى ثانوي (كل المواد)",
        "الاسم: " + name,
        school ? "المدرسة: " + school : "",
        subjects ? "المواد: " + subjects : "",
        "الواتساب: " + phone,
        note ? "ملاحظات: " + note : ""
      ].filter(Boolean).join("\n");

      if (!CONTENT.center.wa) {
        msg.className = "form-msg";
        msg.textContent = "الحجز بيتفتح قريب — كلمنا على واتساب.";
        return;
      }
      msg.className = "form-msg ok";
      msg.textContent = "بنفتح لك واتساب برسالة الحجز…";
      window.open(waLink(text), "_blank", "noopener");
    });
  }

  /* فورم الكومنت */
  const cform = $("#commentForm");
  if (cform) {
    if (CONTENT.commentsOpen === false) {
      cform.querySelector("button[type=submit]").disabled = true;
      const m = $("#cMsg");
      if (m) { m.className = "form-msg"; m.textContent = "استلام الكومنتات مقفول مؤقتاً."; }
    }
    cform.addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#cMsg");
      const name = $("#cName").value.trim();
      const grade = $("#cGrade").value;
      const text = $("#cText").value.trim();

      if (name.length < 2) { msg.className = "form-msg"; msg.textContent = "اكتب اسمك الأول."; $("#cName").focus(); return; }
      if (text.length < 4) { msg.className = "form-msg"; msg.textContent = "اكتب كومنت أطول شوية."; $("#cText").focus(); return; }

      const body = [
        "كومنت جديد من موقع سنتر نصر",
        "الاسم: " + name,
        grade ? "الصف: " + grade : "",
        "",
        text
      ].filter(Boolean).join("\n");

      if (!CONTENT.center.wa) {
        msg.className = "form-msg";
        msg.textContent = "استلام الكومنتات بيتفتح قريب — كلمنا على واتساب.";
        return;
      }
      msg.className = "form-msg ok";
      msg.textContent = "بنفتح لك واتساب وتبعته لنا، وبعد المراجعة يظهر على الصفحة.";
      window.open(waLink(body), "_blank", "noopener");
    });
  }

  /* قائمة الموبايل */
  const toggle = $("#navToggle"), nav = $("#nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav a").forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  /* شريط تقدم + ظل + أعلى الصفحة + تفعيل اللينك */
  const bar = $("#scrollBar"), head = $(".site-head"), toTop = $("#toTop");
  const navLinks = $$(".nav a[data-nav]");
  const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = p + "%";
    if (head) head.classList.toggle("scrolled", h.scrollTop > 8);
    if (toTop) toTop.classList.toggle("show", h.scrollTop > 500);

    let current = "";
    sections.forEach(sec => { if (sec.getBoundingClientRect().top <= 140) current = "#" + sec.id; });
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ظهور العناصر */
  const revealEls = $$(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => io.observe(el));

    const revealVisible = () => {
      revealEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.1 && r.bottom > -50) {
          el.classList.add("in");
          io.unobserve(el);
        }
      });
    };
    requestAnimationFrame(revealVisible);
    setTimeout(revealVisible, 400);
    window.addEventListener("load", revealVisible);
  }

  /* عدادات */
  const counters = $$("#counters b[data-count]");
  if (counters.length) {
    const run = el => {
      const target = Number(el.dataset.count);
      if (reduce) { el.textContent = target; return; }
      const dur = 1200, t0 = performance.now();
      const step = now => {
        const k = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
      }, { threshold: 0.5 });
      counters.forEach(el => cio.observe(el));
    } else counters.forEach(run);
  }

  /* ميل الكروت */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        card.style.transform = "perspective(700px) rotateX(" + (-dy * 6).toFixed(2) + "deg) rotateY(" + (dx * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* بقعة ضوء */
  const hero = $(".hero-art"), spot = $("#spot");
  if (hero && spot && !reduce) {
    hero.addEventListener("mousemove", e => {
      const r = hero.getBoundingClientRect();
      spot.style.left = (e.clientX - r.left) + "px";
      spot.style.top = (e.clientY - r.top) + "px";
    });
  }

  /* موجة */
  $$(".ripple").forEach(btn => {
    btn.addEventListener("click", e => {
      if (reduce) return;
      const r = btn.getBoundingClientRect();
      const s = document.createElement("span");
      s.className = "rip";
      const size = Math.max(r.width, r.height);
      s.style.width = s.style.height = size + "px";
      s.style.left = (e.clientX - r.left - size / 2) + "px";
      s.style.top = (e.clientY - r.top - size / 2) + "px";
      btn.appendChild(s);
      setTimeout(() => s.remove(), 650);
    });
  });

  /* أسئلة */
  const faq = $("#faqList");
  if (faq) {
    $$("details", faq).forEach(d => {
      d.addEventListener("toggle", () => {
        if (d.open) $$("details", faq).forEach(o => { if (o !== d) o.open = false; });
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadContent().then(init).catch(init);
});

/* ================= إعلان: زر التشغيل ================= */
(function(){
  const v = document.getElementById("adVideo");
  const b = document.getElementById("adPlay");
  if (!v || !b) return;
  const stage = v.closest(".ad-stage");
  const hide = () => { b.classList.add("hide"); if (stage) stage.classList.add("playing"); };
  b.addEventListener("click", () => {
    hide();
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    v.setAttribute("controls", "controls");
  });
  v.addEventListener("play", hide);
})();
