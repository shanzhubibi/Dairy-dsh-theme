function createBuleiSearch(doc, ctx, paintPopup) {
        const win = doc.defaultView, sessions = ctx.sessions;
        const panel = doc.createElement('section');
        panel.className = 'bulei-search-panel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false');
        panel.setAttribute('aria-labelledby', 'bulei-search-title');
        const symbols = {
          search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
          close: '<path d="m6 6 12 12M18 6 6 18"/>',
          arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
        };
        const svg = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + symbols[name] + '</svg>';
        panel.innerHTML = '<header class="search-head"><h1 id="bulei-search-title">查找与定位</h1><button class="icon-button" data-action="close" aria-label="关闭查找">'+svg('close')+'</button></header><div class="query-wrap">'+svg('search')+'<input type="search" placeholder="查找关键词…" maxlength="500" autocomplete="off" aria-label="查找关键词"><button class="icon-button" data-action="clear" aria-label="清除关键词">'+svg('close')+'</button></div><div class="search-tabs" role="tablist" aria-label="检索范围"><button role="tab" id="bulei-current-tab" data-scope="current" aria-controls="bulei-search-results" aria-selected="true">当前对话</button><button role="tab" id="bulei-all-tab" data-scope="all" aria-controls="bulei-search-results" aria-selected="false" tabindex="-1">全部会话</button></div><label class="search-code-option"><input type="checkbox" data-include-code><span>包含代码文本</span></label><div class="result-summary" aria-live="polite"></div><div class="results" id="bulei-search-results" role="tabpanel" aria-labelledby="bulei-current-tab" tabindex="0"></div>';
        const notice = doc.createElement('div'); notice.className = 'bulei-search-notice'; notice.setAttribute('role','status'); notice.hidden = true;
        doc.body.append(panel, notice);
        const query = panel.querySelector('input'), summary = panel.querySelector('.result-summary'), results = panel.querySelector('.results');
        let button, open = false, scope = 'current', generation = 0, controller, timer, noticeTimer, highlightTimer, destroyed = false;
        let activeId, pageLimit = 50, allRows = [], sourceHasMore = false;
        const includeCode = panel.querySelector('[data-include-code]');
        const highlights = new Set();
        const currentId = () => {
          const state = sessions.list.getSnapshot();
          return state.ids.find(id => state.byId[id]?.retainedBy?.mainView > 0);
        };
        function tell(text) { notice.textContent = text; notice.hidden = false; win.clearTimeout(noticeTimer); noticeTimer = win.setTimeout(() => notice.hidden = true, 2800); }
        function cancel() { generation++; controller?.abort(); win.clearTimeout(timer); }
        function setOpen(value, restore = false) {
          open = value; panel.hidden = !value; button?.setAttribute('aria-expanded', String(value));
          if (value) { doc.dispatchEvent(new win.CustomEvent('bulei-panel-open',{detail:'search'})); activeId = currentId(); query.focus({preventScroll:true}); search(); }
          else { cancel(); if (restore) button?.focus({preventScroll:true}); }
        }
        function state(title, detail = '', retry = false) {
          results.replaceChildren(); results.scrollTop = 0;
          const box = doc.createElement('div'); box.className = 'empty-state';
          const heading = doc.createElement('h2'); heading.textContent = title; box.append(heading);
          if (detail) { const p = doc.createElement('p'); p.textContent = detail; box.append(p); }
          if (retry) { const b = doc.createElement('button'); b.textContent = '重试'; b.onclick = search; box.append(b); }
          results.append(box); paintPopup(panel);
        }
        function highlighted(el, text, q) {
          const lower = text.toLowerCase(), needle = q.toLowerCase(); let at = 0, i;
          while ((i = lower.indexOf(needle, at)) >= 0) {
            el.append(doc.createTextNode(text.slice(at,i)));
            const mark = doc.createElement('mark'); mark.textContent = text.slice(i,i+q.length); el.append(mark); at = i+q.length;
          }
          el.append(doc.createTextNode(text.slice(at)));
        }
        function excerpt(text,q) { text = text.replace(/\s+/g,' ').trim(); const i = Math.max(0,text.toLowerCase().indexOf(q.toLowerCase())), start = Math.max(0,i-28), end = Math.min(text.length,i+q.length+100); return (start?'…':'')+text.slice(start,end)+(end<text.length?'…':''); }
        function render(q) {
          results.setAttribute('aria-busy','false'); results.replaceChildren();
          summary.textContent = '检索结果 · ' + allRows.length + (scope === 'all' ? ' 段匹配会话' : ' 条匹配消息') + (sourceHasMore ? '（部分结果）' : '');
          if (!allRows.length) { state('没有找到匹配内容', '换一个关键词，或切换检索范围。'); return; }
          for (const row of allRows.slice(0,pageLimit)) {
            const b = doc.createElement('button'); b.type = 'button'; b.className = 'result-item';
            const arrow = doc.createElement('span'); arrow.className = 'result-arrow'; arrow.innerHTML = svg('arrow'); b.append(arrow);
            if (scope === 'all') { const title = doc.createElement('strong'); title.textContent = row.title; b.append(title); }
            const text = doc.createElement('div'); text.className = 'result-snippet'; highlighted(text,row.snippet,q); b.append(text);
            b.onclick = () => select(row); results.append(b);
          }
          if (allRows.length > pageLimit) { const more = doc.createElement('button'); more.className = 'more'; more.textContent = '显示更多结果'; more.onclick = () => { const top = results.scrollTop; pageLimit += 50; render(q); results.scrollTop = top; }; results.append(more); }
          if (sourceHasMore) { const p = doc.createElement('p'); p.className = 'search-limit'; p.textContent = '结果尚不完整：部分会话未读完或已达到结果上限，可重试或缩小范围。'; results.append(p); }
          paintPopup(panel);
        }
        // Keep prose/code runs separate so dropping a block never creates a false phrase.
        function searchableRuns(markdown, withCode) {
          const runs = []; let kind = null, lines = [], fence = null, indented = false, previousBlank = true;
          const emit = (type, text) => {
            if (type !== kind) { if (lines.length && (kind === 'prose' || withCode)) runs.push(lines.join('\n')); lines = []; kind = type; }
            lines.push(text);
          };
          for (const raw of markdown.split(/\r?\n/)) {
            // Blockquote prefixes are containers, not code indentation.
            const line = raw.replace(/^(?: {0,3}>[ \t]?)+/, '');
            if (fence) {
              const close = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
              if (close && close[1][0] === fence.char && close[1].length >= fence.length) { fence = null; kind = 'code'; previousBlank = true; }
              else emit('code',line);
              continue;
            }
            const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
            if (opening && !(opening[1][0] === '`' && opening[2].includes('`'))) {
              emit('code',''); fence = {char:opening[1][0],length:opening[1].length}; indented = false; continue;
            }
            const blank = /^\s*$/.test(line), codeIndent = /^(?: {4}| {0,3}\t)/.test(line);
            if (indented && blank) { emit('code',''); previousBlank = true; continue; }
            if (codeIndent && (indented || previousBlank)) { emit('code',line.replace(/^(?: {4}| {0,3}\t)/,'')); indented = true; }
            else { indented = false; emit('prose',line); }
            previousBlank = blank;
          }
          if (lines.length && (kind === 'prose' || withCode)) runs.push(lines.join('\n'));
          return runs;
        }
        async function readMessages(id,q,signal,alive,withCode) {
          return sessions.using(id,{source:'controllerOperation',signal},async reference => {
                  const binding = await reference.ready;
                  while (binding.eventSource.getSnapshot().hasMore) {
                    if (!alive()) return [];
                    const before = binding.eventSource.getSnapshot();
                    if (scope === 'current') summary.textContent = '正在翻阅历史消息…';
                    await binding.session.loadOlder();
                    if (!alive()) return [];
                    const after = binding.eventSource.getSnapshot();
                    if (after.hasMore && after.revision === before.revision) throw new Error('history unavailable');
                    // Yield between pages so closing and typing stay responsive.
                    await new Promise(resolve => win.setTimeout(resolve,0));
                  }
                  if (!alive()) return [];
                  const conversation = ctx.uiConversation.binding(binding);
                  conversation.activate('chat');
                  const chat = conversation.target('chat').getSnapshot();
                  if (!chat) throw new Error('chat unavailable');
                  return chat.order.flatMap(key => {
                    const n = chat.nodes.get(key), d = n?.data;
                    if (!n || !['user','steering','assistant-step'].includes(n.kind)) return [];
                    const blocks = n.kind === 'assistant-step' ? d.blocks : d.content;
                    const runs = (blocks || []).filter(b => (b.kind === 'text' || b.type === 'text') && typeof b.text === 'string').flatMap(b => searchableRuns(b.text,withCode));
                    const match = runs.find(text => text.toLowerCase().includes(q.toLowerCase()));
                    return match !== undefined ? [{sessionId:id,key:n.key,snippet:excerpt(match,q)}] : [];
                  });
          });
        }
        async function search() {
          cancel(); if (!open || destroyed) return;
          const gen = generation, q = query.value.trim(); activeId = currentId(); pageLimit = 50;
          panel.querySelector('[data-action="clear"]').hidden = !query.value;
          results.setAttribute('aria-busy','false');
          if (!q) { summary.textContent = '输入关键词开始查找'; state('想找哪句话？'); return; }
          const id = activeId, mode = scope, withCode = includeCode.checked;
          controller = new win.AbortController(); const signal = controller.signal;
          const alive = () => !destroyed && open && generation === gen && !signal.aborted && (mode !== 'current' || currentId() === id);
          summary.textContent = '正在查找…'; results.setAttribute('aria-busy','true'); state('正在查找…');
          timer = win.setTimeout(async () => {
            try {
              let rows, hasMore = false;
              if (mode === 'all') {
                // Native snippets cannot reliably distinguish prose from Markdown code.
                // Both scopes use the same local read/filter path for identical semantics.
                const catalog = sessions.list.getSnapshot(), byId = new Map();
                let failed = 0;
                for (let i = 0; i < catalog.ids.length; i++) {
                  if (!alive()) return;
                  const sid = catalog.ids[i]; summary.textContent = '正在翻阅会话 '+(i+1)+' / '+catalog.ids.length+'…';
                  try {
                    const found = await readMessages(sid,q,signal,alive,withCode);
                    if (!alive()) return;
                    if (found.length) byId.set(sid,{sessionId:sid,title:catalog.byId[sid]?.displayTitle || '未命名会话',snippet:found[0].snippet});
                  } catch (_) { if (!alive()) return; failed++; }
                  if (byId.size >= 50 && i+1 < catalog.ids.length) { hasMore = true; break; }
                }
                for (const sid of catalog.ids) { const title = catalog.byId[sid]?.displayTitle || ''; if (title.toLowerCase().includes(q.toLowerCase()) && !byId.has(sid)) byId.set(sid,{sessionId:sid,title,snippet:'会话名称匹配'}); }
                if (failed) { if (!byId.size) throw new Error('history unavailable'); hasMore = true; }
                rows = [...byId.values()];
              } else {
                if (!id) { summary.textContent = '尚未选择对话'; state('请先打开一段对话'); return; }
                rows = await readMessages(id,q,signal,alive,withCode);
              }
              if (!alive()) return; allRows = rows; sourceHasMore = hasMore; results.scrollTop = 0; render(q);
            } catch (_) { if (alive()) { results.setAttribute('aria-busy','false'); summary.textContent = '检索暂时不可用'; state('暂时没能读取对话','关键词已保留，可以重试。',true); } }
          },220);
        }
        async function select(row) {
          if (scope === 'all') {
            ctx.uiWorkspace.openSession(row.sessionId); activeId = row.sessionId; changeScope('current'); return;
          }
          const gen = generation;
          const selector = '[data-chat-node-key="'+win.CSS.escape(row.key)+'"]';
          let target;
          for (let n = 0; n < 20 && open && generation === gen; n++) {
            target = [...doc.querySelectorAll(selector)].find(el => el.getClientRects().length && !el.closest('[inert]'));
            if (target) break;
            await new Promise(resolve => win.setTimeout(resolve,50));
          }
          if (destroyed || !open || generation !== gen) return;
          if (!target || target.closest('[data-turn-process-hidden="true"]')) { tell('该消息暂未展开，请在对话中展开对应轮次。'); return; }
          setOpen(false); target.scrollIntoView({block:'center',behavior:'instant'});
          target.setAttribute('data-bulei-search-located',''); highlights.add(target);
          win.clearTimeout(highlightTimer); highlightTimer = win.setTimeout(() => { for (const el of highlights) el.removeAttribute('data-bulei-search-located'); highlights.clear(); },2200);
          tell('已定位原消息');
        }
        function changeScope(value) {
          scope = value; for (const b of panel.querySelectorAll('[data-scope]')) { b.setAttribute('aria-selected',String(b.dataset.scope === value)); b.tabIndex = b.dataset.scope === value ? 0 : -1; }
          results.setAttribute('aria-labelledby',value === 'current' ? 'bulei-current-tab' : 'bulei-all-tab'); search();
        }
        query.addEventListener('input',search);
        includeCode.addEventListener('change',search);
        panel.querySelector('[data-action="close"]').onclick = () => setOpen(false,true);
        panel.querySelector('[data-action="clear"]').onclick = () => { query.value = ''; search(); query.focus(); };
        for (const b of panel.querySelectorAll('[data-scope]')) {
          b.onclick = () => changeScope(b.dataset.scope);
          b.onkeydown = event => { if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return; event.preventDefault(); const next = event.key === 'Home' ? 'current' : event.key === 'End' ? 'all' : scope === 'all' ? 'current' : 'all'; changeScope(next); panel.querySelector('[data-scope="'+next+'"]').focus(); };
        }
        const outside = event => { if (open && !panel.contains(event.target) && !button?.contains(event.target)) setOpen(false); };
        const escape = event => { if (open && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpen(false,true); } };
        doc.addEventListener('pointerdown',outside); doc.addEventListener('keydown',escape,true);
        const stop = sessions.list.subscribe(() => { const id = currentId(); if (id !== activeId) { activeId = id; if (open && scope === 'current') search(); } });
        const size = new win.ResizeObserver(() => { if (open) paintPopup(panel); }); size.observe(panel);
        const otherPanel=e=>{if(e.detail!=='search')setOpen(false)};doc.addEventListener('bulei-panel-open',otherPanel);
        return {
          attach(el) { if (button === el) return; button = el; button.title = '查找与定位'; button.setAttribute('aria-label','蓝色书签：查找与定位'); button.setAttribute('aria-expanded',String(open)); button.setAttribute('aria-haspopup','dialog'); button.innerHTML = '<span class="bulei-bookmark-paper"></span>'+svg('search'); button.onclick = () => setOpen(!open); },
          dispose() { doc.removeEventListener('bulei-panel-open',otherPanel);destroyed = true; cancel(); stop(); size.disconnect(); win.clearTimeout(noticeTimer); win.clearTimeout(highlightTimer); for (const el of highlights) el.removeAttribute('data-bulei-search-located'); doc.removeEventListener('pointerdown',outside); doc.removeEventListener('keydown',escape,true); panel.remove(); notice.remove(); },
        };
      }


      // Immutable layout projection: only explicit user edits may change placements.
