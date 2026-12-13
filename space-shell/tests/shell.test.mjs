import test from "node:test"; import assert from "node:assert/strict"; import {readFileSync} from "node:fs";
import {ShellStore,validateConfig,isCompleted} from "../shell-core.js";
const css=readFileSync(new URL("../shell.css",import.meta.url),"utf8");
const js=readFileSync(new URL("../shell.js",import.meta.url),"utf8");
const cfg={title:"X",onFix(){},tabs:[{id:"a",label:"A",recordTypes:[{id:"items",label:"Item",primary:{label:"Act"},fields:[{key:"title",label:"Title"}]}]}]};
test("CRUD and Undo create update delete",()=>{const s=new ShellStore({items:[{id:"1",title:"One"}]});
 const r=s.create("items",{title:"Two"}); assert.equal(s.list("items").length,2); s.undo(); assert.equal(s.list("items").length,1);
 s.update("items","1",{title:"Changed"}); assert.equal(s.list("items")[0].title,"Changed"); s.undo(); assert.equal(s.list("items")[0].title,"One");
 s.remove("items","1"); assert.equal(s.list("items").length,0); s.undo(); assert.equal(s.list("items")[0].title,"One");});
test("search and completed",()=>{const s=new ShellStore({items:[{id:"1",title:"Alpha"},{id:"2",title:"Beta",completedAt:"Dec 12"}]});
 assert.equal(s.search("items","alp").length,1); assert.ok(isCompleted(s.list("items")[1]));});
test("config rejects fake refresh, missing Fix, huge labels",()=>{assert.deepEqual(validateConfig(cfg),[]);
 assert.ok(validateConfig({...cfg,refresh:{}}).length); assert.ok(validateConfig({...cfg,onFix:null}).length);
 const bad={...cfg,tabs:[{id:"a",label:"A",recordTypes:[{id:"items",label:"Item",primary:{label:"Set up the whole record now"},fields:[{key:"title",label:"Title"}]}]}]}; assert.ok(validateConfig(bad).length);});
test("geometry: 44 hit, 28 drawn, right actions, no bright fill",()=>{
 assert.match(css,/--ss-hit:2\.75rem/); assert.match(css,/\.ss-drawn\{[^}]*min-height:1\.75rem/);
 assert.match(css,/\.ss-actions\{[^}]*justify-content:flex-end/); assert.doesNotMatch(css,/ss-drawn--primary\{[^}]*background/);
 assert.match(css,/overflow-x:auto/); assert.match(css,/50dvh/); assert.match(css,/prefers-reduced-motion/); assert.match(css,/safe-area-inset/);});
test("row order Delete Edit primary and required views",()=>{
 const a=js.indexOf('data-delete'),b=js.indexOf('data-edit'),c=js.indexOf('data-primary'); assert.ok(a<b&&b<c);
 for(const x of ["Settings","How This Works","Chat Log","aria-busy","Escape","data-cancel","Fix, start new chat","Last updated"]) assert.ok(js.includes(x),x);
 assert.doesNotMatch(js,/textarea[^>]*chat/i);});
test("density targets at four widths, arithmetic",()=>{
 // chrome 48+50, tools 60, simple row 97 target from design. Browser render still required in host.
 const cases=[[320,568,3],[360,800,5],[390,844,5],[430,932,6]];
 for(const [w,h,n] of cases) assert.ok(Math.floor((h-48-50-60)/97)>=n,`${w}x${h}`);});
test("200 percent reflow hooks",()=>{assert.match(css,/flex-wrap:wrap/); assert.match(css,/min-width:min\(12rem,100%\)/); assert.doesNotMatch(css,/\.ss-row\{[^}]*height:/);});
