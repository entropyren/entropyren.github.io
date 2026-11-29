"use strict";

async function updateHomeEntries() {
  const response = await fetch("home-entries.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("无法读取首页目录");
  const paths = await response.json();
  for (const folder of ["projects", "blog"]) {
    const section = document.getElementById(folder);
    const heading = section.querySelector("h2");
    const links = [];
    for (const path of paths) {
      const match = /^\/(projects|blog)\/([^/]+)\.html$/i.exec(path);
      if (!match || match[1] !== folder) continue;
      const link = document.createElement("a");
      link.href = folder + "/" + encodeURIComponent(match[2] + path.slice(-5));
      link.textContent = match[2];
      link.style.display = "block";
      links.push(link);
    }
    const title = heading.textContent;
    if (links.length) {
      const first = document.createElement("a");
      first.href = links[0].href;
      first.textContent = title;
      heading.replaceChildren(first);
    } else {
      heading.textContent = title;
    }
    section.replaceChildren(heading, ...links);
  }
}
updateHomeEntries().catch(error => console.warn("首页目录加载失败", error));
