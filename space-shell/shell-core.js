// Blank space shell core. No domain content. Host supplies data and actions.
export const clone = (v) => structuredClone(v);

export function validateConfig(c) {
  const errors = [];
  if (!c?.title) errors.push("title required");
  if (typeof c?.onFix !== "function") errors.push("onFix host chat callback required");
  if (!Array.isArray(c?.tabs) || !c.tabs.length) errors.push("tabs required");
  for (const t of c?.tabs ?? []) {
    if (!t.id || !t.label) errors.push("tab id and label required");
    for (const type of t.recordTypes ?? []) {
      if (!type.id || !type.label) errors.push("record type id and label required");
      if (!type.fields?.length) errors.push(`${type.id}: fields required for CRUD`);
      if (!type.fields?.some((f) => f.key === "title")) errors.push(`${type.id}: title field required`);
      if (type.primary && (type.primary.label.length > 16 || type.primary.label.trim().split(/\s+/).length > 2))
        errors.push(`${type.id}: primary label must be 1-2 words, 16 chars max`);
    }
  }
  if (c?.refresh && typeof c.refresh.run !== "function") errors.push("refresh needs a real run function");
  return errors;
}

export class ShellStore {
  constructor(records = {}) { this.records = clone(records); this.last = null; this.seq = 0; }
  list(type) { return this.records[type] ?? []; }
  create(type, values) {
    const rec = { id: values.id ?? `r${Date.now()}-${++this.seq}`, ...values };
    (this.records[type] ??= []).unshift(rec);
    this.last = { kind: "create", type, id: rec.id, label: `Added ${rec.title}` };
    return rec;
  }
  update(type, id, values) {
    const i = this.list(type).findIndex((r) => r.id === id);
    if (i < 0) throw new Error("record not found");
    const before = clone(this.records[type][i]);
    this.records[type][i] = { ...before, ...values, id };
    this.last = { kind: "update", type, id, before, label: `Updated ${this.records[type][i].title}` };
    return this.records[type][i];
  }
  remove(type, id) {
    const i = this.list(type).findIndex((r) => r.id === id);
    if (i < 0) throw new Error("record not found");
    const [before] = this.records[type].splice(i, 1);
    this.last = { kind: "delete", type, id, before, index: i, label: `Deleted ${before.title}` };
    return before;
  }
  undo() {
    const l = this.last; if (!l) return false;
    if (l.kind === "create") this.records[l.type] = this.list(l.type).filter((r) => r.id !== l.id);
    if (l.kind === "update") { const i = this.list(l.type).findIndex((r) => r.id === l.id); if (i >= 0) this.records[l.type][i] = l.before; }
    if (l.kind === "delete") this.records[l.type].splice(Math.min(l.index, this.list(l.type).length), 0, l.before);
    this.last = null; return true;
  }
  search(type, q) {
    q = q.trim().toLowerCase();
    return q ? this.list(type).filter((r) => Object.values(r).join(" ").toLowerCase().includes(q)) : this.list(type);
  }
}
export const isCompleted = (r) => Boolean(r.completedAt || r.completed);
export const accessibleName = (label, title) => `${label} ${title}`;
