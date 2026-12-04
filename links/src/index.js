// Short links for the Happen Bank demo.
// Each short name sends the visitor on to the long address.
// To add one: add a line below and publish again (see links/README.md).

const SITE = "https://robbiegerber-nu.github.io/happenbankdemo/";
const WIKI = "https://github.com/robbiegerber-nu/happenbankdemo/wiki/";
const REPO = "https://github.com/robbiegerber-nu/happenbankdemo";

export const LINKS = {
  // The dashboard site
  "": SITE,
  "dash": SITE,
  "home": SITE,
  "exec": SITE + "executive.html",
  "executive": SITE + "executive.html",
  "workforce": SITE + "workforce.html",
  "wfm": SITE + "workforce.html",
  "service": SITE + "service.html",
  "selfservice": SITE + "selfservice.html",
  "self-service": SITE + "selfservice.html",
  "quality": SITE + "quality.html",
  "forecast": SITE + "forecast.html",
  "staffing": SITE + "forecast.html",
  "coaching": SITE + "coaching.html",
  "cx": SITE + "cx.html",
  "drivers": SITE + "drivers.html",
  "stability": SITE + "stability.html",
  "personas": SITE + "personas.html",
  "launch": SITE + "launch.html",
  "chat": SITE + "chat.html",
  "ask": SITE + "chat.html",

  // The wiki
  "wiki": WIKI + "Home",
  "goals": WIKI + "0a-Goals-and-Business-Questions",
  "dataset": WIKI + "1a-Building-the-Dataset",
  "discovery": WIKI + "2a-Data-Discovery",
  "pipeline": WIKI + "2b-Data-Quality-Pipeline",
  "design": WIKI + "3a-Dashboard-Design",
  "log": WIKI + "3b-Iteration-Log",
  "ai": WIKI + "3c-AI-Chat",
  "dev": WIKI + "4a-AI-Assisted-Development",
  "lessons": WIKI + "5a-Lessons-Learned",
  "style": WIKI + "Dashboard-Style-Guide",
  "dictionary": WIKI + "Data-Dictionary",
  "kpis": WIKI + "Data-Dictionary-KPI-Definitions",
  "glossary": WIKI + "Glossary",

  // The code
  "code": REPO,
  "github": REPO,
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // "/Wiki/", "/wiki" and "/WIKI" all mean the same link
    const name = url.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
    const target = LINKS[name];
    if (target) {
      // 302, not 301: browsers don't remember it, so a link can be changed later
      return Response.redirect(target, 302);
    }
    const list = Object.keys(LINKS).filter(Boolean)
      .map((k) => `<li><a href="/${k}">/${k}</a></li>`).join("");
    return new Response(
      `<!doctype html><meta charset="utf-8"><title>Link not found</title>` +
      `<body style="font-family:system-ui;max-width:40rem;margin:3rem auto;padding:0 1rem">` +
      `<h1>No link called "/${escapeHtml(name)}"</h1>` +
      `<p><a href="/">Go to the dashboards</a> or pick one of these:</p><ul>${list}</ul>`,
      { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
};

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
