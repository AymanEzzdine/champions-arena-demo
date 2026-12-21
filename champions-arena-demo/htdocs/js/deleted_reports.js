const DELETED_API = 'api/deleted_reports/drilldown.php';

async function api(params) {
    const res = await fetch(`${DELETED_API}?${new URLSearchParams(params).toString()}`);
    return await res.json();
}

async function loadDeletedYears() {
    const response = await api({ type: 'years' });
    if (response.status !== 'success') return showError(response.message || 'Failed to load deleted items.');
    let html = `<h2>Deleted Items</h2><h3>Select Year</h3><div class="report-list">`;
    response.data.forEach(year => html += `<button onclick="loadDeletedMonths(${Number(year)})">${escapeHtml(year)}</button>`);
    if (!response.data.length) html += `<p>No deleted report items found yet.</p>`;
    html += `</div>`;
    document.getElementById('output').innerHTML = html;
}

async function loadDeletedMonths(year) {
    const response = await api({ type: 'months', year });
    let html = `<h2>Deleted Items</h2><button onclick="loadDeletedYears()">← Back to Years</button><h3>${year}</h3><h3>Select Month</h3><div class="report-list">`;
    response.data.forEach(month => html += `<button onclick="loadDeletedDays(${Number(year)}, ${Number(month)})">${getMonthName(month)}</button>`);
    html += `</div>`;
    document.getElementById('output').innerHTML = html;
}

async function loadDeletedDays(year, month) {
    const response = await api({ type: 'days', year, month });
    let html = `<h2>Deleted Items</h2><button onclick="loadDeletedMonths(${Number(year)})">← Back to Months</button><h3>${getMonthName(month)} ${year}</h3><h3>Select Day</h3><div class="report-list">`;
    response.data.forEach(day => html += `<button onclick="loadDeletedTransactions('${escapeAttr(day)}', ${Number(year)}, ${Number(month)})">${escapeHtml(day)}</button>`);
    html += `</div>`;
    document.getElementById('output').innerHTML = html;
}

async function loadDeletedTransactions(day, year, month) {
    const response = await api({ type: 'transactions', day });
    if (response.status !== 'success') return showError(response.message || 'Failed to load selected day.');
    let html = `<h2>Deleted Daily Items</h2><button onclick="loadDeletedDays(${Number(year)}, ${Number(month)})">← Back to Days</button><h3>${escapeHtml(day)}</h3>`;
    html += `<div class="table-wrap"><table><tr><th>Deleted Date</th><th>Deleted Time</th><th>Added Date</th><th>Added Time</th><th>Type</th><th>Item</th><th>Details</th><th>Qty</th><th>Amount</th><th>Base Cost</th><th>Net Profit</th><th>Deleted By</th></tr>`;
    response.data.forEach(item => {
        const details = formatDetails(item);
        html += `<tr><td>${dateOnly(item.deleted_at)}</td><td>${timeOnly(item.deleted_at)}</td><td>${dateOnly(item.added_at)}</td><td>${timeOnly(item.added_at)}</td><td>${escapeHtml(item.item_type)}${Number(item.is_gift) === 1 ? ' Gift' : ''}</td><td>${escapeHtml(item.item_name)}</td><td>${escapeHtml(details)}</td><td>${Number(item.quantity || 1)}</td><td>${format(item.amount)} LBP</td><td>${format(item.base_cost)} LBP</td><td>${format(item.net_profit)} LBP</td><td>${escapeHtml(item.deleted_by || '-')}</td></tr>`;
    });
    if (!response.data.length) html += `<tr><td colspan="12">No deleted items on this day.</td></tr>`;
    html += `</table></div>`;
    document.getElementById('output').innerHTML = html;
}

function formatDetails(item) {
    try {
        const d = JSON.parse(item.details || '{}');
        if (item.item_type === 'tangible') {
            const parts = [];
            if (d.flavor) parts.push(`Flavor: ${d.flavor}`);
            if (Number(d.is_extra) === 1) parts.push(`Extra: Yes`);
            if (d.extra_flavor) parts.push(`Extra Flavor: ${d.extra_flavor}`);
            if (d.gift_product) parts.push(`Linked Gift: ${d.gift_product}${d.gift_flavor ? ' - ' + d.gift_flavor : ''}`);
            return parts.join(', ') || '-';
        }
        if (item.item_type === 'intangible') return `${d.duration_minutes || 0} minutes`;
    } catch (e) {}
    return item.details || '-';
}

function showError(message) { document.getElementById('output').innerHTML = `<p>${escapeHtml(message)}</p>`; }
function dateOnly(value) { return String(value || '').slice(0, 10); }
function timeOnly(value) { return String(value || '').slice(11, 19); }
function format(num) { return Number(num || 0).toLocaleString(); }
function getMonthName(month) { const months = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return months[Number(month)] || month; }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
function escapeAttr(value) { return escapeHtml(value).replace(/`/g, '&#096;'); }

document.addEventListener('DOMContentLoaded', loadDeletedYears);
