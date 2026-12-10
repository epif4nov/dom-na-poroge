const make = (tag, value, cls) => {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (cls) node.className = cls;
  return node;
};
const createCase = (item, index) => {
  const names = new Map(item.nodes.map(([id, name]) => [id, name]));
  const section = make("article", "", "case");
  section.id = item.id;
  const number = make("p", "0" + (index + 1) + " / " + item.place, "eyebrow");
  section.append(number, make("h3", item.title));
  const grid = make("div", "", "grid");
  const diagram = make("section", "", "diagram");
  diagram.setAttribute("aria-label", "Интерактивная схема связей");
  const title = make("p", "Участники", "label");
  const row = make("div", "", "nodes");
  const list = make("ul", "", "edges");
  const detail = make("div", "", "detail");
  const detailName = make("h4");
  const role = make("p", "", "role");
  const fact = make("p");
  const panel = make("div");
  panel.setAttribute("aria-live", "polite");
  panel.setAttribute("aria-atomic", "true");
  panel.append(role, detailName, fact);
  const cite = make("a", item.page, "cite");
  cite.href = "#sources";
  detail.append(make("p", "По изложению Шокаревой", "label"), panel, cite,
    make("p", "Как это можно прочитать", "label reading"), make("p", item.note));
  const selects = new Map();
  const links = item.edges.map(([from, to, explanation]) => {
    const li = make("li", "", "edge");
    const line = make("div", "", "line");
    line.append(make("span", names.get(from)), make("span", "→", "arrow"), make("span", names.get(to)));
    li.append(line, make("span", explanation, "relation"));
    list.append(li);
    return {from, to, li};
  });
  const activate = id => {
    const [, name, kind, description] = item.nodes.find(n => n[0] === id);
    role.textContent = kind;
    detailName.textContent = name;
    fact.textContent = description;
    selects.forEach((button, key) => button.setAttribute("aria-pressed", String(key === id)));
    links.forEach(({from, to, li}) => li.classList.toggle("related", from === id || to === id));
  };
  item.nodes.forEach(([id, name]) => {
    const button = make("button", name);
    button.type = "button";
    button.setAttribute("aria-controls", item.id + "-detail");
    button.addEventListener("click", () => activate(id));
    row.append(button);
    selects.set(id, button);
  });
  detail.id = item.id + "-detail";
  activate(item.nodes[0][0]);
  diagram.append(title, row, make("p", "Связи · стрелка указывает направление", "label links"), list);
  grid.append(diagram, detail);
  section.append(grid);
  return section;
};
threshold.forEach((item, index) => {
  const link = make("a", "0" + (index + 1) + " · " + item.title);
  link.href = "#" + item.id;
  document.querySelector("#switcher").append(link);
  document.querySelector("#cases").append(createCase(item, index));
});
