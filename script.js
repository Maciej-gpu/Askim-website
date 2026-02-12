const gate = document.getElementById("gate");
const main = document.getElementById("main");
const ouiBtn = document.getElementById("ouiBtn");
const nonBtn = document.getElementById("nonBtn");
const ouiText = document.getElementById("ouiText");

let noClicks = 0;

const MAX_NO_CLICKS = 6;
const OUI_GROWTH_PER_CLICK = 0.22;
const NON_SHRINK_PER_CLICK = 0.16;
const NON_FADE_PER_CLICK = 0.20;

const messages = [
  "Sûre? 😏",
  "Heel zeker? 🥸",
  "Allez c bon la 😒",
  "Oh 😠",
  "Dernière chance 😍",
  "Je bent zo? 🥲"
];

function updateButtons() {
  const ouiScale = 1 + noClicks * OUI_GROWTH_PER_CLICK;
  ouiBtn.style.transform = `scale(${ouiScale})`;

  const msg = messages[Math.min(noClicks - 1, messages.length - 1)];
  ouiText.textContent = msg || "Oui";

  const nonScale = Math.max(0, 1 - noClicks * NON_SHRINK_PER_CLICK);
  const nonOpacity = Math.max(0, 1 - noClicks * NON_FADE_PER_CLICK);

  nonBtn.style.transform = `scale(${nonScale})`;
  nonBtn.style.opacity = `${nonOpacity}`;

  if (noClicks >= MAX_NO_CLICKS) {
    nonBtn.style.display = "none";
    ouiText.textContent = "Bon… je pense que tu sais déjà la réponse 😇";
  }
}

nonBtn.addEventListener("click", () => {
  noClicks += 1;
  updateButtons();
});

ouiBtn.addEventListener("click", () => {
  gate.style.display = "none";
  main.classList.add("revealed");
});

// Reconsider flying button
const reconsiderBtn = document.getElementById("reconsiderBtn");
let reconsiderClicks = 0;

function flingButton(btn) {
  btn.style.position = "fixed";
  btn.style.zIndex = "9999";

  const rect = btn.getBoundingClientRect();
  const pad = 12;

  const maxX = window.innerWidth - rect.width - pad;
  const maxY = window.innerHeight - rect.height - pad;

  const x = Math.max(pad, Math.random() * maxX);
  const y = Math.max(pad, Math.random() * maxY);

  btn.style.left = `${x}px`;
  btn.style.top = `${y}px`;

  btn.animate(
    [
      { transform: "scale(1) rotate(0deg)" },
      { transform: "scale(1.06) rotate(8deg)" },
      { transform: "scale(1) rotate(0deg)" }
    ],
    { duration: 240, easing: "ease-out" }
  );
}

if (reconsiderBtn) {
  reconsiderBtn.addEventListener("click", () => {
    // Change text
    reconsiderBtn.textContent = "Eh bah non 😁";

    // Small playful pop
    reconsiderBtn.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.08)" },
        { transform: "scale(1)" }
      ],
      { duration: 220, easing: "ease-out" }
    );

    // Disappear after a short delay
    setTimeout(() => {
      reconsiderBtn.animate(
        [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.6)" }],
        { duration: 220, easing: "ease-in" }
      );

      setTimeout(() => {
        reconsiderBtn.style.display = "none";
      }, 200);
    }, 700);
  });
}

// 8 boxes -> show image OR video INSIDE the clicked box (not at the bottom)
const memoryGrid = document.getElementById("memoryGrid");
const memoryH = document.getElementById("memoryH");
const memoryP = document.getElementById("memoryP");

if (memoryGrid) {
  const boxes = Array.from(memoryGrid.querySelectorAll(".memory-box"));
  let activeBtn = null;

  function closeBox(btn) {
    if (!btn) return;

    // stop video if there is one
    const vid = btn.querySelector("video");
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }

    // restore original label (1..8)
    const original = btn.dataset.originalLabel || btn.textContent.trim() || "";
    btn.innerHTML = original;
    btn.classList.remove("is-open");
  }

  function openBox(btn) {
    const imgSrc = btn.dataset.img;
    const videoSrc = btn.dataset.video;

    // save original label once
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = btn.textContent.trim();
    }

    // clear & mark open
    btn.innerHTML = "";
    btn.classList.add("is-open");

    if (videoSrc) {
      const v = document.createElement("video");
      v.className = "memory-media";
      v.src = videoSrc;
      v.controls = true;
      v.playsInline = true;
      v.muted = false; // set true if you want autoplay on mobile
      btn.appendChild(v);

      // try autoplay (may be blocked if not muted)
      v.play().catch(() => { });
      return;
    }

    if (imgSrc) {
      const img = document.createElement("img");
      img.className = "memory-media";
      img.src = imgSrc;
      img.alt = btn.dataset.title || "Souvenir 💗";
      btn.appendChild(img);
      return;
    }

    // fallback if no data-img / data-video
    btn.innerHTML = btn.dataset.originalLabel || "?";
    btn.classList.remove("is-open");
  }

  boxes.forEach((btn) => {
    btn.addEventListener("click", () => {
      const title = btn.dataset.title || "Souvenir 💗";
      const desc = btn.dataset.desc || "";

      // update bottom text (optional)
      if (memoryH) memoryH.textContent = title;
      if (memoryP) memoryP.textContent = desc;

      // toggle behavior
      if (activeBtn === btn) {
        closeBox(btn);
        activeBtn = null;
        return;
      }

      // close previous open box
      closeBox(activeBtn);

      // open this one
      openBox(btn);
      activeBtn = btn;
    });
  });
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-folder-video]");
  if (!btn) return;

  const src = btn.dataset.folderVideo;
  const stack = btn.closest(".folder-stack");
  if (!stack) return;

  const slot = stack.querySelector(".folder-video-slot");
  if (!slot) return;

  const open = btn.classList.toggle("open");

  if (!open) {
    const v = slot.querySelector("video");
    if (v) v.pause();
    slot.innerHTML = "";
    slot.hidden = true;
    return;
  }

  slot.hidden = false;
  slot.innerHTML = `<video src="${src}" controls playsinline></video>`;
});

// ===== #3 Why I love you generator (no reset button) =====
(() => {
  const reasonText = document.getElementById("reasonText");
  const reasonBtn = document.getElementById("reasonBtn");

  if (!reasonText || !reasonBtn) return;

  const reasons = [
    "Parce que tu me fais rire 😌",
    "Parce que t’es magnifique, même quand tu crois que non cherie 😏",
    "Parce que tu rempli mon coeur avec de l'amour 💗",
    "Parce que t'es trop belle chou 🥰",
    "Parce que quand je suis avec toi, je me sens chez moi 🏡",
    "Parce que tu me motives à être meilleur sans rien demander 💪",
    "Parce que je peux être 100% moi avec toi cherie 💞",
    "Parce que t’es ma cherie et que la mienne 😤"
  ];

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  let bag = shuffle([...reasons]);

  function popReason() {
    if (bag.length === 0) bag = shuffle([...reasons]);
    return bag.pop();
  }

  reasonBtn.addEventListener("click", () => {
    reasonText.textContent = popReason();

    reasonText.animate(
      [
        { transform: "translateY(6px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 }
      ],
      { duration: 220, easing: "ease-out" }
    );
  });
})();

// ===== Easter Egg: typing "1605" opens popup + hearts =====
(() => {
  const SECRET = "1605";
  let buffer = "";
  let open = false;

  const overlay = document.getElementById("eggOverlay");
  const closeBtn = document.getElementById("eggClose");
  if (!overlay || !closeBtn) return;

  function spawnHearts(count = 22) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement("div");
      h.className = "egg-heart";
      h.textContent = Math.random() > 0.5 ? "💗" : "💖";
      h.style.left = `${Math.random() * 100}vw`;
      h.style.top = `${60 + Math.random() * 30}vh`;
      h.style.animationDelay = `${Math.random() * 0.25}s`;
      document.body.appendChild(h);
      h.addEventListener("animationend", () => h.remove());
    }
  }

  function openPopup() {
    if (open) return;
    open = true;
    overlay.hidden = false;
    spawnHearts(24);

    overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      easing: "ease-out",
    });
  }

  function closePopup() {
    if (!open) return;
    open = false;
    overlay.hidden = true;
    buffer = ""; // allow re-trigger later
  }

  // Close: button
  closeBtn.addEventListener("click", closePopup);

  // Close: click outside the card
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePopup();
  });

  // Close: ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopup();
  });

  // Trigger only when typing 1605
  document.addEventListener("keydown", (e) => {
    if (open) return;

    // ignore typing inside inputs/textareas
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    if (!/^[0-9]$/.test(e.key)) return;

    buffer += e.key;
    buffer = buffer.slice(-SECRET.length);

    if (buffer === SECRET) openPopup();
  });
})();

const loveSlider = document.getElementById("loveSlider");
const loveProgress = document.getElementById("loveProgress");
const lovePercentage = document.getElementById("lovePercentage");
const heartContainer = document.getElementById("love-heart-container");

if (loveSlider) {
  loveSlider.addEventListener("input", () => {
    const value = loveSlider.value;

    loveProgress.style.width = value + "%";
    lovePercentage.textContent = value + "%";

    if (value == 100) {
      spawnLoveHearts();
    }
  });
}

function spawnLoveHearts() {
  for (let i = 0; i < 20; i++) {
    const heart = document.createElement("div");
    heart.classList.add("love-heart");
    heart.textContent = "💖";

    heart.style.left = Math.random() * 100 + "vw";
    heart.style.bottom = "0px";

    heartContainer.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 2000);
  }
}











