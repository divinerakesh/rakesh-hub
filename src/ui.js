const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function renderSection(s, photoUrl) {
  const title = s.title
    .map((line, i) => (i === 0 ? esc(line) : `<span class="${s.accent}">${esc(line)}</span>`))
    .join("<br>");
  let body = "";

  if (s.key === "about") {
    body += `<img class="avatar" src="${photoUrl}" alt="Portrait of Rakesh" width="72" height="72">`;
    body += s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    body += `<p class="muted">${esc(s.muted)}</p>`;
    body += `<div class="chips">${s.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`;
    body += `<div class="quote"><span class="mono">${esc(s.philosophy.label)}</span><strong>${esc(s.philosophy.text)}</strong></div>`;
    body += `<button class="ulink" data-go="${s.cta.go}">${esc(s.cta.label)} <span>↗</span></button>`;
  } else if (s.key === "approach") {
    body += `<p class="muted">${esc(s.note)}</p>`;
    body += s.cards
      .map(
        (c) => `<article class="card"><div class="card-top"><span class="mono">${c.n}</span><span class="icon">${esc(c.icon)}</span></div>
        <h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><span class="tag mono">${esc(c.tag)}</span></article>`
      )
      .join("");
  } else if (s.key === "work" || s.key === "achievements") {
    body += `<p class="muted">${esc(s.note)}</p>`;
    body += s.items
      .map(
        (c) => `<article class="card row"><span class="mono idx">${c.n}</span><div><span class="mono accent-text">${esc(c.type)}</span>
        <h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>${c.link ? `<a class="tag mono taglink" href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">${esc(c.status)}</a>` : `<span class="tag mono">${esc(c.status)}</span>`}</div></article>`
      )
      .join("");
  } else if (s.key === "contact") {
    body += `<p>${esc(s.text)}</p>`;
    body += `<a class="btn" href="${esc(s.button.url)}" target="_blank" rel="noopener noreferrer">${esc(s.button.label)} <span>↗</span></a>`;
    body += `<div class="foot">${s.foot.map(([a, b]) => `<div><span class="mono">${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}</div>`;
    body += `<p class="mantra mono">${s.mantra.map(esc).join("<br>")}</p>`;
  }

  return `<div class="pc"><p class="kicker mono">${esc(s.kicker)}</p><h2>${title}</h2>${body}</div>`;
}
