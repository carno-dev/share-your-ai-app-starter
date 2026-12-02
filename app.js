// Packing List: a tiny, dependency-free trip packing app.
// All state lives in one object saved to localStorage under STORAGE_KEY.
"use strict";

const STORAGE_KEY = "packing-list:v1";

const CATEGORIES = ["Clothes", "Toiletries", "Tech", "Documents", "Health", "Other"];

// Starter templates shown in the "New trip" dialog. Add your own here.
const TEMPLATES = {
  weekend: {
    label: "Weekend away",
    items: {
      Clothes: ["T-shirts", "Jeans", "Sleepwear", "Underwear", "Socks", "Light jacket"],
      Toiletries: ["Toothbrush", "Toothpaste", "Deodorant", "Shampoo"],
      Tech: ["Phone charger", "Headphones"],
      Documents: ["ID", "Wallet", "Keys"],
      Health: ["Any medication"],
    },
  },
  beach: {
    label: "Beach holiday",
    items: {
      Clothes: ["Swimsuit", "Sandals", "Sun hat", "Shorts", "Cover-up"],
      Toiletries: ["Sunscreen", "After-sun", "Toothbrush", "Toothpaste"],
      Tech: ["Phone charger", "Waterproof phone pouch"],
      Documents: ["Passport", "Travel insurance", "Booking confirmations"],
      Health: ["Insect repellent", "Plasters"],
      Other: ["Sunglasses", "Beach towel", "Book"],
    },
  },
  work: {
    label: "Work trip",
    items: {
      Clothes: ["Smart shirts", "Smart shoes", "Blazer"],
      Toiletries: ["Toothbrush", "Toothpaste", "Razor"],
      Tech: ["Laptop", "Laptop charger", "Phone charger", "Travel adapter"],
      Documents: ["ID", "Tickets", "Hotel confirmation", "Business cards"],
      Other: ["Notebook", "Pen"],
    },
  },
  blank: { label: "Empty list", items: {} },
};

// ---------- state ----------

const uid = () => Math.random().toString(36).slice(2, 10);

function tripFromTemplate(name, templateKey) {
  const t = TEMPLATES[templateKey] || TEMPLATES.blank;
  const items = [];
  for (const [category, names] of Object.entries(t.items)) {
    for (const text of names) items.push({ id: uid(), text, category, packed: false });
  }
  return { id: uid(), name, items };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.trips) && saved.trips.length) return saved;
  } catch {
    /* storage blocked or corrupt: fall through to a fresh start */
  }
  const first = tripFromTemplate("Weekend away", "weekend");
  return { trips: [first], currentId: first.id, filter: "all" };
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode etc.: the app still works for this session */
  }
}

const currentTrip = () => state.trips.find((t) => t.id === state.currentId) || state.trips[0];

// ---------- DOM ----------

const $ = (id) => document.getElementById(id);
const el = {
  tripSelect: $("trip-select"),
  tripName: $("trip-name"),
  progressText: $("progress-text"),
  ring: $("progress-ring"),
  ringFill: $("ring-fill"),
  ringLabel: $("ring-label"),
  addForm: $("add-form"),
  addItem: $("add-item"),
  addCategory: $("add-category"),
  list: $("list"),
  empty: $("empty"),
  dialog: $("new-trip-dialog"),
  newTripForm: $("new-trip-form"),
  newTripName: $("new-trip-name"),
  templateOptions: $("template-options"),
  toast: $("toast"),
};

function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
}

let toastTimer;
function toast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2200);
}

// ---------- render ----------

function render() {
  const trip = currentTrip();
  state.currentId = trip.id;

  // trip picker
  el.tripSelect.replaceChildren(
    ...state.trips.map((t) => h("option", { value: t.id, selected: t.id === trip.id }, t.name))
  );
  if (document.activeElement !== el.tripName) el.tripName.value = trip.name;

  // progress
  const total = trip.items.length;
  const packed = trip.items.filter((i) => i.packed).length;
  const pct = total ? Math.round((packed / total) * 100) : 0;
  const circumference = 2 * Math.PI * 16;
  el.ringFill.style.strokeDasharray = `${circumference}`;
  el.ringFill.style.strokeDashoffset = `${circumference * (1 - pct / 100)}`;
  el.ringLabel.textContent = `${pct}%`;
  el.ring.setAttribute("aria-label", `${pct}% packed`);
  el.ring.classList.toggle("done", total > 0 && packed === total);
  el.progressText.textContent = !total
    ? "No items yet"
    : packed === total
      ? `All ${total} items packed. Have a great trip!`
      : `${packed} of ${total} packed · ${total - packed} to go`;

  // filters
  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.filter === state.filter));
  });

  // list grouped by category
  const visible = trip.items.filter((i) =>
    state.filter === "todo" ? !i.packed : state.filter === "packed" ? i.packed : true
  );
  const groups = CATEGORIES.map((c) => [c, visible.filter((i) => i.category === c)]).filter(
    ([, items]) => items.length
  );

  el.list.replaceChildren(
    ...groups.map(([category, items]) => {
      const all = trip.items.filter((i) => i.category === category);
      const done = all.filter((i) => i.packed).length;
      const headingId = `cat-${category}`;
      return h(
        "section",
        { class: "group card", "aria-labelledby": headingId },
        h(
          "h2",
          { class: "group-title", id: headingId },
          category,
          h("span", { class: "count" }, `${done}/${all.length}`)
        ),
        h("ul", { class: "items" }, ...items.map(renderItem))
      );
    })
  );

  el.empty.hidden = visible.length > 0;
  if (!visible.length && total) {
    el.empty.textContent =
      state.filter === "todo" ? "Everything is packed. Nice." : "Nothing packed yet.";
  } else {
    el.empty.textContent =
      "Nothing here yet. Add your first item above, or start a new trip from a template.";
  }
  save();
}

function renderItem(item) {
  const checkboxId = `item-${item.id}`;
  return h(
    "li",
    { class: `item${item.packed ? " packed" : ""}` },
    h("input", {
      type: "checkbox",
      id: checkboxId,
      checked: item.packed,
      onchange: () => {
        item.packed = !item.packed;
        render();
      },
    }),
    h("label", { htmlFor: checkboxId }, item.text),
    h(
      "button",
      {
        type: "button",
        class: "remove",
        "aria-label": `Remove ${item.text}`,
        title: "Remove",
        onclick: () => removeItem(item.id),
      },
      "×"
    )
  );
}

// ---------- actions ----------

function removeItem(id) {
  const trip = currentTrip();
  const index = trip.items.findIndex((i) => i.id === id);
  if (index === -1) return;
  const [removed] = trip.items.splice(index, 1);
  render();
  toast(`Removed “${removed.text}”`);
}

el.addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = el.addItem.value.trim();
  if (!text) return;
  currentTrip().items.push({ id: uid(), text, category: el.addCategory.value, packed: false });
  el.addItem.value = "";
  el.addItem.focus();
  render();
});

el.tripSelect.addEventListener("change", () => {
  state.currentId = el.tripSelect.value;
  render();
});

el.tripName.addEventListener("input", () => {
  currentTrip().name = el.tripName.value.trim() || "Untitled trip";
  render();
});

document.querySelectorAll("[data-filter]").forEach((b) =>
  b.addEventListener("click", () => {
    state.filter = b.dataset.filter;
    render();
  })
);

$("uncheck-btn").addEventListener("click", () => {
  currentTrip().items.forEach((i) => (i.packed = false));
  render();
  toast("Everything unchecked");
});

$("copy-btn").addEventListener("click", async () => {
  const trip = currentTrip();
  const lines = [trip.name, ""];
  for (const c of CATEGORIES) {
    const items = trip.items.filter((i) => i.category === c);
    if (!items.length) continue;
    lines.push(`${c}:`, ...items.map((i) => `${i.packed ? "[x]" : "[ ]"} ${i.text}`), "");
  }
  try {
    await navigator.clipboard.writeText(lines.join("\n").trim());
    toast("Copied. Paste it anywhere.");
  } catch {
    toast("Couldn't copy in this browser");
  }
});

$("delete-trip-btn").addEventListener("click", () => {
  const trip = currentTrip();
  if (!confirm(`Delete “${trip.name}”? This can't be undone.`)) return;
  state.trips = state.trips.filter((t) => t.id !== trip.id);
  if (!state.trips.length) state.trips.push(tripFromTemplate("My trip", "blank"));
  state.currentId = state.trips[0].id;
  render();
});

// new trip dialog
$("new-trip-btn").addEventListener("click", () => {
  el.newTripForm.reset();
  el.dialog.showModal();
  el.newTripName.focus();
});
$("cancel-trip-btn").addEventListener("click", () => el.dialog.close());
el.newTripForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = el.newTripName.value.trim();
  if (!name) return;
  const template = new FormData(el.newTripForm).get("template") || "blank";
  const trip = tripFromTemplate(name, template);
  state.trips.push(trip);
  state.currentId = trip.id;
  state.filter = "all";
  el.dialog.close();
  render();
  toast(`Created “${name}”`);
});

// ---------- boot ----------

el.addCategory.replaceChildren(...CATEGORIES.map((c) => h("option", { value: c }, c)));
el.templateOptions.replaceChildren(
  ...Object.entries(TEMPLATES).map(([key, t], i) =>
    h(
      "label",
      { class: "template" },
      h("input", { type: "radio", name: "template", value: key, checked: i === 0 }),
      h("span", {}, t.label)
    )
  )
);

render();
