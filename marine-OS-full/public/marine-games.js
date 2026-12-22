(() => {
  'use strict';
  const root = document.getElementById('marineGameCenterRoot');
  if (!root) return;

  const GAME_ORIGIN = 'https://marine-os-player-limsgames.vercel.app';
  // Never run third-party games on the same origin as the desktop.
  if (location.origin === GAME_ORIGIN) {
    location.replace('https://marine-os-main.vercel.app/');
    return;
  }
  const GAME_ROOT = GAME_ORIGIN + '/game-content/';
  const GN_SOURCE = 'https://github.com/gn-math';
  const GN_HTML_SOURCE = 'https://github.com/gn-math/html';
  const SERAPH_SOURCE = 'https://github.com/a456pur/seraph';
  const GN_SITE = 'https://gn-math.github.io/';
  const GN_CDN = 'https://cdn.jsdelivr.net/gh/gn-math/covers@main/';
  const SERAPH_CDN = 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/images/thumbnails/';
  const VIRTUAL_OVERSCAN_ROWS = 1;
  const gameWindow = root.closest('.os-window');
  const lockScreen = document.getElementById('lockScreen');
  const FRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-pointer-lock';
  const safeText = value => String(value == null ? '' : value).trim();
  const state = { section: 'all', query: '', sort: 'featured', genre: 'all', gn: [], seraph: [], gnStatus: 'idle', seraphStatus: 'idle' };

  const style = document.createElement('style');
  style.textContent =
    '@media(min-width:761px){#gamingWindow:not(.maximized):not(.marine-snapped){width:min(1100px,96vw);height:min(760px,calc(100dvh - 140px));max-height:calc(100dvh - 114px)!important;left:max(2vw,calc(50vw - 550px));top:clamp(36px,calc(50vh - 410px),7vh)}}' +
    '#marineGameCenterRoot{flex:1 1 0px;contain:size;min-height:0;color:#ecf3ef;font-family:Inter,Segoe UI,system-ui,sans-serif;--mgc-accent:var(--pref-accent,#7acbb6);--mgc-radius:var(--pref-window-radius,14px)}' +
    '.mgc-shell{height:100%;min-height:0;display:flex;flex-direction:column;background:#0b1213}' +
    '.mgc-header{flex:none;padding:18px clamp(14px,2.5vw,28px) 15px;background:#10191a;border-bottom:1px solid rgba(207,225,218,.09)}' +
    '.mgc-titleline{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:15px}' +
    '.mgc-titleblock{display:flex;align-items:baseline;gap:12px;min-width:0}' +
    '.mgc-titleblock h2{margin:0;color:#f4f6f3;font-size:26px;line-height:1.1;font-weight:650;letter-spacing:-.04em}' +
    '.mgc-total{color:#9caeaa;font-size:12px;white-space:nowrap}' +
    '.mgc-search{height:42px;display:flex;align-items:center;gap:10px;min-width:min(360px,42vw);max-width:440px;flex:1;padding:0 14px;border:1px solid rgba(191,211,205,.12);border-radius:12px;background:#0b1112;color:#9aaca8}' +
    '.mgc-search:focus-within{border-color:var(--mgc-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--mgc-accent) 14%,transparent)}' +
    '.mgc-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#eff5f1;font:inherit;font-size:13px}' +
    '.mgc-search input::placeholder{color:#73837f}' +
    '.mgc-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px}' +
    '.mgc-tabs{display:flex;align-items:center;gap:5px;padding:4px;border:1px solid rgba(191,211,205,.1);border-radius:12px;background:#0b1112}' +
    '.mgc-tab{height:34px;padding:0 14px;border:0;border-radius:9px;background:transparent;color:#9eafab;font:600 12px Inter,Segoe UI,system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s}' +
    '.mgc-tab:hover{color:#f3f7f4;background:rgba(255,255,255,.05)}.mgc-tab.active{background:color-mix(in srgb,var(--mgc-accent) 20%,#182321);color:#f4fbf7}' +
    '.mgc-filters{display:flex;justify-content:flex-end;gap:8px;min-width:0}' +
    '.mgc-select{height:38px;min-width:128px;padding:0 11px;border:1px solid rgba(191,211,205,.12);border-radius:10px;background:#10191a;color:#d8e3df;font:500 12px Inter,Segoe UI,system-ui,sans-serif;outline:0}' +
    '.mgc-select:focus{border-color:var(--mgc-accent)}.mgc-select[hidden]{display:none}' +
    '.mgc-scroll{flex:1 1 0px;position:relative;min-height:0;overflow-anchor:none;scrollbar-gutter:stable;overflow-y:auto;overflow-x:hidden;padding:16px clamp(14px,2.5vw,28px) 30px;scrollbar-color:rgba(191,211,205,.24) transparent;overscroll-behavior:contain}' +
    '.mgc-listline{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 1px 13px;color:#91a39e;font-size:11px}' +
    '.mgc-listline strong{color:#e4ece8;font-size:12px;font-weight:600}' +
    '.mgc-grid{--caption-height:56px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}' +
    '.mgc-card{min-width:0;padding:0;overflow:hidden;display:flex;flex-direction:column;text-align:left;border:1px solid rgba(200,218,212,.09);border-radius:14px;background:#121b1c;color:inherit;cursor:pointer;transition:transform .16s,border-color .16s,box-shadow .16s}' +
    '.mgc-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--mgc-accent) 60%,transparent);box-shadow:0 10px 24px rgba(0,0,0,.28)}' +
    '.mgc-card:focus-visible,.mgc-tab:focus-visible,.mgc-more:focus-visible{outline:2px solid var(--mgc-accent);outline-offset:2px}' +
    '.mgc-image-wrap{display:block;position:relative;aspect-ratio:1/1;width:100%;overflow:hidden;background:#182322}' +
    '.mgc-cover{display:block;width:100%;height:100%;object-fit:cover;transition:transform .25s ease}' +
    '.mgc-card:hover .mgc-cover{transform:scale(1.035)}' +
    '.mgc-cover-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#213938,#10191a);color:color-mix(in srgb,var(--mgc-accent) 70%,white);font-size:36px}' +
    '.mgc-card-meta{flex:none;height:var(--caption-height);min-width:0;padding:10px 11px 11px;display:flex;align-items:flex-start;justify-content:space-between;gap:8px}' +
    '.mgc-card-copy{min-width:0}.mgc-name{display:block;overflow:hidden;color:#edf3ef;font-size:12px;line-height:1.35;font-weight:620;text-overflow:ellipsis;white-space:nowrap}' +
    '.mgc-provider{display:block;margin-top:4px;color:#859792;font-size:10px;line-height:1.3}' +
    '.mgc-play{flex:none;margin-top:1px;color:#91a39e;font-size:11px;transition:color .15s}.mgc-card:hover .mgc-play{color:var(--mgc-accent)}' +
    '.mgc-empty{grid-column:1/-1;padding:38px 18px;text-align:center;border:1px dashed rgba(191,211,205,.18);border-radius:14px;background:rgba(17,29,29,.62);color:#aebcb7}' +
    '.mgc-empty strong{display:block;margin-bottom:6px;color:#edf3ef;font-size:15px}.mgc-empty p{margin:0;font-size:12px;line-height:1.5}' +
    '.mgc-more{grid-column:1/-1;justify-self:center;margin:10px auto 6px;padding:9px 14px;border:1px solid rgba(191,211,205,.16);border-radius:10px;background:#152020;color:#dbe5e0;font:600 12px Inter,Segoe UI,system-ui,sans-serif;cursor:pointer}' +
    '.mgc-end{grid-column:1/-1;padding:16px 0 4px;text-align:center;color:#788984;font-size:11px}' +
    '.mgc-credit{padding:10px 20px;border-top:1px solid rgba(207,225,218,.08);color:#788984;font-size:10px;text-align:center}' +
    '.mgc-credit a{color:var(--mgc-accent);text-decoration:none}.mgc-credit a:hover{text-decoration:underline}' +
    'body.prefs-light #marineGameCenterRoot{color:#253532}body.prefs-light .mgc-shell{background:#f2f5f2}body.prefs-light .mgc-header{background:#f8faf8;border-color:rgba(26,55,48,.12)}' +
    'body.prefs-light .mgc-titleblock h2,body.prefs-light .mgc-name,body.prefs-light .mgc-listline strong{color:#243531}body.prefs-light .mgc-total,body.prefs-light .mgc-provider,body.prefs-light .mgc-listline{color:#657872}' +
    'body.prefs-light .mgc-search,body.prefs-light .mgc-tabs,body.prefs-light .mgc-select{background:#fff;border-color:rgba(26,55,48,.14);color:#31433e}body.prefs-light .mgc-search input{color:#243531}' +
    'body.prefs-light .mgc-card{background:#fff;border-color:rgba(26,55,48,.13)}body.prefs-light .mgc-name{color:#253532}body.prefs-light .mgc-tab{color:#5b6e68}body.prefs-light .mgc-tab.active{background:#e4f2ed;color:#17493c}' +
    '@media(max-width:1050px){.mgc-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.mgc-toolbar{align-items:flex-start;flex-wrap:wrap}.mgc-filters{margin-left:auto;flex:1}.mgc-search{min-width:230px}}' +
    '@media(max-width:700px){.mgc-header{padding:13px}.mgc-titleline{align-items:flex-start;flex-direction:column;gap:10px;margin-bottom:12px}.mgc-search{width:100%;max-width:none;min-width:0;flex:none}.mgc-toolbar{display:grid;grid-template-columns:1fr;gap:9px}.mgc-tabs{width:max-content;max-width:100%;overflow:auto}.mgc-filters{display:grid;grid-template-columns:1fr 1fr;width:100%;margin:0}.mgc-select{min-width:0;width:100%}.mgc-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.mgc-scroll{padding:12px 13px 24px}}' +
    '@media(max-width:440px){.mgc-titleblock h2{font-size:23px}.mgc-tab{padding:0 10px}.mgc-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.mgc-card-meta{padding:8px}.mgc-name{font-size:11px}}';
  style.textContent += `
    body.marine-app-fullscreen #osTopBar,
    body.marine-app-fullscreen .dock-container,
    body.marine-app-fullscreen #desktop-icons,
    body.marine-app-fullscreen #startMenu,
    body.marine-app-fullscreen #marineFullscreenExit{display:none!important}
    body.marine-app-fullscreen .os-window.maximized:not(.hidden),
    body.marine-app-fullscreen .os-window[data-marine-snap="max"]:not(.hidden){position:fixed!important;inset:0!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important}
    body.marine-app-fullscreen .os-window.maximized:not(.hidden)>.window-header,
    body.marine-app-fullscreen .os-window[data-marine-snap="max"]:not(.hidden)>.window-header{position:absolute!important;top:0!important;left:0!important;right:0!important;z-index:100050!important;transform:translateY(-110%)!important;opacity:0!important;pointer-events:none!important;transition:transform .18s ease,opacity .18s ease!important}
    body.marine-app-fullscreen.marine-fullscreen-controls .os-window.maximized:not(.hidden)>.window-header,
    body.marine-app-fullscreen.marine-fullscreen-controls .os-window[data-marine-snap="max"]:not(.hidden)>.window-header{transform:translateY(0)!important;opacity:1!important;pointer-events:auto!important}
    body.marine-browser-fullscreen #browserWindow>div:nth-child(2),
    body.marine-browser-fullscreen #browserWindow>div:nth-child(3),
    body.marine-browser-fullscreen #browserWindow>div:nth-child(4){display:none!important}
    body.marine-browser-fullscreen #browserWindow>div:last-child{flex:1 1 auto!important;min-height:0!important}
  `;
  document.head.append(style);

  root.innerHTML =
    '<div class="mgc-shell">' +
      '<header class="mgc-header">' +
        '<div class="mgc-titleline"><div class="mgc-titleblock"><h2>Games</h2><span class="mgc-total" id="mgcTotal">Loading games…</span></div>' +
        '<label class="mgc-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="mgcSearch" type="search" placeholder="Search games…" aria-label="Search games"></label></div>' +
        '<div class="mgc-toolbar"><div class="mgc-tabs" role="tablist" aria-label="Game collection">' +
          '<button class="mgc-tab active" type="button" role="tab" aria-selected="true" data-section="all">All</button>' +
          '<button class="mgc-tab" type="button" role="tab" aria-selected="false" data-section="gn">GN Math</button>' +
          '<button class="mgc-tab" type="button" role="tab" aria-selected="false" data-section="seraph">Seraph</button>' +
        '</div><div class="mgc-filters">' +
          '<select class="mgc-select" id="mgcSort" aria-label="Sort games"><option value="featured">Featured</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select>' +
          '<select class="mgc-select" id="mgcGenre" aria-label="Filter by category"><option value="all">All categories</option></select>' +
        '</div></div></header>' +
      '<main class="mgc-scroll" id="mgcScroll" tabindex="0">' +
        '<div class="mgc-listline"><strong id="mgcCollectionTitle">All games</strong><span id="mgcVisible">Loading…</span></div>' +
        '<div class="mgc-grid" id="mgcGrid" role="region" aria-label="Games"></div>' +
      '</main>' +
      '<footer class="mgc-credit">Games and cover art are served from <a href="' + GN_SOURCE + '" target="_blank" rel="noopener noreferrer">GN Math</a> and <a href="' + SERAPH_SOURCE + '" target="_blank" rel="noopener noreferrer">Seraph</a>.</footer>' +
    '</div>';

  const grid = root.querySelector('#mgcGrid');
  const scroll = root.querySelector('#mgcScroll');
  const search = root.querySelector('#mgcSearch');
  const sort = root.querySelector('#mgcSort');
  const genre = root.querySelector('#mgcGenre');
  const total = root.querySelector('#mgcTotal');
  const collectionTitle = root.querySelector('#mgcCollectionTitle');
  const visibleLabel = root.querySelector('#mgcVisible');
  let currentGame = null;
  let launchVersion = 0;
  let catalogLoadPromise = null;
  let catalogRevision = 0;
  let filterCacheKey = '';
  let filterCache = [];
  let renderedRangeKey = '';
  let renderFrame = 0;
  const mounted = new Map();
  const end = document.createElement('div');
  end.className = 'mgc-end';
  end.textContent = 'You’ve reached the end.';
  function canBrowse() {
    return (!lockScreen || lockScreen.hidden) && !gameWindow?.classList.contains('hidden');
  }

  const validPath = path => {
    const value = safeText(path);
    return !!value && !value.startsWith('/') && !value.includes('\\') &&
      !/[\u0000-\u001f\u007f?#]/.test(value) &&
      value.split('/').every(part => part && part !== '.' && part !== '..');
  };

  function updateGenreOptions() {
    const list = activeGames();
    const values = [...new Set(list.map(game => safeText(game.genre)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const selected = state.genre;
    genre.replaceChildren(new Option('All categories', 'all'));
    values.forEach(value => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value.replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
      genre.append(option);
    });
    state.genre = selected === 'all' || values.includes(selected) ? selected : 'all';
    genre.value = state.genre;
    genre.hidden = !values.length;
  }

  function makeCard(game) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'mgc-card';
    card.setAttribute('aria-label', 'Play ' + game.name);

    const imageWrap = document.createElement('span');
    imageWrap.className = 'mgc-image-wrap';
    const cover = document.createElement('img');
    cover.className = 'mgc-cover';
    cover.alt = game.name;
    cover.referrerPolicy = 'no-referrer';
    cover.loading = 'lazy';
    cover.decoding = 'async';
    const choices = [game.image, game.imageFallback, game.originalImage].filter(Boolean);
    let choice = 0;
    cover.addEventListener('error', () => {
      if (!card.isConnected) return;
      choice += 1;
      if (choice < choices.length) { cover.src = choices[choice]; return; }
      cover.remove();
      const fallback = document.createElement('span');
      fallback.className = 'mgc-cover-fallback';
      fallback.textContent = game.name.slice(0, 2).toUpperCase();
      imageWrap.append(fallback);
    });
    if (choices.length) { cover.src = choices[0]; imageWrap.append(cover); }
    else {
      const fallback = document.createElement('span');
      fallback.className = 'mgc-cover-fallback';
      fallback.textContent = game.name.slice(0, 2).toUpperCase();
      imageWrap.append(fallback);
    }

    const meta = document.createElement('span');
    meta.className = 'mgc-card-meta';
    const copy = document.createElement('span');
    copy.className = 'mgc-card-copy';
    const name = document.createElement('span');
    name.className = 'mgc-name';
    name.textContent = game.name;
    const provider = document.createElement('span');
    provider.className = 'mgc-provider';
    provider.textContent = game.provider === 'gn' ? 'GN Math' : 'Seraph';
    copy.append(name, provider);
    const play = document.createElement('i');
    play.className = 'mgc-play fa-solid fa-play';
    play.setAttribute('aria-hidden', 'true');
    meta.append(copy, play);
    card.append(imageWrap, meta);
    card.addEventListener('click', () => openGame(game));
    return card;
  }

  function activeGames() {
    if (state.section === 'gn') return state.gn.slice();
    if (state.section === 'seraph') return state.seraph.slice();
    return state.gn.concat(state.seraph);
  }

  function filteredGames() {
    const key = [catalogRevision, state.section, state.query, state.genre, state.sort,
      state.gn.length, state.seraph.length].join('|');
    if (key === filterCacheKey) return filterCache;
    let games = activeGames().filter(game => {
      const text = (game.name + ' ' + (game.genre || '') + ' ' + game.provider).toLowerCase();
      return (!state.query || text.includes(state.query)) && (state.genre === 'all' || game.genre === state.genre);
    });
    if (state.sort === 'az') games.sort((a, b) => a.name.localeCompare(b.name));
    if (state.sort === 'za') games.sort((a, b) => b.name.localeCompare(a.name));
    filterCacheKey = key;
    filterCache = games;
    return filterCache;
  }

  function updateTabs() {
    root.querySelectorAll('[data-section]').forEach(button => {
      const selected = button.dataset.section === state.section;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    collectionTitle.textContent = state.section === 'gn' ? 'GN Math' : state.section === 'seraph' ? 'Seraph' : 'All games';
  }

  function render(reset = true) {
    if (!canBrowse() || !scroll.clientHeight || !grid.clientWidth) return;
    if (reset) scroll.scrollTop = 0;
    const count = state.section === 'all' ? state.gn.length + state.seraph.length : state[state.section].length;
    total.textContent = count.toLocaleString() + ' games';
    const list = filteredGames();
    if (!list.length) {
      mounted.clear();
      grid.style.paddingTop = grid.style.paddingBottom = '';
    }
    const sourceIdle = state.gnStatus === 'idle' && state.seraphStatus === 'idle';
    const sourceLoading = state.section === 'gn' ? state.gnStatus === 'loading'
      : state.section === 'seraph' ? state.seraphStatus === 'loading'
      : state.gnStatus === 'loading' || state.seraphStatus === 'loading';
    const sourceFailed = state.section === 'gn' ? state.gnStatus === 'error'
      : state.section === 'seraph' ? state.seraphStatus === 'error'
      : state.gnStatus === 'error' && state.seraphStatus === 'error';

    if (!list.length && sourceIdle) {
      grid.innerHTML = '<div class="mgc-empty"><strong>Ready when you are</strong><p>Game catalogs load when Games Center opens.</p></div>';
      visibleLabel.textContent = 'Ready';
      renderedRangeKey = '';
      return;
    }
    if (!list.length && sourceLoading) {
      grid.innerHTML = '<div class="mgc-empty"><strong>Loading games</strong><p>Getting the catalog and cover art.</p></div>';
      visibleLabel.textContent = 'Loading…';
      renderedRangeKey = '';
      return;
    }
    if (!list.length && sourceFailed) {
      grid.innerHTML = '<div class="mgc-empty"><strong>Catalog unavailable</strong><p>Check the connection and try again.</p></div>';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'mgc-more';
      retry.textContent = 'Retry loading games';
      retry.addEventListener('click', retryCatalog);
      grid.append(retry);
      visibleLabel.textContent = 'Unavailable';
      renderedRangeKey = '';
      return;
    }
    if (!list.length) {
      grid.innerHTML = '<div class="mgc-empty"><strong>No games found</strong><p>Try another search or category.</p></div>';
      visibleLabel.textContent = '0 games';
      renderedRangeKey = '';
      return;
    }

    // The grid's padding represents unloaded rows. Its height must never be
    // used as the viewport, even during window restore or a resize.
    const css = getComputedStyle(grid);
    const columns = Math.max(1, css.gridTemplateColumns.trim().split(/\s+/).length);
    const gap = parseFloat(css.rowGap) || 0;
    const tileWidth = (grid.clientWidth - gap * (columns - 1)) / columns;
    const pitch = Math.max(1, tileWidth + parseFloat(css.getPropertyValue('--caption-height')) + gap);
    const rows = Math.ceil(list.length / columns);
    const top = scroll.scrollTop - grid.offsetTop;
    const height = Math.min(scroll.clientHeight, window.innerHeight);
    const first = Math.max(0, Math.min(rows - 1, Math.floor(top / pitch)) - VIRTUAL_OVERSCAN_ROWS);
    const last = Math.min(rows, Math.max(first + 1, Math.ceil((top + height) / pitch) + VIRTUAL_OVERSCAN_ROWS));
    const start = first * columns, stop = Math.min(list.length, last * columns);
    const rangeKey = [filterCacheKey, columns, pitch, start, stop].join('|');
    if (renderedRangeKey === rangeKey) return;
    renderedRangeKey = rangeKey;

    visibleLabel.textContent = list.length.toLocaleString() + (state.query || state.genre !== 'all' ? (list.length === 1 ? ' match' : ' matches') : ' games');

    // Keep overlapping buttons attached through pointerdown, scrolling and click.
    if (!mounted.size) grid.replaceChildren();
    for (const [index, entry] of mounted) {
      if (index < start || index >= stop || list[index] !== entry.game) {
        entry.card.remove();
        mounted.delete(index);
      }
    }
    grid.style.paddingTop = (first * pitch) + 'px';
    grid.style.paddingBottom = ((rows - last) * pitch) + 'px';
    if (last === rows) {
      if (!end.isConnected) grid.append(end);
    } else end.remove();
    let next = end.isConnected ? end : null;
    for (let i = stop - 1; i >= start; i--) {
      let entry = mounted.get(i);
      if (!entry) {
        entry = { game: list[i], card: makeCard(list[i]) };
        mounted.set(i, entry);
        grid.insertBefore(entry.card, next);
      }
      next = entry.card;
    }
  }

  function scheduleVirtualRender() {
    if (renderFrame) return;
    renderFrame = requestAnimationFrame(() => {
      renderFrame = 0;
      render(false);
    });
  }

  scroll.addEventListener('scroll', scheduleVirtualRender, { passive: true });
  window.addEventListener('resize', scheduleVirtualRender, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleVirtualRender).observe(scroll);

  function updateFilters() {
    state.query = search.value.trim().toLowerCase();
    state.sort = sort.value;
    state.genre = genre.value;
    render();
  }

  root.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => {
    state.section = button.dataset.section;
    state.genre = 'all';
    updateTabs();
    updateGenreOptions();
    render();
  }));
  let searchDebounce = 0;
  search.addEventListener('input', () => { clearTimeout(searchDebounce); searchDebounce = setTimeout(updateFilters, 90); });
  sort.addEventListener('change', updateFilters);
  genre.addEventListener('change', updateFilters);

  function withStatus(name, url) {
    if (name === 'GN Math') return 'GN Math';
    return name;
  }

  // Store tiles can open known catalog games without loading the full grid.
  window.marinePlayCatalogEntry = (name, path) => {
    if (!validPath(path) || !/^(?:gn-math\/\d+(?:-fix\d*)?\.html|seraph\/games\/[\w/-]+\/index\.html)$/.test(path)) return;
    openGame({ name, url: GAME_ROOT + path });
  };

  function openGame(game) {
    if (!game || !game.url) return;
    const target = new URL(game.url);
    if (target.origin !== GAME_ORIGIN || !target.pathname.startsWith('/game-content/')) return;
    currentGame = game;
    const token = ++launchVersion;
    window.__marineCurrentGameLaunch = { title: game.name, url: target.href, proxy: false };
    const title = document.getElementById('gameModalTitle');
    if (title) title.textContent = game.name;
    const origin = document.getElementById('marineGameOrigin');
    if (origin) origin.remove();
    const toolbar = document.querySelector('#gameModal .flex.items-center.gap-3');
    let newTab = document.getElementById('marineGameOpenTab');
    if (!newTab && toolbar) {
      newTab = document.createElement('button');
      newTab.type = 'button';
      newTab.id = 'marineGameOpenTab';
      newTab.className = 'px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-sm';
      newTab.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i> Open in new tab';
      toolbar.append(newTab);
    }
    if (newTab) {
      newTab.disabled = false;
      newTab.onclick = () => window.open(target.href, '_blank', 'noopener,noreferrer');
      newTab.title = 'Open this game on the isolated game host';
    }
    const frame = document.getElementById('gameModalIframe');
    if (!frame || token !== launchVersion) return;
    frame.setAttribute('sandbox', FRAME_SANDBOX);
    frame.referrerPolicy = 'no-referrer';
    frame.removeAttribute('srcdoc');
    if (typeof window.launchGame === 'function') window.launchGame(game.name, target.href, false);
    else frame.src = target.href;
  }

  // The upstream 183 page is a retirement notice with no game.
  const excludedIds = new Set([183,205,294,312,544,659,720,871]);
  const excludedTitle = /\b(?:gambl\w*|black\s?jack|casino|poker|roulette|sportsbook|betting|slot machine|plinko)\b/i;
  function normalizeGn(row) {
    if (row && (excludedIds.has(Number(row.id)) || excludedTitle.test(row.name))) return null;
    if (!row || Number(row.id) === -1 || !safeText(row.name) || !safeText(row.url)) return null;
    try {
      const original = safeText(row.url).replace(/\{HTML_URL\}/g, 'https://raw.githubusercontent.com/gn-math/html/main')
        .replace(/\{COVER_URL\}/g, 'https://raw.githubusercontent.com/gn-math/covers/main');
      const url = new URL(original, GN_SITE);
      let path = '';
      const prefixes = [
        'https://raw.githubusercontent.com/gn-math/html/main/',
        'https://cdn.jsdelivr.net/gh/gn-math/html@main/',
        'https://gn-math.github.io/html/'
      ];
      for (const prefix of prefixes) if (url.href.startsWith(prefix)) { path = url.href.slice(prefix.length); break; }
      if (!validPath(path)) return null;
      const cover = safeText(row.cover || '');
      const coverPath = cover.replace(/^\{COVER_URL\}\/?/, '').replace(/^https:\/\/raw\.githubusercontent\.com\/gn-math\/covers\/main\//, '');
      const image = validPath(coverPath) ? '/game-content/gn-covers/' + encodeURI(coverPath) : '';
      const imageFallback = image ? GN_CDN + encodeURI(coverPath) : '';
      return { id: String(row.id), name: safeText(row.name), genre: safeText(row.genre || row.category), url: GAME_ROOT + 'gn-math/' + path, image, imageFallback,
        originalImage: image ? 'https://raw.githubusercontent.com/gn-math/covers/main/' + encodeURI(coverPath) : '', provider: 'gn', source: GN_HTML_SOURCE + '/blob/main/' + path };
    } catch (_) { return null; }
  }

  async function loadGnCatalog() {
    state.gnStatus = 'loading';
    render(false);
    try {
      const response = await fetch('/game-content/catalog/gn-math.json', { signal: AbortSignal.timeout?.(15000) });
      if (!response.ok) throw new Error('GN Math catalog request failed (' + response.status + ')');
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error('GN Math catalog format is invalid');
      state.gn = rows.map(normalizeGn).filter(Boolean);
      if (!state.gn.length) throw new Error('GN Math catalog is empty');
      state.gnStatus = 'ready';
    } catch (error) {
      state.gn = [];
      state.gnStatus = 'error';
      console.error('[Game Center] GN Math catalog failed:', error);
    }
    updateGenreOptions();
    render(false);
  }

  async function loadSeraphCatalog() {
    state.seraphStatus = 'loading';
    render(false);
    try {
      const response = await fetch('/seraph-games.json', { signal: AbortSignal.timeout?.(15000) });
      if (!response.ok) throw new Error('Seraph catalog request failed (' + response.status + ')');
      const rows = await response.json();
      state.seraph = Array.isArray(rows) ? rows.map(row => {
        if (!row || excludedTitle.test(row.name) || !safeText(row.name) || !safeText(row.path) || !validPath(row.path)) return null;
        if (!row.path.endsWith('/index.html')) return null;
        const image = safeText(row.image || '');
        const imageName = image.replace(/^https:\/\/raw\.githubusercontent\.com\/a456pur\/seraph\/main\/images\/thumbnails\//, '');
        if (imageName && !validPath(imageName)) return null;
        return { id: safeText(row.id || row.path), name: safeText(row.name), genre: safeText(row.genre), path: safeText(row.path),
          url: GAME_ROOT + 'seraph/games/' + safeText(row.path),
          image: imageName ? '/game-content/seraph/images/thumbnails/' + encodeURI(imageName) : '',
          originalImage: imageName ? 'https://raw.githubusercontent.com/a456pur/seraph/main/images/thumbnails/' + encodeURI(imageName) : '',
          imageFallback: imageName ? SERAPH_CDN + encodeURI(imageName) : '',
          provider: 'seraph', source: safeText(row.source) || SERAPH_SOURCE + '/tree/main/games/' + safeText(row.path).replace(/\/index\.html$/, '') };
      }).filter(Boolean) : [];
      if (!state.seraph.length) throw new Error('Seraph catalog is empty');
      state.seraphStatus = 'ready';
    } catch (error) {
      state.seraph = [];
      state.seraphStatus = 'error';
      console.error('[Game Center] Seraph catalog failed:', error);
    }
    updateGenreOptions();
    render(false);
  }

  function loadCatalog() {
    if (catalogLoadPromise) return catalogLoadPromise;
    catalogRevision += 1;
    filterCacheKey = '';
    renderedRangeKey = '';
    catalogLoadPromise = Promise.all([loadGnCatalog(), loadSeraphCatalog()]);
    return catalogLoadPromise;
  }

  function retryCatalog() {
    catalogLoadPromise = null;
    state.gnStatus = 'idle';
    state.seraphStatus = 'idle';
    loadCatalog();
  }

  updateTabs();
  updateGenreOptions();
  render();

  // A restored app may be open behind the lock screen. Wait for both gates.
  function startWhenVisible() {
    if (!canBrowse()) return;
    loadCatalog();
    scheduleVirtualRender();
  }
  if (gameWindow) new MutationObserver(startWhenVisible).observe(gameWindow, { attributeFilter: ['class'] });
  lockScreen?.addEventListener('marine-unlocked', startWhenVisible);
  startWhenVisible();

  // Keep the OS Restore shortcut available when a window is maximized.
  const exitFullscreen = document.createElement('button');
  exitFullscreen.type = 'button';
  exitFullscreen.id = 'marineFullscreenExit';
  exitFullscreen.title = 'Restore window (Esc)';
  exitFullscreen.innerHTML = '<i class="fa-solid fa-compress"></i> Restore window';
  exitFullscreen.addEventListener('click', () => {
    const full = document.querySelector('.os-window.maximized:not(.hidden),.os-window[data-marine-snap="max"]:not(.hidden)');
    if (full && typeof window.toggleMaximize === 'function') window.toggleMaximize(full.id);
  });
  document.body.append(exitFullscreen);

  let fullscreenHideTimer = 0;
  function refreshFullscreen() {
    const current = typeof active === 'string' ? document.getElementById(active) : null;
    const isFullscreen = !!current && !current.classList.contains('hidden') && (current.classList.contains('maximized') || current.dataset.marineSnap === 'max');
    document.body.classList.toggle('marine-app-fullscreen', isFullscreen);
    document.body.classList.toggle('marine-browser-fullscreen', isFullscreen && current.id === 'browserWindow');
    exitFullscreen.hidden = !isFullscreen;
    exitFullscreen.style.opacity = isFullscreen ? '1' : '0';
    exitFullscreen.style.pointerEvents = isFullscreen ? 'auto' : 'none';
    if (!isFullscreen) {
      clearTimeout(fullscreenHideTimer);
      document.body.classList.toggle('marine-fullscreen-controls', false);
    }
  }
  function trackFullscreenPointer(event) {
    if (!document.body.classList.contains('marine-app-fullscreen')) return;
    const current = typeof active === 'string' ? document.getElementById(active) : null;
    const header = current && current.querySelector(':scope > .window-header');
    if (event.clientY <= 18 || (header && header.contains(event.target))) {
      clearTimeout(fullscreenHideTimer);
      document.body.classList.add('marine-fullscreen-controls');
    } else if (document.body.classList.contains('marine-fullscreen-controls')) {
      clearTimeout(fullscreenHideTimer);
      fullscreenHideTimer = setTimeout(() => document.body.classList.toggle('marine-fullscreen-controls', false), 220);
    }
  }
  document.addEventListener('mousemove', trackFullscreenPointer, { passive: true });
  document.addEventListener('pointerdown', trackFullscreenPointer, { passive: true });
  // Only the active app's window affects fullscreen. Never observe the body
  // classes written by refreshFullscreen: that can starve input and painting.
  const windowObserver = new MutationObserver(refreshFullscreen);
  function observeActiveWindow() {
    windowObserver.disconnect();
    const current = typeof active === 'string' ? document.getElementById(active) : null;
    if (current && current.matches('.os-window')) {
      windowObserver.observe(current, { attributeFilter: ['class', 'data-marine-snap'] });
    }
    refreshFullscreen();
  }
  if (typeof setActive === 'function' && !window.__marineFullscreenActiveHook) {
    const setActiveBeforeFullscreen = setActive;
    setActive = function(id) {
      const result = setActiveBeforeFullscreen.apply(this, arguments);
      observeActiveWindow();
      return result;
    };
    window.__marineFullscreenActiveHook = true;
  }
  window.addEventListener('resize', refreshFullscreen);
  window.addEventListener('focus', refreshFullscreen);
  observeActiveWindow();
  const socialHosts = new Set(['www.facebook.com','www.reddit.com','youtube.com','www.youtube.com','youtu.be','www.tiktok.com','tiktok.com','vm.tiktok.com','www.instagram.com','instagram.com']);
  window.marineOpenSocialApp = async function(name, url) {
    let target;
    try { target = new URL(url); } catch (_) { throw new Error('Invalid app address'); }
    if (target.protocol !== 'https:' || !socialHosts.has(target.hostname.toLowerCase())) throw new Error('Unsupported app address');
    if (typeof proxyStart !== 'function') throw new Error('Proxy is unavailable on this host');
    await proxyStart();
    openWindow('browserWindow', 'Browser');
    newTab();
    const tab = typeof cur === 'function' ? cur() : undefined;
    await uvGo(target.href, tab);
    requestAnimationFrame(() => {
      const browser = document.getElementById('browserWindow');
      if (browser && !browser.classList.contains('maximized') && typeof toggleMaximize === 'function') toggleMaximize('browserWindow');
      if (typeof setActive === 'function') setActive('browserWindow');
      refreshFullscreen();
    });
  };
  document.addEventListener('fullscreenchange', () => {
    const button = document.getElementById('fullscreenBtn');
    if (button) button.innerHTML = document.fullscreenElement ? '<i class="fa-solid fa-compress"></i> Exit fullscreen' : '<i class="fa-solid fa-expand"></i> Fullscreen';
  });
})();