document.addEventListener('DOMContentLoaded', loadDashboardSummary);

async function loadDashboardSummary() {
    const box = document.getElementById('dashboardSummary');
    if (!box) return;
    try {
        const res = await fetch('api/reports/dashboard_summary.php');
        const response = await res.json();
        if (response.status !== 'success') throw new Error(response.message || 'Failed');
        const d = response.data;
        box.innerHTML = `
            <div class="summary-card"><span>Sample-day Sales</span><strong>${formatMoney(d.today_sales)} LBP</strong></div>
            <div class="summary-card"><span>Sample-day Gifts</span><strong>${Number(d.today_gifts || 0)}</strong></div>
            <div class="summary-card ${Number(d.low_stock_count) > 0 ? 'warning' : ''}"><span>Low Stock</span><strong>${Number(d.low_stock_count || 0)}</strong></div>
            <div class="summary-card ${Number(d.out_stock_count) > 0 ? 'danger' : ''}"><span>Out of Stock</span><strong>${Number(d.out_stock_count || 0)}</strong></div>
        `;
        renderStockWarnings(d.stock_warnings || []);
    } catch (err) {
        box.innerHTML = '<p class="muted">Dashboard summary could not be loaded.</p>';
    }
}

function renderStockWarnings(items) {
    const list = document.getElementById('stockWarningsList');
    if (!list) return;
    if (!items.length) {
        list.innerHTML = '<p class="muted">No low-stock or out-of-stock items.</p>';
        return;
    }
    list.innerHTML = items.map(item => {
        const stock = Number(item.stock_quantity || 0);
        const lowAlert = Number(item.low_stock_alert || 0);
        const isOut = stock <= 0;
        return `
            <div class="stock-warning-item ${isOut ? 'out-stock' : 'low-stock'}">
                <div>
                    <strong>${escapeHtml(item.item_label)}</strong>
                    <span class="pill ${isOut ? 'danger-pill' : 'warning-pill'}">${escapeHtml(item.stock_status)}</span>
                </div>
                <div class="stock-warning-values">
                    <span>Stock: <strong>${stock}</strong></span>
                    <span>Low Alert: <strong>${lowAlert}</strong></span>
                </div>
            </div>
        `;
    }).join('');
}

function formatMoney(value) { return Number(value || 0).toLocaleString(); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
