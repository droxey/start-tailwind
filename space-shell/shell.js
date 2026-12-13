import { ShellStore, validateConfig, isCompleted, accessibleName } from "./shell-core.js";
const esc=(s="")=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icon=(d)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
const I={menu:icon("M4 7h16M4 12h16M4 17h16"),refresh:icon("M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5"),wrench:icon("M14 7a4 4 0 0 1 5-4l-3 3 1 3 3-1a4 4 0 0 1-5 5L7 21l-3-3 8-8a4 4 0 0 1 2-3z"),chat:icon("M4 5h16v11H8l-4 4z"),dot:icon("M5 12h14")};
export function mountShell(root, config){
  const errors=validateConfig(config); if(errors.length) throw new Error(errors.join(". "));
  const store=new ShellStore(config.records??{});
  let view=config.tabs[0].id, query="", busy=false, notice="", opener=null;
  root.className="ss";
  const tab=()=>config.tabs.find(t=>t.id===view);
  const persist=async()=>{ if(config.onChange) await config.onChange(store.records); };
  function hit(label,cls,attrs="",drawn=label){const d=[cls.includes("head")&&"ss-drawn--head",cls.includes("primary")&&"ss-drawn--primary",cls.includes("danger")&&"ss-drawn--danger"].filter(Boolean).join(" ");return `<button class="ss-hit" ${attrs}><span class="ss-drawn ${d}">${drawn}</span></button>`}
  function rows(t){
    return (t.recordTypes??[]).map(type=>{
      const recs=store.search(type.id,query);
      return `<section aria-label="${esc(type.label)}"><div class="ss-tools">
        ${type.search===false?"":`<label class="ss-note" for="q-${type.id}">Search</label><input id="q-${type.id}" data-search type="search" value="${esc(query)}" placeholder="Search ${store.list(type.id).length} records">`}
        ${hit("Add","head primary",`data-add="${type.id}" aria-label="Add ${esc(type.label)}"`)}
        </div>
        ${recs.length?recs.map(r=>{const done=isCompleted(r);const primary=done?(r.completedLabel??"Done"):type.primary?.label;
          return `<article class="ss-row ${done?"ss-done":""}">
          <button class="ss-read" data-read="${type.id}:${r.id}" aria-label="${esc(accessibleName("Open",r.title))}">
            <span class="ss-row-top"><h3>${esc(r.title)}</h3><span class="ss-status">${esc(done?`Done ${r.completedAt??""}`.trim():(r.status??""))}</span></span>
            ${r.description?`<span class="ss-desc">${esc(r.description)}</span>`:""}</button>
          <div class="ss-actions">
            <span class="ss-danger-wrap">${hit("Delete","danger",`data-delete="${type.id}:${r.id}" aria-label="${esc(accessibleName("Delete",r.title))}"`)}</span>
            ${hit("Edit","",`data-edit="${type.id}:${r.id}" aria-label="${esc(accessibleName("Edit",r.title))}"`)}
            ${primary?hit(primary,"primary",done?`disabled aria-label="${esc(primary+" "+r.title)}"`:`data-primary="${type.id}:${r.id}" aria-label="${esc(accessibleName(primary,r.title))}"`):""}
          </div></article>`}).join(""):`<p>No records yet. Use Add.</p>`}
      </section>`}).join("");
  }
  function special(){
    if(view==="how"){const h=config.how??{};return `<h2>How This Works</h2><div class="ss-boxes">${(h.pieces??[]).map((p,i)=>`<button class="ss-box" data-piece="${i}"><strong>${i+1}. ${esc(p.title)}</strong><br>${esc(p.line)}</button>`).join("")}</div><p id="ss-piece" aria-live="polite"></p><h3>Why it exists</h3><p>${esc(h.why??"")}</p><h3>How it flows</h3><ol>${(h.flow??[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ol><h3>Muse and Dani</h3><p>${esc(h.roles??"")}</p><h3>Limits</h3><p>${esc(h.limits??"The host controls install and system chrome. No service worker or offline cache claim.")}</p>`}
    if(view==="chat") return `<h2>Chat Log</h2>${(config.chatLog??[]).length?(config.chatLog).map(c=>`<article class="ss-row"><h3>${esc(c.title)}</h3><p class="ss-desc">${esc(c.when??"")}</p></article>`).join(""):"<p>No chats logged yet.</p>"}`;
    if(view==="config") return `<h2>Config</h2><div class="ss-long" tabindex="0">${esc(config.configText??"Settings for this space.")}</div>`;
    return rows(tab());
  }
  function render(focus){
    root.innerHTML=`
    <header class="ss-header">
      <button class="ss-hit" data-menu aria-label="Menu, open navigation" aria-expanded="false">${I.menu}</button>
      <h1 class="ss-title" title="${esc(config.title)}">${esc(config.title)}</h1>
      ${store.last?`<span class="ss-last" title="${esc(store.last.label)}">${esc(store.last.label)}</span>`:""}
      ${hit("Undo","head",`data-undo ${store.last?"":"disabled"} aria-label="Undo${store.last?", "+esc(store.last.label):""}"`)}
      ${hit("Fix","head primary",`data-fix aria-label="Fix, start new chat"`,I.chat+" Fix")}
    </header>
    <nav class="ss-tabs" aria-label="Space">
      <div class="ss-tabs-left" role="tablist">${config.tabs.map(t=>`<button class="ss-tab" role="tab" data-tab="${t.id}" aria-selected="${view===t.id}">${t.icon??I.dot}<span>${esc(t.label)}</span></button>`).join("")}</div>
      ${config.refresh?`<button class="ss-hit ss-refresh" data-refresh aria-label="${esc(config.refresh.label??"Refresh")}" aria-busy="${busy}" ${busy?"disabled":""}>${I.refresh}</button>`:""}
      <button class="ss-tab ss-settings" data-settings aria-haspopup="menu" aria-expanded="false" aria-label="Settings, Config, How This Works, and Chat Log">${I.wrench}<span>Settings</span></button>
    </nav>
    <div class="ss-menu" role="menu" hidden>${[["config","Config"],["how","How This Works"],["chat","Chat Log"]].map(([id,l])=>`<button role="menuitem" data-tab="${id}">${l}</button>`).join("")}</div>
    <aside class="ss-drawer" hidden aria-label="Navigation"><button data-close>Close</button>${[...config.tabs.map(t=>[t.id,t.label]),["config","Config"],["how","How This Works"],["chat","Chat Log"]].map(([id,l])=>`<button data-tab="${id}">${esc(l)}</button>`).join("")}</aside>
    <main class="ss-main">${notice?`<p role="status">${esc(notice)}</p>`:""}${special()}</main>
    <footer class="ss-footer">${config.updatedAt?`Last updated ${esc(config.updatedAt)}`:""}</footer>
    <dialog class="ss-dialog" aria-labelledby="ss-dialog-title"></dialog>`;
    bind(); if(focus) root.querySelector(focus)?.focus();
  }
  const find=(s)=>{const [typeId,id]=s.split(":");const type=config.tabs.flatMap(t=>t.recordTypes??[]).find(t=>t.id===typeId);return {type,rec:store.list(typeId).find(r=>r.id===id)}};
  function dialog(html,focusSel){const d=root.querySelector("dialog");d.innerHTML=html;d.showModal();d.querySelector(focusSel)?.focus();
    d.addEventListener("close",()=>opener?.focus(),{once:true}); return d;}
  function form(type,rec={}){
    const d=dialog(`<h2 id="ss-dialog-title">${rec.id?"Edit":"Add"} ${esc(type.label)}</h2><form method="dialog" novalidate>
      ${type.fields.map(f=>`<label for="f-${f.key}">${esc(f.label)}</label>
      ${f.type==="textarea"?`<textarea id="f-${f.key}" name="${f.key}" ${f.maxLength?`maxlength="${f.maxLength}"`:""}>${esc(rec[f.key]??"")}</textarea>`:`<input id="f-${f.key}" name="${f.key}" type="${f.type??"text"}" value="${esc(rec[f.key]??"")}" ${f.maxLength?`maxlength="${f.maxLength}"`:""}>`}
      ${f.maxLength?`<span class="ss-count" data-count="${f.key}"></span>`:""}`).join("")}
      <p class="ss-error" role="alert"></p><div class="ss-actions"><button class="ss-hit" value="cancel" formnovalidate><span class="ss-drawn">Cancel</span></button>
      <button class="ss-hit" data-save><span class="ss-drawn ss-drawn--primary">Save</span></button></div></form>`,"input,textarea");
    const update=()=>d.querySelectorAll("[data-count]").forEach(c=>{const f=type.fields.find(x=>x.key===c.dataset.count);c.textContent=`${d.querySelector(`[name="${f.key}"]`).value.length} / ${f.maxLength}`});
    d.addEventListener("input",update);update();
    d.querySelector("[data-save]").onclick=async(e)=>{e.preventDefault();const values=Object.fromEntries(new FormData(d.querySelector("form")));
      if(!values.title?.trim()){d.querySelector(".ss-error").textContent="Title is required. Fix it here and save again.";return}
      rec.id?store.update(type.id,rec.id,values):store.create(type.id,values);await persist();d.close();render()};
  }
  function bind(){
    root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{view=b.dataset.tab;query="";render()});
    root.querySelector("[data-fix]").onclick=()=>config.onFix({title:config.title,view,records:store.records});
    root.querySelector("[data-undo]").onclick=async()=>{if(store.undo())await persist();render()};
    const menu=root.querySelector(".ss-menu"),settings=root.querySelector("[data-settings]");
    settings.onclick=()=>{menu.hidden=!menu.hidden;settings.setAttribute("aria-expanded",String(!menu.hidden));if(!menu.hidden)menu.querySelector("button").focus()};
    const drawer=root.querySelector(".ss-drawer"),menuBtn=root.querySelector("[data-menu]");
    menuBtn.onclick=()=>{drawer.hidden=false;menuBtn.setAttribute("aria-expanded","true");drawer.querySelector("button").focus()};
    root.querySelector("[data-close]").onclick=()=>{drawer.hidden=true;menuBtn.setAttribute("aria-expanded","false");menuBtn.focus()};
    root.onkeydown=(e)=>{if(e.key==="Escape"){if(!menu.hidden){menu.hidden=true;settings.focus()} if(!drawer.hidden){drawer.hidden=true;menuBtn.focus()}}};
    const r=root.querySelector("[data-refresh]");
    if(r)r.onclick=async()=>{if(busy)return;busy=true;notice="";render();try{const out=await config.refresh.run();if(out?.records)store.records=out.records;if(out?.updatedAt)config.updatedAt=out.updatedAt;notice=out?.message??"Updated."}catch{notice="Refresh failed. Last good records stay visible."}busy=false;render()};
    root.querySelectorAll("[data-search]").forEach(i=>i.oninput=()=>{query=i.value;const id=i.id;render("#"+id);const n=root.querySelector("#"+id);n.setSelectionRange(query.length,query.length)});
    root.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{opener=b;form(config.tabs.flatMap(t=>t.recordTypes??[]).find(t=>t.id===b.dataset.add))});
    root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{opener=b;const {type,rec}=find(b.dataset.edit);form(type,rec)});
    root.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>{opener=b;const {type,rec}=find(b.dataset.read);
      dialog(`<h2 id="ss-dialog-title">${esc(rec.title)}</h2><div class="ss-long" tabindex="0">${type.fields.map(f=>`<p><strong>${esc(f.label)}:</strong> ${esc(rec[f.key]??"")}</p>`).join("")}</div><form method="dialog"><div class="ss-actions"><button class="ss-hit"><span class="ss-drawn ss-drawn--primary">Close</span></button></div></form>`,"button")});
    root.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{opener=b;const {type,rec}=find(b.dataset.delete);
      const d=dialog(`<h2 id="ss-dialog-title">Delete ${esc(rec.title)}?</h2><p>Undo can restore it.</p><div class="ss-actions">
      <button class="ss-hit" data-cancel><span class="ss-drawn">Cancel</span></button>
      <button class="ss-hit" data-confirm aria-label="Delete ${esc(rec.title)}"><span class="ss-drawn ss-drawn--danger">Delete</span></button></div>`,"[data-cancel]");
      d.querySelector("[data-cancel]").onclick=()=>d.close();
      d.querySelector("[data-confirm]").onclick=async()=>{store.remove(type.id,rec.id);await persist();d.close();render()}});
    root.querySelectorAll("[data-primary]").forEach(b=>b.onclick=async()=>{const {type,rec}=find(b.dataset.primary);
      if(type.primary.run) await type.primary.run(rec); else config.onFix({title:config.title,view,record:rec,action:type.primary.label})});
    root.querySelectorAll("[data-piece]").forEach(b=>b.onclick=()=>{root.querySelector("#ss-piece").textContent=config.how.pieces[+b.dataset.piece].lesson??""});
  }
  render(); return {store,render};
}
