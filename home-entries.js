"use strict";

const archives = { blog: "blog/0", projects: "powerautomate-outlook" };

async function updateHomeEntries() {
  for (const [id, folder] of Object.entries(archives)) {
    const section = document.getElementById(id);
    const heading = section.querySelector("h2");
    const archive = document.createElement("a");
    archive.href = "https://github.com/entropyren/entropyren.github.io/tree/main/" + folder;
    archive.textContent = heading.textContent;
    heading.replaceChildren(archive);
    section.replaceChildren(heading);
  }

  const response = await fetch("latest-home.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("无法加载最新作品目录");
  const entries = await response.json();
  for (const id of Object.keys(archives)) {
    const path = entries[id];
    if (!path) continue;
    const link = document.createElement("a");
    link.href = path.split("/").map(encodeURIComponent).join("/");
    link.textContent = path.split("/").pop().replace(/\.html$/i, "");
    document.getElementById(id).append(link);
  }
}
updateHomeEntries().catch(error => console.warn("首页目录加载失败", error));
