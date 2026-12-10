const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const run = (name, context) => vm.runInContext(fs.readFileSync(path.join(__dirname, name), "utf8"), context);
class Element {
  constructor(tagName){ this.tagName = tagName; this.children = []; this.attributes = {}; this.events = {}; this.classes = new Set(); this.classList = {toggle: (key, yes) => yes ? this.classes.add(key) : this.classes.delete(key)}; }
  append(...nodes){this.children.push(...nodes)}
  setAttribute(name,value){this.attributes[name]=value}
  addEventListener(name,fn){this.events[name]=fn}
  all(tag){return this.children.flatMap(n=>[...(n.tagName===tag?[n]:[]),...n.all(tag)])}
}
const build = () => {
  const cases = new Element("div"), switcher = new Element("nav");
  const document = {createElement: tag => new Element(tag), querySelector: id => id==="#cases" ? cases : switcher};
  const context = vm.createContext({document});
  run("data.js", context);
  run("app.js", context);
  return {cases,switcher,items:context.threshold};
};
test("обе схемы независимы, у всех стрелок существуют узлы, имена и источники",()=>{
  const {items,switcher} = build();
  assert.equal(items.length,2);
  assert.notEqual(items[0].id,items[1].id);
  for (const [i,c] of items.entries()){
    const ids = new Set(c.nodes.map(n=>n[0]));
    assert.equal(ids.size,c.nodes.length);
    assert.ok(c.page && c.note);
    assert.equal(switcher.children[i].href,"#"+c.id);
    for(const n of c.nodes) assert.ok(n.every(Boolean));
    for(const [a,b,label] of c.edges) assert.ok(ids.has(a) && ids.has(b) && a!==b && label);
  }
});
test("нажатие меняет карточку и подсветку, в соседней схеме выбор остаётся",()=>{
  const {cases} = build();
  const [visits,wedding] = cases.children;
  const [host,,porter] = visits.all("button");
  const [mother,,,servants] = wedding.all("button");
  porter.events.click();
  assert.equal(host.attributes["aria-pressed"],"false");
  assert.equal(porter.attributes["aria-pressed"],"true");
  assert.equal(visits.all("h4")[0].textContent,"Швейцар");
  assert.equal(visits.all("li").filter(el=>el.classes.has("related")).length,1);
  assert.equal(mother.attributes["aria-pressed"],"true");
  servants.events.click();
  assert.equal(wedding.all("h4")[0].textContent,"Прислуга");
  assert.equal(wedding.all("li").filter(el=>el.classes.has("related")).length,1);
  assert.equal(porter.attributes["aria-pressed"],"true");
});

