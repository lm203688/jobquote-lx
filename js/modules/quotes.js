/* JobQuote business module: job estimate quotes (materials + labor + margin -> total).
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }.
   ctx.db / ctx.limit are attached by earlier factory modules. Manual-entry limit is soft.
   AI is Phase 2 (optional Gemini); this module has no AI UI. */
import { makeLimit } from './limit.js';

const STATUSES = ['draft', 'sent', 'accepted', 'rejected'];

export const MODULE = {
  id: 'quotes',
  title: 'Quotes',
  order: 70,
  async init(ctx) {
    const api = makeQuotes(ctx.config, ctx);
    ctx.quotes = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makeQuotes(config, ctx) {
  const cfg = config || {};
  const manualLimit = makeLimit({ prefix: cfg.limitPrefix || 'jobquote_manual_', max: cfg.manualMax || 10 });
  let editingId = null;

  function statusLabel(s) { s = s || 'draft'; return s.charAt(0).toUpperCase() + s.slice(1); }
  function money(v) { return '$' + (Number(v) || 0).toFixed(2); }
  function round2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function calcTotal(materials, hours, rate, margin) {
    const labor = (Number(hours) || 0) * (Number(rate) || 0);
    const subtotal = (Number(materials) || 0) + labor;
    return round2(subtotal * (1 + (Number(margin) || 0) / 100));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function nowIso() { return new Date().toISOString(); }

  async function list() {
    const rows = await ctx.db.getAll('quotes');
    return rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  async function add(rec) {
    if (!ctx.pro.isPro() && !manualLimit.canUse()) {
      return { ok: false, error: 'Manual-entry limit reached for this month (up to ' + manualLimit.max + '). Pro removes the limit.' };
    }
    rec = Object.assign({ status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }, rec);
    rec.total = calcTotal(rec.materials, rec.hours, rec.rate, rec.margin);
    const id = await ctx.db.add('quotes', rec);
    manualLimit.recordUsage();
    return { ok: true, id };
  }

  async function update(id, changes) {
    changes.updatedAt = nowIso();
    changes.total = calcTotal(changes.materials, changes.hours, changes.rate, changes.margin);
    return ctx.db.update('quotes', id, changes);
  }

  async function remove(id) { return ctx.db.remove('quotes', id); }

  function render(el) {
    el.innerHTML =
      '<div class="panel narrow">' +
        '<h2>Quotes</h2>' +
        '<div class="row between"><p class="muted small" data-x="limits"></p>' +
        '<button class="ghost" data-x="upgrade">Upgrade to Pro ($24)</button></div>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3 data-x="formTitle">New quote</h3>' +
        '<div class="grid2">' +
          '<label><span>Client</span><input data-x="client" placeholder="Acme Corp" /></label>' +
          '<label><span>Project</span><input data-x="project" placeholder="Deck repair" /></label>' +
        '</div>' +
        '<div class="grid2">' +
          '<label><span>Materials (USD)</span><input data-x="materials" type="number" min="0" step="0.01" value="0" /></label>' +
          '<label><span>Labor hours</span><input data-x="hours" type="number" min="0" step="0.5" value="0" /></label>' +
        '</div>' +
        '<div class="grid2">' +
          '<label><span>Rate (USD/hr)</span><input data-x="rate" type="number" min="0" step="0.5" value="0" /></label>' +
          '<label><span>Margin (%)</span><input data-x="margin" type="number" min="0" step="1" value="15" /></label>' +
        '</div>' +
        '<label><span>Status</span><select data-x="status">' +
          STATUSES.map((s) => '<option value="' + s + '">' + statusLabel(s) + '</option>').join('') +
        '</select></label>' +
        '<div class="row"><strong>Total: <span data-x="total">$0.00</span></strong>' +
        '<button class="primary" data-x="save">Save quote</button>' +
        '<button class="ghost" data-x="cancel" hidden>Cancel edit</button></div>' +
        '<p class="muted small" data-x="formNote"></p>' +
      '</div>' +
      '<div class="panel narrow"><h3>Quote list</h3><div data-x="list"></div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const upgradeBtn = el.querySelector('[data-x="upgrade"]');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => ctx.pro && ctx.pro.openCheckout());
    const refresh = () => { renderLimits(); renderList(); };
    const renderLimits = () => {
      q('limits').textContent = 'Free limit this month — manual: ' + manualLimit.remaining() + '/' + manualLimit.max + '.';
    };
    const readForm = () => ({
      client: q('client').value.trim(), project: q('project').value.trim(),
      materials: Number(q('materials').value) || 0, hours: Number(q('hours').value) || 0,
      rate: Number(q('rate').value) || 0, margin: Number(q('margin').value) || 0,
      status: q('status').value
    });
    const showTotal = () => { const f = readForm(); q('total').textContent = money(calcTotal(f.materials, f.hours, f.rate, f.margin)); };
    const clearForm = () => {
      q('client').value = ''; q('project').value = ''; q('materials').value = '0'; q('hours').value = '0';
      q('rate').value = '0'; q('margin').value = '15'; q('status').value = 'draft';
      q('formTitle').textContent = 'New quote'; q('cancel').hidden = true; q('formNote').textContent = ''; editingId = null;
      showTotal();
    };
    const save = async () => {
      const f = readForm();
      if (!f.project) { q('formNote').textContent = 'Enter a project name.'; return; }
      if (editingId != null) { await update(editingId, f); q('formNote').textContent = 'Updated.'; }
      else {
        const r = await add(f);
        if (!r.ok) { q('formNote').textContent = r.error; return; }
        q('formNote').textContent = 'Saved.';
      }
      clearForm(); refresh();
    };
    const renderList = async () => {
      const rows = await list();
      const box = q('list');
      if (!rows.length) { box.innerHTML = '<p class="empty">No quotes yet. Add one above.</p>'; return; }
      box.innerHTML = '<div class="table-wrap"><table class="mini"><thead><tr>' +
        '<th>Project</th><th>Client</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>' +
        rows.map((r) => '<tr><td>' + esc(r.project) + '</td><td>' + esc(r.client || '—') + '</td><td>' + money(r.total) +
          '</td><td>' + statusLabel(r.status) + '</td><td><button class="btn-inline" data-edit="' + r.id + '">Edit</button>' +
          '<button class="btn-inline danger" data-del="' + r.id + '">Delete</button></td></tr>').join('') +
        '</tbody></table></div>';
      box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', async () => {
        const r = await ctx.db.get('quotes', Number(b.dataset.edit));
        if (!r) return;
        editingId = Number(b.dataset.edit);
        q('client').value = r.client || ''; q('project').value = r.project || '';
        q('materials').value = r.materials || 0; q('hours').value = r.hours || 0;
        q('rate').value = r.rate || 0; q('margin').value = r.margin || 0; q('status').value = r.status || 'draft';
        q('formTitle').textContent = 'Edit quote #' + r.id; q('cancel').hidden = false; showTotal();
        el.scrollIntoView({ behavior: 'smooth' });
      }));
      box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this quote?')) return;
        await remove(Number(b.dataset.del)); refresh();
      }));
    };

    for (const x of ['materials', 'hours', 'rate', 'margin']) q(x).addEventListener('input', showTotal);
    q('save').addEventListener('click', save);
    q('cancel').addEventListener('click', () => { clearForm(); });
    refresh(); showTotal();
  }

  return { list, add, update, remove, render, calcTotal, limits: { manual: manualLimit } };
}
