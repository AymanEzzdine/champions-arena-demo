const MONTHLY_API = "api/monthly_summary/";
const EXCHANGE_RATE = 90000;

const page = document.querySelector(".monthly-summary-container");
const selectedYear = Number(page?.dataset.year || 0);
const selectedMonth = Number(page?.dataset.month || 0);

function monthName(month) {
    return new Date(2000, Number(month) - 1, 1).toLocaleString("en", { month: "long" });
}

function formatLbp(value) {
    return `${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} LBP`;
}

function formatUsd(value) {
    return `$${(Number(value || 0) / EXCHANGE_RATE).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} USD`;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[char]);
}

function showMessage(message, type = "success") {
    const box = document.getElementById("monthlyMessage");
    box.hidden = false;
    box.className = `backup-message ${type}`;
    box.textContent = message;
}

function hideMessage() {
    document.getElementById("monthlyMessage").hidden = true;
}

function summaryRow(label, value, emphasized = false, icon = "•", tone = "") {
    const rowClass = `financial-summary-row ${tone}${emphasized ? " emphasized" : ""}`;
    return `<tr class="${rowClass}">
        <td class="financial-item-cell"><span class="financial-row-icon" aria-hidden="true">${icon}</span><span class="financial-item-text">${escapeHtml(label)}</span></td>
        <td class="financial-amount-cell">${formatLbp(value)}</td>
        <td class="financial-usd-cell">${formatUsd(value)}</td>
    </tr>`;
}

function renderTotals(totals) {
    document.getElementById("monthlyTotals").innerHTML = [
        summaryRow("Tangible Revenue", totals.tangible_revenue, false, "▣", "revenue-row"),
        summaryRow("Original Tangible Base Cost", totals.original_tangible_base_cost, false, "◇", "cost-row"),
        summaryRow("Recorded Expenses", totals.total_expenses, false, "↘", "expense-row"),
        summaryRow("Adjusted Tangible Base Cost", totals.adjusted_tangible_base_cost, true, "✓", "cost-row"),
        summaryRow("Tangible Net Profit", totals.tangible_net_profit, false, "↗", "profit-row"),
        summaryRow("Intangible Revenue", totals.intangible_revenue, false, "◎", "revenue-row"),
        summaryRow("Total Revenue", totals.total_revenue, true, "Σ", "revenue-row")
    ].join("");
}

function renderExpenses(expenses) {
    const rows = document.getElementById("expenseRows");
    if (!expenses.length) {
        rows.innerHTML = `<tr class="empty-row"><td colspan="5"><div class="empty-state"><span aria-hidden="true">⌁</span><strong>No expenses recorded</strong><small>Add the first monthly expense using the form above.</small></div></td></tr>`;
        return;
    }

    rows.innerHTML = expenses.map(expense => `<tr>
        <td>${escapeHtml(new Date(expense.created_at).toLocaleString())}</td>
        <td>${formatLbp(expense.amount_lbp)}</td>
        <td>${formatUsd(expense.amount_lbp)}</td>
        <td>${escapeHtml(expense.note)}</td>
        <td><button type="button" class="delete-report-btn" onclick="deleteExpense(${Number(expense.id)})"><span aria-hidden="true">×</span> Delete</button></td>
    </tr>`).join("");
}

async function loadMonthlySummary() {
    try {
        const response = await fetch(`${MONTHLY_API}get_summary.php?year=${selectedYear}&month=${selectedMonth}`, { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || result.status !== "success") {
            throw new Error(result.message || "Failed to load the monthly summary.");
        }
        renderTotals(result.data.totals);
        renderExpenses(result.data.expenses);
    } catch (error) {
        showMessage(error.message, "error");
        document.getElementById("monthlyTotals").innerHTML = `<tr><td colspan="3" class="table-loading">Unable to load monthly totals.</td></tr>`;
        document.getElementById("expenseRows").innerHTML = `<tr><td colspan="5">Unable to load monthly data.</td></tr>`;
    }
}

async function addExpense(event) {
    event.preventDefault();
    hideMessage();

    const amount = Number(document.getElementById("expenseAmount").value);
    const note = document.getElementById("expenseNote").value.trim();
    if (!Number.isFinite(amount) || amount <= 0 || !note) {
        showMessage("Enter an expense amount greater than zero and a description.", "error");
        return;
    }

    try {
        const response = await fetch(`${MONTHLY_API}add_expense.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ year: selectedYear, month: selectedMonth, amount_lbp: amount, note })
        });
        const result = await response.json();
        if (!response.ok || result.status !== "success") throw new Error(result.message || "Failed to add expense.");

        document.getElementById("expenseForm").reset();
        showMessage("Expense added successfully.");
        await loadMonthlySummary();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function deleteExpense(id) {
    if (!confirm("Delete this expense adjustment?")) return;
    hideMessage();
    try {
        const response = await fetch(`${MONTHLY_API}delete_expense.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, year: selectedYear, month: selectedMonth })
        });
        const result = await response.json();
        if (!response.ok || result.status !== "success") throw new Error(result.message || "Failed to delete expense.");
        showMessage("Expense deleted successfully.");
        await loadMonthlySummary();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

window.deleteExpense = deleteExpense;

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("monthlySummaryTitle").textContent = `${monthName(selectedMonth)} ${selectedYear} Financial Summary`;
    document.getElementById("expenseForm").addEventListener("submit", addExpense);
    loadMonthlySummary();
});
