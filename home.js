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
