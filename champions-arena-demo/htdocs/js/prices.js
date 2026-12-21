const PRICES_API = "api/prices/";

let allPrices = [];
let savingPrice = false;
function escapePriceHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c])); }
function showPriceMessage(message, error = false) { const box = document.getElementById("priceMessage"); box.textContent = message; box.style.color = error ? "#e74c3c" : "#2ecc71"; }

document.addEventListener("DOMContentLoaded", () => {
    loadPrices();
});

async function loadPrices() {
    const res = await fetch(PRICES_API + "get_prices.php");
    const response = await res.json();

    if (response.status !== "success") {
        showPriceMessage(response.message || "Error loading prices.", true);
        return;
    }

    allPrices = response.data;

    renderTangiblePrices();
    renderIntangiblePrices();
}

function renderTangiblePrices() {
    const tangibleItems = allPrices.filter(item => item.category === "tangible");
    const extraItem = tangibleItems.find(item => item.item_key === "drink_extra");
    const flavorItems = tangibleItems.filter(item => item.item_key !== "drink_extra");

    const grouped = Object.create(null);

    flavorItems.forEach(item => {
        const parts = item.item_label.split(" - ");
        const drinkName = parts[0];
        const flavorName = parts.slice(1).join(" - ") || "Original";

        if (!grouped[drinkName]) {
            grouped[drinkName] = [];
        }

        grouped[drinkName].push({
            ...item,
            flavorName: flavorName
        });
    });

    let html = `
        <table class="prices-table">
            <tr>
                <th>Drink</th>
                <th>Flavor</th>
                <th>Purchase / Base Price</th>
                <th>Selling Price</th>
                <th>Action</th>
            </tr>
    `;

    Object.keys(grouped).forEach((drinkName, index) => {
        const flavors = grouped[drinkName];
        const firstFlavor = flavors[0];

        html += `
            <tr>
                <td>${escapePriceHtml(drinkName)}</td>
                <td>
                    <select 
                        id="flavor-select-${index}" 
                        onchange="changeFlavorPriceInput(${index})"
                    >
                        ${flavors.map(flavor => `
                            <option 
                                value="${flavor.id}" 
                                data-price="${flavor.price}"
                                data-base-price="${flavor.base_price || 0}"
                            >
                                ${escapePriceHtml(flavor.flavorName)}
                            </option>
                        `).join("")}
                    </select>
                </td>
                <td>
                    <input 
                        type="number" 
                        id="base-price-input-${index}" 
                        value="${firstFlavor.base_price || 0}"
                        min="0" step="0.01"
                    >
                </td>
                <td>
                    <input 
                        type="number" 
                        id="price-input-${index}" 
                        value="${firstFlavor.price}"
                        min="0" step="0.01"
                    >
                </td>
                <td>
                    <button onclick="saveSelectedFlavorPrice(${index})">
                        Save
                    </button>
                </td>
            </tr>
        `;
    });

    if (extraItem) {
        html += `
            <tr>
                <td>Extra Option</td>
                <td>Extra Flavor Add-on</td>
                <td>Not applicable</td>
                <td>
                    <input 
                        type="number" 
                        id="extra-price" 
                        value="${extraItem.price}"
                        min="0" step="0.01"
                    >
                </td>
                <td>
                    <button onclick="updatePrice(${extraItem.id}, 'extra-price', null, null)">
                        Save
                    </button>
                </td>
            </tr>
        `;
    }

    html += `</table>`;

    document.getElementById("tangiblePrices").innerHTML = html;
}

function changeFlavorPriceInput(index) {
    const select = document.getElementById(`flavor-select-${index}`);
    const selectedOption = select.options[select.selectedIndex];
    const price = selectedOption.dataset.price;
    const basePrice = selectedOption.dataset.basePrice || 0;

    document.getElementById(`price-input-${index}`).value = price;
    document.getElementById(`base-price-input-${index}`).value = basePrice;
}

function saveSelectedFlavorPrice(index) {
    const select = document.getElementById(`flavor-select-${index}`);
    const selectedId = select.value;
    const price = document.getElementById(`price-input-${index}`).value;
    const basePrice = document.getElementById(`base-price-input-${index}`).value;

    updatePrice(selectedId, null, price, basePrice);
}

function renderIntangiblePrices() {
    const intangibleItems = allPrices.filter(item => item.category === "intangible");

    let html = `
        <table class="prices-table">
            <tr>
                <th>Item</th>
                <th>Price</th>
                <th>Action</th>
            </tr>
    `;

    intangibleItems.forEach(item => {
        html += `
            <tr>
                <td>${escapePriceHtml(item.item_label)}</td>
                <td>
                    <input 
                        type="number" 
                        id="price-${item.id}" 
                        value="${item.price}"
                        min="0" step="0.01"
                    >
                </td>
                <td>
                    <button onclick="updatePrice(${item.id}, 'price-${item.id}')">
                        Save
                    </button>
                </td>
            </tr>
        `;
    });

    html += `</table>`;

    document.getElementById("intangiblePrices").innerHTML = html;
}

async function updatePrice(id, inputId = null, directPrice = null, directBasePrice = undefined) {
    if (savingPrice) return;
    const rawPrice = directPrice !== null ? directPrice : document.getElementById(inputId)?.value;
    const rawBase = directBasePrice;
    const hasBase = rawBase !== undefined && rawBase !== null;
    const price = Number(rawPrice);
    const base = Number(rawBase);
    const valid = (raw, n) => raw !== undefined && raw !== null && String(raw).trim() !== "" && Number.isFinite(n) && n >= 0 && n <= 99999999.99;
    if (!valid(rawPrice, price) || (hasBase && !valid(rawBase, base))) {
        showPriceMessage("Enter a valid non-negative price (maximum 99,999,999.99 LBP).", true);
        return;
    }
    const payload = {id: Number(id), price};
    if (hasBase) payload.base_price = base;
    savingPrice = true;
    const buttons = document.querySelectorAll(".prices-table button");
    buttons.forEach(button => button.disabled = true);
    showPriceMessage("Saving…");
    try {
        const res = await fetch(PRICES_API + "update_prices.php", {
            method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload)
        });
        const response = await res.json();
        if (!res.ok || response.status !== "success") throw new Error(response.message || "Failed to update price.");
        const saved = response.data;
        const item = allPrices.find(item => Number(item.id) === Number(saved.id));
        if (item) {
            item.price = saved.price;
            if (hasBase) item.base_price = saved.base_price;
        }
        // Keep the selected flavor and unsaved edits in other rows.
        document.querySelectorAll(".prices-table option").forEach(option => {
            if (Number(option.value) === Number(saved.id)) {
                option.dataset.price = saved.price;
                if (hasBase) option.dataset.basePrice = saved.base_price;
            }
        });
        if (inputId) document.getElementById(inputId).value = saved.price;
        showPriceMessage("Price updated successfully.");
    } catch (error) {
        showPriceMessage(error.message || "Unable to save the price.", true);
    } finally {
        savingPrice = false;
        buttons.forEach(button => button.disabled = false);
    }
}
