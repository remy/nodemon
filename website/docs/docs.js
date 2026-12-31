// Behaviour for the nodemon docs pages (built by website/build-docs.js):
// 1. sidebar section toggles with expand all / collapse all
// 2. client-side search, loading search-index.json on first use

(function () {
  const nav = document.querySelector('.docs-nav');
  if (!nav) return;

  const KEY = 'nodemon-docs-nav';
  const toggles = [...nav.querySelectorAll('.docs-nav-toggle')];
  const tools = nav.querySelector('.docs-nav-tools');

  const store = {
    get() {
      try {
        return localStorage.getItem(KEY);
      } catch (e) {
        return null;
      }
    },
    set(value) {
      try {
        if (value) localStorage.setItem(KEY, value);
        else localStorage.removeItem(KEY);
      } catch (e) {}
    },
  };

  function setOpen(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }

  toggles.forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      setOpen(button, button.getAttribute('aria-expanded') !== 'true');
      store.set(null); // a manual toggle goes back to the default next page
    });
  });

  if (tools && toggles.length) {
    tools.hidden = false;
    tools.addEventListener('click', (e) => {
      const mode = e.target.closest('[data-expand]')?.dataset.expand;
      if (!mode) return;
      toggles.forEach((button) => setOpen(button, mode === 'all'));
      store.set(mode); // remembered across pages for this viewer
    });
  }

  // apply a remembered expand all / collapse all
  const saved = store.get();
  if (saved === 'all' || saved === 'none') {
    toggles.forEach((button) => setOpen(button, saved === 'all'));
  }
})();

(function () {
  const root = document.querySelector('.docs-search');
  if (!root) return;

  const input = root.querySelector('input');
  const list = root.querySelector('[role="listbox"]');
  const MAX = 8;
  let index = null;
  let loading = null;
  let results = [];
  let active = -1;

  root.hidden = false;

  function load() {
    if (!loading) {
      loading = fetch('search-index.json')
        .then((res) => res.json())
        .then((data) => {
          index = data.map((e) => ({
            ...e,
            hl: e.h.toLowerCase(),
            pl: e.p.toLowerCase(),
            tl: e.t.toLowerCase(),
          }));
        })
        .catch(() => {
          loading = null;
        });
    }
    return loading;
  }

  const escape = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const STOP = new Set(
    'a an and are as at be by can do does for from how i in is it my of on or the to use when why with'.split(' ')
  );

  function terms(q) {
    const all = q
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const useful = all.filter((w) => !STOP.has(w));
    return useful.length ? useful : all;
  }

  const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // short terms only match at the start of a word, so "rs" doesn't match "workers"
  const termSource = (w) => (w.length <= 3 && /^\w/.test(w) ? '\\b' : '') + reEscape(w);

  function count(hay, w) {
    const m = hay.match(new RegExp(termSource(w), 'g'));
    return m ? Math.min(m.length, 5) : 0;
  }

  const has = (hay, w) => new RegExp(termSource(w)).test(hay);
  const wordStart = (hay, w) => new RegExp((/^\w/.test(w) ? '\\b' : '') + reEscape(w)).test(hay);

  function score(entry, words, phrase) {
    let total = 0;
    for (const w of words) {
      let s = 0;
      if (has(entry.hl, w)) s += wordStart(entry.hl, w) ? 15 : 8;
      if (has(entry.pl, w)) s += 3;
      s += count(entry.tl, w);
      if (!s) return 0; // every word must match somewhere
      total += s;
    }
    if (words.length > 1) {
      if (entry.hl.includes(phrase)) total += 20;
      if (entry.tl.includes(phrase)) total += 5;
    }
    return total;
  }

  function snippet(text, words) {
    const lower = text.toLowerCase();
    let at = -1;
    for (const w of words) {
      const i = lower.search(new RegExp(termSource(w)));
      if (i !== -1 && (at === -1 || i < at)) at = i;
    }
    let start = Math.max(0, at - 50);
    if (start > 0) {
      const space = text.indexOf(' ', start);
      if (space !== -1 && space < at) start = space + 1;
    }
    let out = text.slice(start, start + 150);
    if (start > 0) out = '…' + out;
    if (start + 150 < text.length) out += '…';
    return highlight(out, words);
  }

  function highlight(text, words) {
    const pattern = words
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(termSource)
      .join('|');
    if (!pattern) return escape(text);
    const re = new RegExp('(' + pattern + ')', 'gi');
    return text
      .split(re)
      .map((part, i) => (i % 2 ? '<mark>' + escape(part) + '</mark>' : escape(part)))
      .join('');
  }

  function search(q) {
    const words = terms(q);
    if (!words.length || !index) return [];
    const phrase = words.join(' ');
    return index
      .map((e) => ({ e, s: score(e, words, phrase) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, MAX)
      .map((r) => ({ ...r.e, words }));
  }

  function render() {
    const q = input.value.trim();
    results = search(q);
    active = results.length ? 0 : -1;

    if (!q) {
      close();
      return;
    }

    if (!results.length) {
      list.innerHTML = index
        ? '<li class="empty" role="presentation">No results for “' + escape(q) + '”</li>'
        : '<li class="empty" role="presentation">Loading…</li>';
    } else {
      list.innerHTML = results
        .map((r, i) => {
          const title = r.h === r.p ? highlight(r.h, r.words) : escape(r.p) + ' › ' + highlight(r.h, r.words);
          return (
            '<li role="option" id="docs-search-result-' + i + '" aria-selected="false">' +
            '<a href="' + r.u + '" tabindex="-1"><strong>' + title + '</strong>' +
            (r.t ? '<span>' + snippet(r.t, r.words) + '</span>' : '') +
            '</a></li>'
          );
        })
        .join('');
    }
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    select(active);
  }

  function select(i) {
    const items = list.querySelectorAll('[role="option"]');
    items.forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    active = i;
    if (i >= 0 && items[i]) {
      input.setAttribute('aria-activedescendant', items[i].id);
      items[i].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function close() {
    list.hidden = true;
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function go(i) {
    const r = results[i];
    if (!r) return;
    close();
    input.blur();
    location.href = r.u;
  }

  input.addEventListener('focus', () => {
    load().then(() => input.value.trim() && render());
  });

  input.addEventListener('input', () => {
    if (index) render();
    else load().then(render);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      select((active + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      select((active - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      go(active);
    } else if (e.key === 'Escape') {
      if (input.value) input.value = '';
      close();
    }
  });

  list.addEventListener('mousedown', (e) => {
    // keep focus on the input so blur doesn't close the list before the click lands
    if (e.target.closest('a')) e.preventDefault();
  });

  list.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    go(Number(a.parentNode.id.replace('docs-search-result-', '')));
  });

  input.addEventListener('blur', () => {
    setTimeout(() => {
      if (document.activeElement !== input) close();
    }, 100);
  });

  // "/" focuses search from anywhere on the page
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    e.preventDefault();
    input.focus();
    input.select();
  });
})();
