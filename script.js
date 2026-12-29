
"use strict";

/* =========================================
   OASIS OF LOVE COMMUNITY CHURCH
   NEW YEAR 2027
   Designed by Ken Sarowiwa
========================================= */

const $ = id => document.getElementById(id);

const targetDate = new Date("2027-01-01T00:00:00+03:00").getTime();
const startDate = new Date("2026-01-01T00:00:00+03:00").getTime();

const STORAGE_KEY = "oasisOfLoveNewYear2027Greetings";

let celebrationStarted = false;
let fireworksRunning = false;
let confettiRunning = false;

const fireworksCanvas = $("fireworks");
const confettiCanvas = $("confetti");

const fw = fireworksCanvas.getContext("2d");
const cf = confettiCanvas.getContext("2d");

let fireworks = [];
let confetti = [];
let fireworksFrame = null;
let confettiFrame = null;

/* =========================================
   TOAST NOTIFICATIONS
========================================= */

function showToast(message) {
    let toast = $("siteToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "siteToast";
        toast.style.cssText = `
            position:fixed;
            bottom:25px;
            left:50%;
            transform:translateX(-50%);
            background:#f7c75b;
            color:#07152b;
            padding:13px 22px;
            border-radius:30px;
            font-weight:700;
            z-index:99999;
            box-shadow:0 5px 25px #0005;
            text-align:center;
            width:max-content;
            max-width:90%;
        `;
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

/* =========================================
   KENYA CLOCK
========================================= */

function updateKenyaClock() {
    const clock = $("kenyaClock");

    if (!clock) return;

    clock.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(new Date());
}

/* =========================================
   COUNTDOWN
========================================= */

function updateCountdown() {
    const remaining = targetDate - Date.now();

    if (remaining <= 0) {
        ["days", "hours", "minutes", "seconds"].forEach(id => {
            if ($(id)) $(id).textContent = "00";
        });

        if ($("countdown")) {
            $("countdown").style.display = "none";
        }

        if ($("celebrationMessage")) {
            $("celebrationMessage").style.display = "block";
        }

        if ($("progressPercent")) {
            $("progressPercent").textContent = "100%";
        }

        if ($("progressFill")) {
            $("progressFill").style.width = "100%";
        }

        if (!celebrationStarted) {
            celebrationStarted = true;

            launchFireworks();
            launchConfetti();

            showToast("🎉 Happy New Year 2027!");
        }

        return;
    }

    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    const values = {
        days: String(days).padStart(3, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0")
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = $(id);

        if (element && element.textContent !== value) {
            element.textContent = value;
        }
    });

    const progress = Math.min(
        100,
        Math.max(0, ((Date.now() - startDate) / (targetDate - startDate)) * 100)
    );

    if ($("progressPercent")) {
        $("progressPercent").textContent = progress.toFixed(1) + "%";
    }

    if ($("progressFill")) {
        $("progressFill").style.width = progress + "%";
    }
}

/* =========================================
   CANVAS RESIZING
========================================= */

function resizeCanvases() {
    [fireworksCanvas, confettiCanvas].forEach(canvas => {
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";

        const context = canvas.getContext("2d");
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
}

window.addEventListener("resize", resizeCanvases);
resizeCanvases();

/* =========================================
   FIREWORKS
========================================= */

function createBurst(x, y) {
    const colors = [
        "#f8df9a",
        "#e8bd65",
        "#ffffff",
        "#9dc8ff",
        "#f5a9b8",
        "#ff8c42"
    ];

    const amount = 75;

    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 5;

        fireworks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 65 + Math.random() * 30,
            maxLife: 95,
            size: 1.5 + Math.random() * 2.5,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function animateFireworks() {
    fw.clearRect(0, 0, window.innerWidth, window.innerHeight);

    fireworks = fireworks.filter(p => p.life > 0);

    fireworks.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.992;
        p.life--;

        fw.globalAlpha = Math.max(0, p.life / p.maxLife);
        fw.fillStyle = p.color;

        fw.beginPath();
        fw.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fw.fill();
    });

    fw.globalAlpha = 1;

    if (fireworksRunning && Math.random() < 0.045) {
        createBurst(
            Math.random() * window.innerWidth,
            Math.random() * window.innerHeight * 0.55
        );
    }

    if (fireworksRunning || fireworks.length > 0) {
        fireworksFrame = requestAnimationFrame(animateFireworks);
    } else {
        fw.clearRect(0, 0, window.innerWidth, window.innerHeight);
        fireworksFrame = null;
    }
}

function launchFireworks() {
    fireworksRunning = true;

    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createBurst(
                window.innerWidth * (0.15 + Math.random() * 0.7),
                window.innerHeight * (0.15 + Math.random() * 0.4)
            );
        }, i * 350);
    }

    if (!fireworksFrame) animateFireworks();

    clearTimeout(launchFireworks.timer);

    launchFireworks.timer = setTimeout(() => {
        fireworksRunning = false;
    }, 12000);
}

/* =========================================
   CONFETTI
========================================= */

function createConfetti() {
    const colors = [
        "#f8d36b",
        "#ffffff",
        "#ff6b81",
        "#62d5ff",
        "#8ee39a"
    ];

    for (let i = 0; i < 180; i++) {
        confetti.push({
            x: Math.random() * window.innerWidth,
            y: -Math.random() * window.innerHeight,
            size: 4 + Math.random() * 7,
            speed: 2 + Math.random() * 4,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 8 - 4,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function animateConfetti() {
    cf.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confetti.forEach(p => {
        p.y += p.speed;
        p.rotation += p.rotationSpeed;

        cf.save();
        cf.translate(p.x, p.y);
        cf.rotate(p.rotation * Math.PI / 180);
        cf.fillStyle = p.color;
        cf.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        cf.restore();
    });

    confetti = confetti.filter(p => p.y < window.innerHeight + 30);

    if (confettiRunning && confetti.length < 50) {
        createConfetti();
    }

    if (confettiRunning || confetti.length > 0) {
        confettiFrame = requestAnimationFrame(animateConfetti);
    } else {
        cf.clearRect(0, 0, window.innerWidth, window.innerHeight);
        confettiFrame = null;
    }
}

function launchConfetti() {
    confettiRunning = true;
    createConfetti();

    if (!confettiFrame) animateConfetti();

    clearTimeout(launchConfetti.timer);

    launchConfetti.timer = setTimeout(() => {
        confettiRunning = false;
    }, 10000);
}

/* =========================================
   CELEBRATION BUTTONS
========================================= */

$("launchBtn")?.addEventListener("click", () => {
    launchFireworks();
});

$("confettiBtn")?.addEventListener("click", () => {
    launchConfetti();
});

$("celebrateNowBtn")?.addEventListener("click", () => {
    launchFireworks();
    launchConfetti();
    playMusic();
    showToast("🎊 Welcome to a Year of New Beginnings!");
});

/* =========================================
   BACKGROUND MUSIC
========================================= */

const backgroundMusic = $("backgroundMusic");

async function playMusic() {
    if (!backgroundMusic) {
        showToast("Music file was not found.");
        return;
    }

    try {
        await backgroundMusic.play();

        $("musicBtn").textContent = "⏸ Pause Music";
    } catch (error) {
        showToast("Unable to play music. Check music.mp3.");
    }
}

function pauseMusic() {
    if (!backgroundMusic) return;

    backgroundMusic.pause();

    $("musicBtn").textContent = "▶ Play Music";
}

$("musicBtn")?.addEventListener("click", () => {
    if (!backgroundMusic) return;

    if (backgroundMusic.paused) {
        playMusic();
    } else {
        pauseMusic();
    }
});

/* =========================================
   FULLSCREEN
========================================= */

$("fullscreenBtn")?.addEventListener("click", async () => {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
            $("fullscreenBtn").textContent = "⛶ Exit Full Screen";
        } else {
            await document.exitFullscreen();
            $("fullscreenBtn").textContent = "⛶ Full Screen";
        }
    } catch {
        showToast("Fullscreen is not supported by this browser.");
    }
});

document.addEventListener("fullscreenchange", () => {
    if ($("fullscreenBtn")) {
        $("fullscreenBtn").textContent =
            document.fullscreenElement ? "⛶ Exit Full Screen" : "⛶ Full Screen";
    }
});

/* =========================================
   SHARING
========================================= */

const churchGreeting =
    "Welcome to 2027! A Year of New Beginnings. " +
    "Oasis of Love Community Church, Asumbi — Endtime Revival Ministry. " +
    "Isaiah 43:19.";

async function shareText(text) {
    try {
        if (navigator.share) {
            await navigator.share({
                title: "Welcome to 2027",
                text,
                url: location.href
            });
        } else {
            await navigator.clipboard.writeText(text + "\n\n" + location.href);
            showToast("Greeting copied. Share it with your friends!");
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            showToast("Unable to share. Please copy your greeting.");
        }
    }
}

function shareWhatsApp(text) {
    const url = "https://wa.me/?text=" +
        encodeURIComponent(text + "\n\n" + location.href);

    window.open(url, "_blank", "noopener,noreferrer");
}

$("shareBtn")?.addEventListener("click", () => {
    shareText(churchGreeting);
});

$("whatsappBtn")?.addEventListener("click", () => {
    const text = $("greetingText")?.textContent || churchGreeting;
    shareWhatsApp(text);
});

/* =========================================
   GREETING GENERATOR
========================================= */

const greetingMessages = {
    success: "May 2027 bring you success, achievement and the courage to accomplish your dreams. May every effort bear good fruit.",

    love: "May your 2027 be filled with love, happiness, kindness and beautiful moments with the people who matter most.",

    peace: "May God's peace, grace and blessings follow you throughout 2027. May your home be filled with joy and your heart with hope.",

    hope: "May 2027 open new doors, bring fresh opportunities and give you the strength to embrace every new beginning."
};

$("greetingType")?.addEventListener("change", () => {
    const custom = $("greetingType").value === "custom";

    $("customMessage").hidden = !custom;
});

function getGreetings() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        return [];
    }
}

function saveGreeting(name, message) {
    const greetings = getGreetings();

    greetings.push({
        name,
        message,
        date: new Date().toISOString()
    });

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(greetings));
        renderGreetings();
        return true;
    } catch {
        showToast("Unable to save greeting on this device.");
        return false;
    }
}

$("generateBtn")?.addEventListener("click", () => {
    const name = $("visitorName").value.trim();
    const type = $("greetingType").value;

    let message = type === "custom"
        ? $("customMessage").value.trim()
        : greetingMessages[type];

    if (!name) {
        showToast("Please enter your name first.");
        $("visitorName").focus();
        return;
    }

    if (!message) {
        showToast("Please write your personal greeting.");
        $("customMessage").focus();
        return;
    }

    $("greetingTitle").textContent = "Happy New Year 2027!";
    $("greetingText").textContent =
        "Dear friends and family, " + message +
        " May the Lord guide us into a wonderful new year. " +
        "Isaiah 43:19.";

    $("greetingSignature").textContent = "With love, " + name;

    $("generatedMessage").hidden = false;

    const fullMessage =
        "HAPPY NEW YEAR 2027!\n\n" +
        message +
        "\n\nWith love, " + name +
        "\n\nOasis of Love Community Church, Asumbi.";

    $("generatedMessage").dataset.fullMessage = fullMessage;

    saveGreeting(name, message);

    showToast("Your New Year greeting is ready!");
});

/* =========================================
   COPY GREETING
========================================= */

$("copyGreetingBtn")?.addEventListener("click", async () => {
    const text = $("generatedMessage").dataset.fullMessage;

    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
        showToast("Greeting copied successfully!");
    } catch {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();

        showToast("Greeting copied!");
    }
});

/* =========================================
   COMMUNITY WISHES
========================================= */

function renderGreetings() {
    const wall = $("greetingWall");

    if (!wall) return;

    const greetings = getGreetings();

    wall.innerHTML = "";

    if (!greetings.length) {
        wall.innerHTML =
            '<div class="empty-wall">✨ Your greeting wall is waiting for its first message.</div>';
        return;
    }

    greetings.slice().reverse().forEach(item => {
        const card = document.createElement("article");
        card.className = "greeting-item";

        const author = document.createElement("strong");
        author.textContent = "✨ " + item.name;

        const message = document.createElement("p");
        message.textContent = item.message;

        const date = document.createElement("small");
        date.textContent = item.date
            ? new Date(item.date).toLocaleDateString("en-KE")
            : "";

        card.append(author, message, date);
        wall.appendChild(card);
    });
}

$("clearGreetingsBtn")?.addEventListener("click", () => {
    if (!getGreetings().length) {
        showToast("There are no saved greetings.");
        return;
    }

    if (confirm("Are you sure you want to clear all saved greetings?")) {
        localStorage.removeItem(STORAGE_KEY);
        renderGreetings();
        showToast("Your saved greetings have been cleared.");
    }
});

/* =========================================
   MOBILE NAVIGATION
========================================= */

$("menuBtn")?.addEventListener("click", () => {
    const nav = document.querySelector(".navbar nav");

    if (!nav) return;

    nav.classList.toggle("active");

    $("menuBtn").textContent =
        nav.classList.contains("active") ? "✕" : "☰";
});

document.querySelectorAll(".navbar nav a").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelector(".navbar nav")?.classList.remove("active");

        if ($("menuBtn")) $("menuBtn").textContent = "☰";
    });
});

/* =========================================
   INITIALIZE WEBSITE
========================================= */

renderGreetings();

updateCountdown();
updateKenyaClock();

setInterval(updateCountdown, 1000);
setInterval(updateKenyaClock, 1000);

// If the page is opened after midnight on New Year's Day,
// show the celebration immediately.
if (Date.now() >= targetDate) {
    updateCountdown();
}

console.log("Oasis of Love Community Church — New Year 2027 loaded successfully.");
