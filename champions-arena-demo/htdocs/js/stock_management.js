const PRICES_URL = "api/prices/get_prices.php";
const UPDATE_STOCK_URL = "api/prices/update_stock.php";

let stockItems = [];
let selectedProduct = "";
let selectedFlavor = "";

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    selectedProduct = params.get("product") || "";
    selectedFlavor = params.get("flavor") || "";

    loadStockItems();
});

async function loadStockItems() {
    try {
        const res = await fetch(PRICES_URL);
        const response = await res.json();

        if (response.status !== "success") {
            showMessage(response.message || "Failed to load stock data.", "error");
            return;
        }

        stockItems = response.data
            .filter(item => item.category === "tangible" && item.item_key !== "drink_extra")
            .map(item => {
                const label = String(item.item_label || "");
                const parts = label.split(" - ");
                return {
                    ...item,
                    productName: (parts[0] || label).trim(),
                    flavorName: (parts[1] || "Original").trim(),
                    stock_quantity: Number(item.stock_quantity || 0),
                    low_stock_alert: Number(item.low_stock_alert || 0)
                };
            })
            .filter(item => selectedProduct === "" || item.productName === selectedProduct);

        renderStockPage();
    } catch (error) {
        console.error(error);
        showMessage("Error connecting to server while loading stock.", "error");
    }
}

function renderStockPage() {
    const label = document.getElementById("selectedProductLabel");
    const rows = document.getElementById("stockRows");

    if (label) {
        label.innerText = selectedProduct
            ? `Editing stock for: ${selectedProduct}`
            : "Editing stock for all tangible products";
    }

    if (!rows) return;

    if (stockItems.length === 0) {
        rows.innerHTML = `<tr><td colspan="6">No stock records found.</td></tr>`;
        return;
    }

    rows.innerHTML = stockItems.map((item, index) => `
        <tr class="${selectedFlavor === item.flavorName ? "selected-stock-row" : ""}">
            <td>${escapeHtml(item.productName)}</td>
            <td>${escapeHtml(item.flavorName)}</td>
            <td>
                <input
                    type="number"
                    id="stock-${index}"
                    value="${item.stock_quantity}"
                    min="0"
                    class="stock-number-input"
                >
            </td>
            <td>
                <input
                    type="number"
                    id="low-${index}"
                    value="${item.low_stock_alert}"
                    min="0"
                    class="stock-number-input"
                >
            </td>
            <td>
                <span class="stock-status ${stockClass(item)}">${stockText(item)}</span>
            </td>
            <td>
                <div class="stock-actions">
                    <button type="button" class="save-stock-btn" onclick="saveStock(${index})">Save</button>
                    <button type="button" class="quick-stock-btn" onclick="adjustStock(${index}, 1)">+1</button>
                    <button type="button" class="quick-stock-btn" onclick="adjustStock(${index}, -1)">-1</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function adjustStock(index, delta) {
    const input = document.getElementById(`stock-${index}`);
    if (!input) return;
    const next = Math.max(0, Number(input.value || 0) + delta);
    input.value = next;
    saveStock(index, delta > 0 ? `Quick add ${delta}` : `Quick remove ${Math.abs(delta)}`);
}

async function saveStock(index, note = "Manual stock update from stock management page") {
    const item = stockItems[index];
    const stockQuantity = Number(document.getElementById(`stock-${index}`).value || 0);
    const lowStockAlert = Number(document.getElementById(`low-${index}`).value || 0);

    if (stockQuantity < 0 || lowStockAlert < 0) {
        showMessage("Stock values cannot be negative.", "error");
        return;
    }

    try {
        const res = await fetch(UPDATE_STOCK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                item_key: item.item_key,
                stock_quantity: stockQuantity,
                low_stock_alert: lowStockAlert,
                note: note
            })
        });

        const data = await res.json();

        if (data.status === "success") {
            showMessage("Stock updated successfully.", "success");
            await loadStockItems();
        } else {
            showMessage(data.message || "Failed to update stock.", "error");
        }
    } catch (error) {
        console.error(error);
        showMessage("Error connecting to server while updating stock.", "error");
    }
}

function stockText(item) {
    const stock = Number(item.stock_quantity || 0);
    const low = Number(item.low_stock_alert || 0);

    if (stock <= 0) return "Out of stock";
    if (low > 0 && stock <= low) return `Low stock: ${stock} left`;
    return `In stock: ${stock}`;
}

function stockClass(item) {
    const stock = Number(item.stock_quantity || 0);
    const low = Number(item.low_stock_alert || 0);

    if (stock <= 0) return "out-stock";
    if (low > 0 && stock <= low) return "low-stock";
    return "good-stock";
}

function showMessage(message, type) {
    const box = document.getElementById("stockMessage");
    if (!box) return;

    box.innerText = message;
    box.className = `stock-message ${type}`;
    box.style.display = "block";

    setTimeout(() => {
        box.style.display = "none";
    }, 3000);
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
