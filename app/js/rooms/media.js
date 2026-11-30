import { h, icon } from "../util.js";
import { patternSvg } from "../core/fingers.js";

function ytSearchUrl(v) {
  const q = [v.title, v.channel].filter(Boolean).join(" ");
  return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
}

function formatDuration(d) {
  if (!d) return "";
  const m = d.match(/^(\d+):(\d+)$/);
  if (m) return Number(m[1]) + " min " + Number(m[2]) + " sec";
  return d;
}

function videoCard(v) {
  const meta = [v.channel, formatDuration(v.duration)].filter(Boolean);
  const url = v.url || "";
  const hasTimestamp = v.timestamp && url;
  const watchUrl = hasTimestamp ? url + (url.includes("?") ? "&" : "?") + "t=" + v.timestamp : url;
  const fallback = h("div", { class: "room-media-fallback" },
    h("span", { class: "room-media-fallback-label small" }, "If the video is unavailable, search:"),
    h("a", { href: ytSearchUrl(v), target: "_blank", rel: "noopener noreferrer", class: "room-media-search small" },
      icon("search"), " Find on YouTube"));
  const card = h("div", { class: "room-media room-media-video" },
    h("div", { class: "room-media-header" },
      h("span", { class: "room-media-icon" }, icon("video")),
      h("span", { class: "room-media-type small" }, "Video reference")),
    h("div", { class: "room-media-body" },
      h("b", { class: "room-media-title" }, v.title || "Video"),
      meta.length ? h("span", { class: "room-media-meta small muted" }, meta.join(" - ")) : null,
      v.note ? h("p", { class: "room-media-note small" }, v.note) : null,
      hasTimestamp ? h("span", { class: "room-media-ts small muted" }, "Jump to " + v.timestamp) : null),
    h("div", { class: "room-media-actions" },
      url ? h("a", { href: watchUrl, target: "_blank", rel: "noopener noreferrer", class: "btn small" },
        icon("external"), " Watch") : null),
    fallback);
  return card;
}

function imageCard(img) {
  const el = h("figure", { class: "room-media room-media-image" });
  const imgEl = h("img", {
    src: img.src, alt: img.alt || "", class: "room-img", loading: "lazy",
    onerror: function () {
      this.hidden = true;
      el.querySelector(".room-media-alt").hidden = false;
    }
  });
  const alt = h("div", { class: "room-media-alt", hidden: true },
    h("span", { class: "room-media-icon" }, icon("image")),
    h("span", null, img.alt || "Image could not be loaded"),
    img.credit ? h("span", { class: "small muted" }, "Source: " + img.credit) : null);
  el.append(imgEl, alt);
  if (img.caption || img.credit) {
    el.appendChild(h("figcaption", { class: "room-media-caption small muted" },
      img.caption || "", img.credit ? " (" + img.credit + ")" : ""));
  }
  return el;
}

function diagramCard(d) {
  if (d.component === "fingering" && d.props && d.props.pattern) {
    const svg = patternSvg(d.props.pattern);
    if (svg) {
      const wrap = h("figure", { class: "room-media room-media-diagram" }, svg);
      if (d.caption) wrap.appendChild(h("figcaption", { class: "room-media-caption small muted" }, d.caption));
      return wrap;
    }
  }
  const el = h("div", { class: "room-media room-media-diagram" });
  if (d.caption) el.appendChild(h("p", { class: "room-media-caption small muted" }, d.caption));
  return el;
}

export function renderMedia(block) {
  if (block.type === "video") return videoCard(block);
  if (block.type === "image") return imageCard(block);
  if (block.type === "diagram") return diagramCard(block);
  return h("span");
}
