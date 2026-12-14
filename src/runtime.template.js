// Self-contained classic-script module: no top-level bindings survive hot reload.
(() => {
  const TOKENS = __TOKENS__;
  const CSS = __CSS__;
  const ART = __ART__;
  const ID = '@local/dairy-dsh-theme';

  window.__ModuleLoader__.load({
    id: ID,
    factory(require) {
      const React = require('react');
      const h = React.createElement;

      function Hero() {
        return h('div', { className: 'bulei-hero' },
          h('img', { className: 'bulei-hero-light', src: ART.hero, alt: '小狗手绘插画', draggable: false }),
          h('img', { className: 'bulei-hero-dark', src: ART.heroDark, alt: '小狗手绘插画', draggable: false }));
      }

      function Paw({ size = 20 }) {
        return h('svg', { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, fill: 'currentColor' },
          h('ellipse', { cx: 5, cy: 8, rx: 2.1, ry: 3, transform: 'rotate(-24 5 8)' }),
          h('ellipse', { cx: 10, cy: 5, rx: 2, ry: 3 }),
          h('ellipse', { cx: 16, cy: 5.8, rx: 2, ry: 3, transform: 'rotate(16 16 5.8)' }),
          h('ellipse', { cx: 20, cy: 10, rx: 2, ry: 2.7, transform: 'rotate(28 20 10)' }),
          h('path', { d: 'M5.5 18c0-2.2 2.2-3.4 3.5-5.4 1.7-2.5 4.2-2.4 5.7.2 1.1 1.8 3.8 3.3 3.8 5.4 0 3-3.9 2.2-6.5 1.5-2.4.7-6.5 1.3-6.5-1.7Z' }));
      }

            // Read-only search uses DSH's public services; DOM is only the final scroll target.
      __SEARCH__
__MATERIALS__
__NOTES__
__COMPAT__
function mountDocument(doc, ctx) {
        const win = doc.defaultView;
        if (!win) return () => {};
        const style = doc.createElement('style');
        style.dataset.buleiStyle = '';
        style.textContent = CSS;
        doc.head.append(style);
        const marked = new Map();
        const added = new Set();
        const observed = new WeakSet();
        let stopped = false, timer = 0;
        const savedPlaceholders = new Map();
        const popupPaint = new Map();
        const popupArtModes = ['light','dark','light-focus','dark-focus','light-error','dark-error','light-error-focus','dark-error-focus'];
        const compositeField = '[class$="_sidechatComposer"], [class$="_commitInputWrap"]';
// One presentation channel for bookmark feedback; feature state stays in its owner.
function createBuleiFeedback(doc) {
  const win=doc.defaultView, selector='.v2-status,.bulei-search-notice,.bulei-notes-notice,.bulei-notes footer[role="status"]';
  const host=doc.createElement('div');host.className='bulei-feedback';host.dataset.buleiOwned='feedback';host.setAttribute('role','status');host.hidden=true;doc.body.append(host);
  let timer=0,actionUntil=0;
  function show(source) {
    const text=source.textContent.trim();if(!text||source.hidden)return;
    const action=source.querySelector('button');
    const failure=/失败|无法|不可用|不支持|占用/.test(text);
    if(Date.now()<actionUntil&&!action&&!failure)return;
    win.clearTimeout(timer);host.replaceChildren();host.hidden=false;
    host.append(doc.createTextNode(action?text.slice(0,-action.textContent.length).trim():text));
    if(action){const b=doc.createElement('button');b.type='button';b.textContent=action.textContent;b.onclick=()=>{actionUntil=0;host.hidden=true;action.click();host.replaceChildren(doc.createTextNode('已撤销'));host.hidden=false;win.clearTimeout(timer);timer=win.setTimeout(()=>host.hidden=true,2400)};host.append(b);}
    actionUntil=action?Date.now()+10000:0;
    if(!failure)timer=win.setTimeout(()=>{host.hidden=true;actionUntil=0},action?10000:2400);
  }
  const observer=new win.MutationObserver(records=>{
    const changed=new Set();for(const record of records){const el=record.target.nodeType===1?record.target:record.target.parentElement;if(!el||host.contains(el))continue;const source=el.closest(selector);if(source)changed.add(source);for(const node of record.addedNodes||[])if(node.nodeType===1){if(node.matches(selector))changed.add(node);node.querySelectorAll(selector).forEach(n=>changed.add(n));}}
    // Actionable deletion notices take precedence over save status in the same batch.
    [...changed].sort((a,b)=>!!a.querySelector('button')-!!b.querySelector('button')).forEach(show);
  });
  observer.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});doc.querySelectorAll(selector).forEach(show);
  return {dispose(){observer.disconnect();win.clearTimeout(timer);host.remove()}};
}

        const feedbackFeature=createBuleiFeedback(doc);
        const searchFeature = createBuleiSearch(doc, ctx, paintPopup);
        const materialFeature = createBuleiMaterials(doc, ART, paintPopup);
        const pluginCompatibility=createBuleiPluginCompatibility(doc);const notesFeature=createBuleiNotes(doc, ctx);
        function mark(el, key, value = '') {
          if (!el) return;
          let attrs = marked.get(el);
          if (!attrs) marked.set(el, attrs = new Map());
          if (!attrs.has(key)) attrs.set(key, el.getAttribute(key));
          if (el.getAttribute(key) !== value) el.setAttribute(key, value);
        }
        function decorate(parent, className, tag = 'span') {
          const found = [...parent.children].find(el => el.classList.contains(className));
          if (found) return found;
          const el = doc.createElement(tag);
          el.className = className;
          el.setAttribute('aria-hidden', 'true');
          parent.append(el); added.add(el);
          return el;
        }
        const bookmarkGuideKey = 'dairy-dsh-theme-bookmark-guide-seen';
        let bookmarkGuideShown = false;
        function showBookmarkGuide(tabs, firstBookmark) {
          if (bookmarkGuideShown || !tabs.clientWidth || doc.querySelector('[aria-modal="true"]')) return;
          const welcome = doc.querySelector('[data-conversation-content][data-content-phase="hero"]');
          if (!welcome?.clientWidth) return;

          bookmarkGuideShown = true;
          try {
            if (win.localStorage.getItem(bookmarkGuideKey) === '1') return;
            win.localStorage.setItem(bookmarkGuideKey, '1');
          } catch {
            // Keep the guide one-time for this mount if browser storage is unavailable.
          }

          const isChinese = (doc.documentElement.lang || win.navigator.language).toLowerCase().startsWith('zh');
          const guide = decorate(tabs, 'bulei-bookmark-guide', 'aside');
          guide.removeAttribute('aria-hidden');
          const copy = doc.createElement('div');
          copy.setAttribute('role', 'status');
          const title = doc.createElement('strong');
          title.textContent = isChinese ? '从右侧书签开始' : 'Start with the bookmarks';
          const description = doc.createElement('span');
          description.textContent = isChinese ? '查找会话 · 挑贴纸 · 写便签' : 'Find messages · Pick stickers · Write notes';
          copy.append(title, description);
          const close = doc.createElement('button');
          close.type = 'button';
          close.textContent = '×';
          close.setAttribute('aria-label', isChinese ? '关闭书签提示' : 'Dismiss bookmark tip');
          guide.append(copy, close);

          function dismiss() {
            const restoreFocus = guide.contains(doc.activeElement);
            tabs.removeEventListener('click', onBookmark);
            guide.remove();
            added.delete(guide);
            if (restoreFocus) firstBookmark.focus();
          }
          function onBookmark(event) {
            if (event.target.closest?.('.bulei-bookmark-search, .bulei-bookmark-materials, .bulei-bookmark-notes')) dismiss();
          }
          close.addEventListener('click', dismiss);
          close.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            event.stopPropagation();
            dismiss();
          });
          tabs.addEventListener('click', onBookmark);
        }
        function namedAncestor(el, suffix) {
          for (let current = el; current; current = current.parentElement) {
            if ([...current.classList].some(name => name.endsWith('_' + suffix))) return current;
          }
          return null;
        }
        // Paint paper and pencil from the same closed path, sized in CSS pixels.
        // This keeps every edge closed at any native popup aspect ratio.
        function paintPopup(el, message = false) {
          const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
          if (w < 8 || h < 8) return;
          let saved = popupPaint.get(el);
          if (!saved) {
            saved = {size: '', ...Object.fromEntries(popupArtModes.map(mode=>[mode,el.style.getPropertyValue('--bulei-popup-art-'+mode)]))};
            popupPaint.set(el, saved);
          }
          const focusable = !message && el.matches('input, textarea, select, button, [role="button"], [role="combobox"], '+compositeField);
          const field = !message && el.hasAttribute('data-bulei-field');
          const size = w + ':' + h + ':' + message + ':' + focusable + ':' + field;
          if (saved.size === size) return;
          saved.size = size;
          const r = Math.min(17, (h - 4) / 3, (w - 4) / 3), x = w - 2, y = h - 2;
          const path = `M${r+2} 2 Q${w*.34} 2.8 ${w*.51} 2 Q${w*.72} 1.4 ${x-r} 2 Q${x} 2 ${x} ${r+2} Q${x-.7} ${h*.51} ${x} ${y-r} Q${x} ${y} ${x-r} ${y} Q${w*.55} ${y-.7} ${r+2} ${y} Q2 ${y} 2 ${y-r} Q2.7 ${h*.5} 2 ${r+2} Q2 2 ${r+2} 2 Z`;
          const messagePath = (() => {
            if (!message) return path;
            const inset = 3, right = w - inset, bottom = h - inset;
            const radius = Math.min(17, (h - 6) / 3, (w - 6) / 3);
            const count = Math.max(2, Math.ceil((w - radius * 2 - 6) / 58));
            let top = '', base = '';
            for (let n = 1; n <= count; n++) {
              const end = inset + radius + (w - 6 - radius * 2) * n / count;
              const prev = inset + radius + (w - 6 - radius * 2) * (n - 1) / count;
              top += ` Q${(end+prev)/2} ${inset + Math.sin(n * 2.1) * 1.8} ${end} ${inset + Math.sin(n * 1.7) * .55}`;
            }
            for (let n = count - 1; n >= 0; n--) {
              const end = inset + radius + (w - 6 - radius * 2) * n / count;
              const prev = inset + radius + (w - 6 - radius * 2) * (n + 1) / count;
              base += ` Q${(end+prev)/2} ${bottom + Math.cos(n * 1.9) * 1.6} ${end} ${bottom + Math.sin(n * 1.6) * .5}`;
            }
            return `M${inset+radius} ${inset}${top} Q${right-.3} ${inset-.4} ${right} ${inset+radius} Q${right-1.2} ${h*.52} ${right-.5} ${bottom-radius} Q${right-.5} ${bottom+.3} ${right-radius} ${bottom}${base} Q${inset-.5} ${bottom} ${inset} ${bottom-radius} Q${inset+1.1} ${h*.5} ${inset-.2} ${inset+radius} Q${inset-.5} ${inset} ${inset+radius} ${inset} Z`;
          })();
          // Seeded short strokes form a quiet dry-pencil texture, not a grid.
          let strokes = '', seed = 241;
          const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
          if (message) for (let n = 0; n < 780; n++) {
            const sx = random() * 192, sy = random() * 192;
            const length = 2.5 + random() * 7;
            strokes += `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} l${length.toFixed(1)} ${(-length*.65).toFixed(1)}" stroke-width="${(.35+random()*.55).toFixed(2)}" opacity="${(.1+random()*.19).toFixed(2)}"/>`;
          }
          const palette = message ? [['light','#f0dcd5','#ad9c91'],['dark','#59484c','#b8a69c']] : [['light','#f8f3e8','#766c5e'],['dark','#34373e','#bcb5a6']];
          const focusPalette = [['light-focus',palette[0][1],'#68754d'],['dark-focus',palette[1][1],'#c0cfab']];
          if (field) {
            // Match the theme's state-error-primary colors on the same pencil path.
            focusPalette.push(
              ['light-error',palette[0][1],'#b4635c'],['dark-error',palette[1][1],'#d98c84'],
              ['light-error-focus',palette[0][1],'#b4635c'],['dark-error-focus',palette[1][1],'#d98c84'],
            );
          }
          for (const [mode,paper,ink] of focusable ? [...palette,...focusPalette] : palette) {
            const contour = messagePath;
            const pigment = mode === 'light' ? '#c27d74' : '#d8b09c';
            const texture = message ? `<pattern id="h" width="192" height="192" patternUnits="userSpaceOnUse"><g fill="none" stroke="${pigment}" stroke-linecap="round" filter="url(#dry)">${strokes}</g></pattern>` : '';
            const coloring = message ? `<rect width="100%" height="100%" fill="url(#h)" clip-path="url(#p)"/>` : '';
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><clipPath id="p"><path d="${contour}"/></clipPath><filter id="dry"><feTurbulence baseFrequency=".85" numOctaves="2" seed="9"/><feColorMatrix type="saturate" values="0"/><feComposite in="SourceGraphic" operator="in"/></filter>${texture}<filter id="g"><feTurbulence baseFrequency=".7" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .23 0 0 0 0 .2 0 0 0 .09 0"/></filter></defs><path d="${contour}" fill="${paper}"/>${coloring}<rect width="100%" height="100%" filter="url(#g)" clip-path="url(#p)"/><path d="${contour}" fill="none" stroke="${ink}" stroke-width="${message ? .8 : mode.endsWith('-focus') ? 2 : 1.3}" stroke-linejoin="round"/></svg>`;
            el.style.setProperty('--bulei-popup-art-'+mode, 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
          }
          mark(el, message ? 'data-bulei-message-fitted' : 'data-bulei-popup-fitted');
        }
        function schedule() {
          if (stopped || timer) return;
          timer = win.requestAnimationFrame(() => { timer = 0; update(); });
        }
        const resize = new win.ResizeObserver(schedule);
        function update() {
          if (stopped) return;
          for (const el of [...marked.keys()]) if (!el.isConnected) marked.delete(el);
          for (const el of [...added]) if (!el.isConnected) added.delete(el);
          mark(doc.documentElement, 'data-bulei-theme', 'sketchbook');
          for (const el of doc.querySelectorAll("[data-trigger-menu], [class*='_surface_']:has(> [class*='_material_']), [role='tooltip'], [class*='_bubble_'][data-side]")) {
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            paintPopup(el);
          }
          // Native settings and dock guide chrome share the paper treatment.
          // Editor/terminal/webview content is deliberately outside these marks.
          for (const el of doc.querySelectorAll('[data-shortcut-modal="settings"], [data-shortcut-modal="settings"] [class$="_card"], [data-shortcut-modal="settings"] [class*="_card "], [data-shortcut-modal="settings"] [class$="_balanceCard"], [data-shortcut-modal="settings"] [class*="_balanceCard "], [data-sidebar-right-guide] button[class$="_entry"], [data-slot="sidebar.right.tab.guide.entry"] :is(button,[role="button"]), [data-slot="sidebar.right.tab.guide"] button[class$="_entry"]')) {
            // Split launchers use native positioning for their inner buttons.
            const guideEntry = el.closest('[data-sidebar-right-guide-entry]');
            if (guideEntry && guideEntry !== el) continue;
            mark(el, 'data-bulei-paper-surface');
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            paintPopup(el);
          }
          // Cover every registered launcher, including plugin-provided cards.
          // Scope to the actual empty-pane/guide structure; never match labels.
          for (const el of doc.querySelectorAll('[data-dsh-bottom-panel] [class$="_paneEmptyCards"] > button, [data-sidebar-right-guide-entry], [data-sidebar-right-guide] [data-guide-more]')) {
            mark(el, 'data-bulei-paper-surface');
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            paintPopup(el);
          }
          // Known built-in work surfaces only. Independent plugin pages and
          // editor/terminal/web content remain outside this control contract.
          // DSH gives the navigation drawer dialog semantics for focus trapping.
          // It is a sidebar, so its shell and menu launchers keep their sidebar styling.
          const dialog = '[role="dialog"]:not([data-shortcut-modal="sidebar"])';
          const controlRoots = new Set(doc.querySelectorAll(dialog + ', [data-shortcut-modal="settings"], [class$="_sidechat"], [class*="_editorTreePanel"], [class$="_subagent"]'));
          for (const lens of doc.querySelectorAll('[class$="_lensBody"]')) {
            const root = namedAncestor(lens, 'root');
            if (root) controlRoots.add(root);
          }
          for (const root of controlRoots) if (!root.closest('.bulei-search-panel,[data-bulei-owned]')) mark(root, 'data-bulei-controls');
          const paperParts = dialog + ', ' + dialog + ' [class$="_popupRow"], ' + dialog + ' button[aria-haspopup], [class$="_sidechatComposer"], [class$="_commitInputWrap"], [data-shortcut-modal="settings"] :is([class*="_card_"], [class*="_balanceCard_"], [class$="_rowCard"], [class*="_rowCard "], [class$="_setupCard"], [class$="_addPanel"], [class$="_group"]:has(> [class$="_groupHeading"]), [class$="_toggleCard"])';
          for (const el of doc.querySelectorAll(paperParts + ', [data-shortcut-modal="settings"] button[aria-haspopup], [data-shortcut-modal="settings"] button[aria-pressed], [data-shortcut-modal="settings"] button[class$="_addButton"]')) {
            if (el.closest('.bulei-search-panel,[data-bulei-owned]')) continue;
            if (el.matches('button[aria-pressed]') && el.parentElement?.closest('[data-bulei-paper-surface]')) continue;
            mark(el, 'data-bulei-paper-surface');
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            paintPopup(el);
          }
          for (const el of doc.querySelectorAll('[data-bulei-controls] :is(input:not([type]),input[type="text"],input[type="search"],input[type="number"],input[type="password"],input[type="url"],select,textarea)')) {
            if (el.matches('[class$="_sidechatComposerInput"], [class$="_commitInput"]') || el.closest('.cm-editor, .xterm, [contenteditable="true"]')) continue;
            // The native Input primitive and path editor paint the enclosing field.
            if (el.matches('span:is([class$="_wrap"],[class*="_wrap "]) > input[class$="_input"], [class$="_crumbBar"] input[class$="_pathInput"]')) {
              mark(el, 'data-bulei-native-field');
              continue;
            }
            mark(el, 'data-bulei-field');
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            paintPopup(el);
          }
          const layoutMoving = !!doc.querySelector('[data-bulei-frame][data-animating]');
          for (const el of doc.querySelectorAll('[data-message-bubble], [class$="_sidechatUser"], [class$="_sidechatPendingText"]')) {
            if (!observed.has(el)) { resize.observe(el); observed.add(el); }
            if (!layoutMoving) paintPopup(el, true);
          }
          for (const el of [...popupPaint.keys()]) if (!el.isConnected) popupPaint.delete(el);
          const frame = namedAncestor(doc.querySelector('[data-sidebar-toggle]'), 'frame') || doc.querySelector('[data-bulei-frame], [data-rightbar-collapsed]');
          mark(frame, 'data-bulei-frame');
          if (frame) {
            decorate(doc.body, 'bulei-book-edge');
            const tabs = decorate(doc.body, 'bulei-page-tabs');
            tabs.removeAttribute('aria-hidden');
            const search = decorate(tabs, 'bulei-bookmark-search', 'button');
            search.removeAttribute('aria-hidden');
            search.type = 'button';
            searchFeature.attach(search);
            const materials=decorate(tabs,'bulei-bookmark-materials','button');materialFeature.attach(materials);const notes=decorate(tabs,'bulei-bookmark-notes','button');notesFeature.attach(notes);
            showBookmarkGuide(tabs, search);
          }

          const port = doc.querySelector('[data-sidebar-scrollport]');
          const sidebar = namedAncestor(port || doc.querySelector('[data-sidebar-toggle]'), 'root');
          mark(sidebar, 'data-bulei-sidebar');
          if (sidebar) mark(namedAncestor(sidebar, 'sidebarCol') || sidebar.parentElement, 'data-bulei-sidebar-col');
          if (frame && sidebar) {
            const col = namedAncestor(sidebar, 'sidebarCol') || sidebar;
            if (!observed.has(col)) { resize.observe(col); observed.add(col); }
            const coils = decorate(doc.body, 'bulei-coils');
            // Native CSS anchors track the animated grid at layout cadence;
            // no debounced geometry reads or second easing curve.

          }

          const account = sidebar?.querySelector('[class*="_settingsArea"] [aria-haspopup]');
          if (account) {
            const paw = decorate(account, 'bulei-user-paw');
            if (!paw.firstChild) paw.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><ellipse cx="5" cy="8" rx="2" ry="3"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="16" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="3"/><path d="M6 18c0-3 3-4 4-6 1-2 3-2 4 0 1 2 4 4 4 6 0 3-4 2-6 1-2 1-6 2-6-1Z"/></svg>';
          }
          for (const hero of doc.querySelectorAll('.bulei-hero')) {
            mark(namedAncestor(hero, 'headline'), 'data-bulei-headline');
          }
          for (const body of doc.querySelectorAll('[data-conversation-content]')) {
            if (!observed.has(body)) { resize.observe(body); observed.add(body); }
            mark(body, 'data-bulei-conversation');
            mark(body, 'data-bulei-tight', body.clientWidth < 420 || win.innerHeight < 440 ? 'true' : 'false');
            for (const card of body.querySelectorAll('[data-composer-card]')) {
              mark(card, 'data-bulei-composer');
              // The material controller owns the default peek sticker.
              for (const field of card.querySelectorAll('[data-placeholder]')) {
                const previous = field.getAttribute('data-placeholder');
                if (previous && !savedPlaceholders.has(field)) {
                  savedPlaceholders.set(field, previous);
                  field.setAttribute('data-placeholder', '写下一个想法…');
                }
              }
            }
          }
          materialFeature.refresh();
          pluginCompatibility.refresh();
        }
        const observer = new win.MutationObserver(records => {
          if (records.some(record => !record.target.closest?.('[data-bulei-owned],.bulei-hero') && ![...added].some(el => el === record.target || el.contains(record.target)))) schedule();
        });
        observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-content-phase', 'aria-modal'] });
        function layoutSettled(event) {
          if (event.propertyName === 'grid-template-columns' && event.target?.hasAttribute('data-bulei-frame')) schedule();
        }
        doc.addEventListener('transitionend', layoutSettled);
        win.addEventListener('resize', schedule, { passive: true });
        update();
        return () => {
          stopped = true;
          feedbackFeature.dispose();
          searchFeature.dispose();
          materialFeature.dispose();notesFeature.dispose();
          pluginCompatibility.dispose();
          win.cancelAnimationFrame(timer);
          observer.disconnect(); resize.disconnect();
          win.removeEventListener('resize', schedule);
          doc.removeEventListener('transitionend', layoutSettled);
          for (const [el, value] of savedPlaceholders) {
            if (el.getAttribute('data-placeholder') === '写下一个想法…') el.setAttribute('data-placeholder', value);
          }
          for (const [el, saved] of popupPaint) for (const mode of popupArtModes) {
            const key = '--bulei-popup-art-' + mode;
            if (saved[mode]) el.style.setProperty(key, saved[mode]); else el.style.removeProperty(key);
          }
          for (const el of added) el.remove();
          for (const [el, attrs] of marked) for (const [key, value] of attrs) {
            if (value === null) el.removeAttribute(key); else el.setAttribute(key, value);
          }
          style.remove();
        };
      }

      return {
        inject: ['theme', 'slots', 'sessions', 'uiWorkspace', 'uiConversation', 'shortcuts'],
        apply(ctx) {
          const tokens = document.documentElement.hasAttribute('data-windows-titlebar')
            ? { ...TOKENS, '--dsw-specific-sidebar-fill': { light: '#f7f3e9', dark: '#272d30' } }
            : TOKENS;
          ctx.effect(() => ctx.theme.overrideTokens('bulei-sketchbook', tokens), 'bulei: palette');
          ctx.effect(() => mountDocument(document, ctx), 'bulei: paper and pencil');
          ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
            name: 'conversation.hero.brand.mark', priority: 100,
          }, Hero));

        },
      };
    },
  });
})();
