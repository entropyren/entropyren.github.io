"use strict";

// Project 标题：在引号内粘贴完整网址。
const PROJECT_URL = "https://github.com/entropyren/powerautomate-outlook";

// Blog 标题：纯文本备份目录。
const BLOG_URL = "https://github.com/entropyren/entropyren.github.io/tree/main/blog/0";

function setHeadingLink(section, url) {
  const heading = section.querySelector("h2");
  const link = document.createElement("a");
  link.href = url;
  link.textContent = heading.textContent;
  heading.replaceChildren(link);
  section.replaceChildren(heading);
}

function appendLatestWork(section, path) {
  if (!path) return;
  const parts = path.split("/");
  const link = document.createElement("a");
  link.href = parts.map(encodeURIComponent).join("/");
  link.textContent = parts[parts.length - 1].replace(/\.html$/i, "");
  section.append(link);
}

async function updateHomeEntries() {
  const project = document.getElementById("projects");
  const blog = document.getElementById("blog");

  setHeadingLink(project, PROJECT_URL);
  setHeadingLink(blog, BLOG_URL);

  const response = await fetch("latest-home.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("无法加载最新作品目录");

  const entries = await response.json();
  appendLatestWork(project, entries.projects);
  appendLatestWork(blog, entries.blog);
}

updateHomeEntries().catch(error => console.warn("首页目录加载失败", error));