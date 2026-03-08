const KEY = "einkaufsplan_v1";

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(items));
}

let items = load();

const form        = document.getElementById("add-form");
const inputName   = document.getElementById("input-name");
const inputQty    = document.getElementById("input-qty");
const inputUnit   = document.getElementById("input-unit");
const inputCat    = document.getElementById("input-cat");
const container   = document.getElementById("list-container");
const emptyMsg    = document.getElementById("empty");
const clearBtn    = document.getElementById("clear-done");
const progressEl  = document.getElementById("progress-text");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = inputName.value.trim();
  if (!name) return;

  items.push({
    id:   crypto.randomUUID(),
    name,
    qty:  inputQty.value.trim(),
    unit: inputUnit.value.trim(),
    cat:  inputCat.value,
    done: false,
  });

  inputName.value = "";
  inputQty.value  = "";
  inputUnit.value = "";
  inputName.focus();

  save();
  render();
});

function toggle(id) {
  const item = items.find(i => i.id === id);
  if (item) { item.done = !item.done; save(); render(); }
}

function remove(id) {
  items = items.filter(i => i.id !== id);
  save();
  render();
}

clearBtn.addEventListener("click", () => {
  items = items.filter(i => !i.done);
  save();
  render();
});

function render() {
  container.innerHTML = "";

  const total = items.length;
  const done  = items.filter(i => i.done).length;

  emptyMsg.style.display   = total === 0 ? "block" : "none";
  clearBtn.style.display   = done > 0    ? "block" : "none";
  progressEl.textContent   = total > 0   ? `${done} / ${total} erledigt` : "";

  // Gruppe nach Kategorie
  const cats = {};
  items.forEach(item => {
    if (!cats[item.cat]) cats[item.cat] = [];
    cats[item.cat].push(item);
  });

  Object.entries(cats).forEach(([cat, catItems]) => {
    const group = document.createElement("div");
    group.className = "category-group";

    const title = document.createElement("div");
    title.className = "category-title";
    title.textContent = cat;
    group.appendChild(title);

    const list = document.createElement("div");
    list.className = "item-list";

    catItems.forEach(item => {
      const card = document.createElement("div");
      card.className = "item" + (item.done ? " done" : "");

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = item.done;
      cb.addEventListener("change", () => toggle(item.id));

      const nameEl = document.createElement("span");
      nameEl.className = "item-name";
      nameEl.textContent = item.name;

      const qtyEl = document.createElement("span");
      qtyEl.className = "item-qty";
      qtyEl.textContent = [item.qty, item.unit].filter(Boolean).join(" ");

      const del = document.createElement("button");
      del.className = "delete-btn";
      del.textContent = "✕";
      del.title = "Löschen";
      del.addEventListener("click", () => remove(item.id));

      card.appendChild(cb);
      card.appendChild(nameEl);
      card.appendChild(qtyEl);
      card.appendChild(del);
      list.appendChild(card);
    });

    group.appendChild(list);
    container.appendChild(group);
  });
}

render();
