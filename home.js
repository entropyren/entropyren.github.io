"use strict";

const dateElement = document.querySelector("#today");
const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Shanghai", month: "long", day: "numeric"
});
const dayMs = 86400000;
let midnightTimer;
function updateDate() {
  const now = Date.now();
  const beijingMs = now + 8 * 3600000;
  dateElement.textContent = formatter.format(now);
  dateElement.dateTime = new Date(beijingMs).toISOString().slice(0, 10);
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(updateDate, dayMs - beijingMs % dayMs);
}
updateDate();
window.addEventListener("pageshow", updateDate);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateDate();
});

const button = document.querySelector("#record");
const audio = document.querySelector("#audio");
let tracks = [];
let current = 0;

function showState() {
  const playing = !audio.paused && !audio.ended;
  const label = tracks.length ? (playing ? "暂停音乐" : "播放音乐") : "暂无音乐";
  button.disabled = !tracks.length;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", String(playing));
}

function selectTrack() {
  audio.src = "asset/0/music/" + encodeURIComponent(tracks[current]);
}
function play() {
  audio.play().catch(showState);
}

button.addEventListener("click", () => {
  if (audio.paused) play();
  else audio.pause();
});
audio.addEventListener("play", showState);
audio.addEventListener("pause", showState);
audio.addEventListener("ended", () => {
  current = (current + 1) % tracks.length;
  selectTrack();
  play();
});
audio.addEventListener("error", () => {
  tracks.splice(current, 1);
  if (tracks.length) {
    current %= tracks.length;
    selectTrack();
    play();
  }
  showState();
});

async function loadTracks() {
  try {
    const response = await fetch("tracks.json", { cache: "no-cache" });
    if (!response.ok) return;
    const names = await response.json();
    tracks = names.filter(name => typeof name === "string" && /^[^/]+\.mp3$/i.test(name));
    if (tracks.length) selectTrack();
  } catch {
    // A missing playlist leaves the record silent.
  }
  showState();
}
loadTracks();

// Sample the same circular crop shown on the center label.
function updateVinylColor(image) {
  const size = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2,
    side, side, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const groups = new Map();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) > size / 2) continue;
      const i = (y * size + x) * 4;
      const [r, g, b] = pixels.subarray(i, i + 3);
      const key = [r >> 5, g >> 5, b >> 5].join(",");
      const group = groups.get(key) || { count: 0, sum: [0, 0, 0] };
      group.count++;
      group.sum[0] += r;
      group.sum[1] += g;
      group.sum[2] += b;
      groups.set(key, group);
    }
  }
  const dominant = [...groups.values()].sort((a, b) => b.count - a.count)[0];
  const tint = dominant.sum.map(total => Math.round(0.72 * total / dominant.count + 0.28 * 255));
  button.style.setProperty("--vinyl-color", "rgb(" + tint.join(", ") + ")");
}

const labelImage = new Image();
labelImage.onload = () => {
  try {
    updateVinylColor(labelImage);
  } catch (error) {
    // Browsers can disallow pixel sampling when opening local files directly.
    if (error.name !== "SecurityError") throw error;
  }
};
labelImage.src = "asset/0/0.jpg";
