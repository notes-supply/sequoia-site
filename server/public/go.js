const stampOf = (doc) => doc.querySelector('link[rel=stylesheet][href^="/assets/site.css"]')?.getAttribute("href");
const faces = (doc) => doc.querySelector('link[rel=stylesheet][href^="/people/"]');
const APART = /^\/(sign-|manage\/events\/|assets\/|things\/|people\/|sky\/|api\/|internal\/)|\/export$/;
const FRESH = 15000;
const kept = new Map();
const island = (node) => node.nodeType === 1 && node.hasAttribute("data-bw-island");

const allowed = (url) => url.origin === location.origin && !APART.test(url.pathname) && !APART.test(location.pathname);

function load(href) {
  const url = new URL(href);
  url.hash = "";
  const key = url.href;
  const old = kept.get(key);
  if (old && performance.now() - old.at < FRESH) return old.page;
  const page = fetch(key, { headers: { Accept: "text/html" } }).then(async (answer) => {
    if (answer.redirected || !(answer.headers.get("content-type") ?? "").startsWith("text/html")) return null;
    const doc = new DOMParser().parseFromString(await answer.text(), "text/html");
    return stampOf(doc) && stampOf(doc) === stampOf(document) ? doc : null;
  });
  page.catch(() => kept.delete(key));
  kept.set(key, { page, at: performance.now() });
  if (kept.size > 24) kept.delete(kept.keys().next().value);
  return page;
}

function close(node) {
  const all = window.__bwIslands ?? [];
  for (let i = all.length - 1; i >= 0; i--) {
    if (all[i].root && node.contains(all[i].root)) all.splice(i, 1)[0].unmount();
  }
}

function put(old, next) {
  close(old);
  old.replaceWith(next);
}

const alike = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && a.id === b.id && (a.nodeType !== 1 || a.classList[0] === b.classList[0]);

function blend(old, next) {
  if (island(old) || island(next)) {
    const same = ["data-bw-island", "data-bw-props", "data-bw-src"].every((name) => old.getAttribute(name) === next.getAttribute(name));
    if (!same) put(old, next);
    return;
  }
  if (old.nodeType !== 1) {
    if (old.nodeValue !== next.nodeValue) old.nodeValue = next.nodeValue;
    return;
  }
  for (const { name } of [...old.attributes]) if (!next.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of next.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  if (old.nodeName === "INPUT") {
    if (old.type === "checkbox" || old.type === "radio") old.checked = next.defaultChecked;
    else old.value = next.defaultValue;
  }
  const were = [...old.childNodes];
  const are = [...next.childNodes];
  are.forEach((child, i) => {
    if (i >= were.length) old.append(child);
    else if (alike(were[i], child)) blend(were[i], child);
    else put(were[i], child);
  });
  for (const gone of were.slice(are.length)) {
    if (gone.nodeType === 1) close(gone);
    gone.remove();
  }
}

async function dress(doc) {
  const [now, next] = [faces(document), faces(doc)];
  if (!next || now?.getAttribute("href") === next.getAttribute("href")) return () => {};
  const link = document.importNode(next);
  await new Promise((done) => {
    link.onload = link.onerror = done;
    (now ?? document.head.lastChild).after(link);
  });
  return () => now?.remove();
}

async function wake(doc) {
  const src = doc.querySelector('script[src*="blood-boot"]')?.getAttribute("src");
  if (src && document.querySelector("[data-bw-island]:not([data-bw-hydrated])")) (await import(src)).bootAll();
}

function swap(doc) {
  document.title = doc.title;
  for (const query of ["link[rel=canonical]", "meta[name=description]"]) {
    const [now, next] = [document.querySelector(query), doc.querySelector(query)];
    if (now && next) now.replaceWith(document.importNode(next));
  }
  blend(document.body, doc.body);
}

async function go(event, url, tab) {
  const slow = setTimeout(() => document.documentElement.classList.add("going"), 180);
  try {
    const doc = await load(url.href).catch(() => null);
    if (event.signal.aborted) return;
    if (!doc) return void location.replace(url.href);
    const body = doc.cloneNode(true);
    const undress = await dress(body);
    if (event.signal.aborted) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const back = event.navigationType === "traverse";
    const change = () => {
      swap(body);
      if (tab || back) return;
      const mark = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (mark) mark.scrollIntoView({ behavior: "instant" });
      else scrollTo({ top: 0, behavior: "instant" });
    };
    if (tab || back || still || !document.startViewTransition) change();
    else {
      const fade = document.startViewTransition(change);
      fade.ready.catch(() => {});
      fade.finished.catch(() => {});
      await fade.updateCallbackDone;
    }
    undress();
    wake(doc);
  } finally {
    clearTimeout(slow);
    document.documentElement.classList.remove("going");
  }
}

if (window.navigation?.addEventListener) {
  navigation.addEventListener("navigate", (event) => {
    const url = new URL(event.destination.url);
    if (!event.canIntercept || event.hashChange || event.downloadRequest !== null || event.formData || event.navigationType === "reload" || !allowed(url)) return;
    if (event.navigationType === "replace" && url.href === location.href) return;
    const tab = url.pathname === location.pathname;
    event.intercept({
      scroll: tab || event.navigationType !== "traverse" ? "manual" : "after-transition",
      focusReset: tab ? "manual" : "after-transition",
      handler: () => go(event, url, tab),
    });
  });
  const ahead = (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.target || navigator.connection?.saveData) return;
    const url = new URL(link.href);
    if (allowed(url) && url.href.split("#")[0] !== location.href.split("#")[0]) load(url.href).catch(() => {});
    for (const near of link.closest(".whats, .scopes")?.querySelectorAll("a[href]") ?? []) if (near.href !== location.href) load(near.href).catch(() => {});
  };
  for (const kind of ["pointerover", "pointerdown", "focusin"]) document.addEventListener(kind, ahead, { passive: true });
}
