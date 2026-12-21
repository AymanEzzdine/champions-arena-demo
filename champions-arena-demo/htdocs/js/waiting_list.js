const WAITING_API = "api/waiting";
const PRICES_URL = "api/prices/get_prices.php";

let waitingCustomers = [];
let tangibleProducts = [];
let intangibleProducts = [];
let extraCost = 0;

window.addEventListener("DOMContentLoaded", async () => {
    await loadPricesForWaitingList();
    await loadWaitingList();
});

async function loadPricesForWaitingList() {
    try {
        const res = await fetch(PRICES_URL);
        const response = await res.json();
        if (response.status !== "success") throw new Error(response.message || "Failed to load prices.");

        const tangibleRows = response.data.filter(item => item.category === "tangible");
        const intangibleRows = response.data.filter(item => item.category === "intangible");
        const extra = tangibleRows.find(item => item.item_key === "drink_extra");
        extraCost = extra ? Number(extra.price || 0) : 0;

        const tangibleGrouped = {};
        tangibleRows.filter(item => item.item_key !== "drink_extra").forEach(item => {
            const label = String(item.item_label || "");
            const parts = label.split(" - ");
            const name = (parts[0] || label).trim();
            const flavor = (parts[1] || "Original").trim();
            if (!tangibleGrouped[name]) tangibleGrouped[name] = { name, flavors: [] };
            tangibleGrouped[name].flavors.push({
                name: flavor,
                price: Number(item.price || 0),
                stock: Number(item.stock_quantity || 0)
            });
        });
        tangibleProducts = Object.values(tangibleGrouped);

        intangibleProducts = intangibleRows.map(item => {
            const label = String(item.item_label || "");
            const parts = label.split(" - ");
            const name = (parts[0] || label).trim();
            const option = (parts[1] || "Play").trim();
            return {
                name,
                option,
                duration: extractMinutes(option),
                price: Number(item.price || 0)
            };
        });
    } catch (error) {
        console.error(error);
        alert("Error loading products for waiting list.");
    }
}

function extractMinutes(label) {
    const lower = String(label).toLowerCase();
    if (lower.includes("half")) return 30;
    if (lower.includes("hour")) return 60;
    const match = lower.match(/\d+/);
    return match ? Number(match[0]) : 60;
}

async function loadWaitingList() {
    try {
        const res = await fetch(`${WAITING_API}/get_waiting_list.php`, { cache: "no-store" });
        const raw = await res.text();
        let response;

        try {
            response = JSON.parse(raw);
        } catch (parseError) {
            throw new Error(raw.trim() || `Waiting List API returned HTTP ${res.status}.`);
        }

        if (!res.ok || response.status !== "success") {
            throw new Error(response.message || `Failed to load waiting list (HTTP ${res.status}).`);
        }

        waitingCustomers = response.data || [];
        renderWaitingCustomers();
    } catch (error) {
        console.error("Waiting List load error:", error);
        alert(`Error loading waiting list. ${error.message || ""}`.trim());
    }
}

function renderWaitingCustomers() {
    const container = document.getElementById("waitingCustomers");
    container.innerHTML = "";

    if (waitingCustomers.length === 0) {
        container.innerHTML = `<div class="waiting-card"><p class="empty-msg">No pending names yet.</p></div>`;
        return;
    }

    waitingCustomers.forEach(customer => {
        const div = document.createElement("div");
        div.className = "waiting-person";
        div.dataset.id = customer.id;
        div.innerHTML = `
            <div class="waiting-person-header" onclick="toggleWaitingPerson(${customer.id})">
                <h2>${escapeHtml(customer.customer_name)}</h2>
                <div class="waiting-actions" onclick="event.stopPropagation()">
                    <button type="button" onclick="openItemModal(${customer.id})">+ Add Item</button>
                    <button type="button" class="pay-btn" onclick="markAllPaid(${customer.id})">Add All to Report</button>
                    <button type="button" class="delete-btn" onclick="deleteWaitingCustomer(${customer.id})">Delete</button>
                </div>
            </div>
            <div class="waiting-items">
                ${renderWaitingItems(customer.items || [])}
            </div>
        `;
        container.appendChild(div);
    });
}

function renderWaitingItems(items) {
    if (!items.length) return `<p class="empty-msg">No pending items under this name.</p>`;

    const customerTotal = items.reduce((sum, item) => {
        return sum + Number(item.total_price || 0);
    }, 0);

    const itemsHtml = items.map(item => `
        <div class="waiting-item">
            <div>
                <h3>${escapeHtml(item.product_name)} ${item.flavor ? `- ${escapeHtml(item.flavor)}` : ""}</h3>
                <p>Type: ${escapeHtml(item.item_type)} | Qty: ${item.quantity} | Total: ${formatPrice(item.total_price)} LBP</p>
                ${item.duration_minutes ? `<p>Duration: ${item.duration_minutes} minutes</p>` : ""}
                ${Number(item.is_extra) === 1 ? `<p>Extra: Yes${item.extra_flavor ? ` - ${escapeHtml(item.extra_flavor)}` : ""}</p>` : ""}
                ${item.note ? `<p class="note">Note: ${escapeHtml(item.note)}</p>` : ""}
            </div>
            <div class="waiting-item-actions">
                <button type="button" class="pay-btn" onclick="markItemPaid(${item.id})">Paid / Add to Report</button>
                <button type="button" class="delete-btn" onclick="deleteWaitingItem(${item.id})">Delete</button>
            </div>
        </div>
    `).join("");

    return `
        ${itemsHtml}
        <div class="waiting-total">
            <span>TOTAL</span>
            <strong>${formatPrice(customerTotal)} LBP</strong>
        </div>
    `;
}

function toggleWaitingPerson(id) {
    const person = document.querySelector(`.waiting-person[data-id="${id}"]`);
    if (person) person.classList.toggle("open");
}

async function addWaitingCustomer() {
    const nameBox = document.getElementById("customerName");
    const name = nameBox.value.trim();
    if (!name) {
        alert("Please enter a name.");
        return;
    }
    const response = await postJson(`${WAITING_API}/add_customer.php`, { customer_name: name });
    if (response.status === "success") {
        nameBox.value = "";
        await loadWaitingList();
    } else {
        alert(response.message || "Failed to add name.");
    }
}

function openItemModal(customerId) {
    document.getElementById("selectedWaitingCustomerId").value = customerId;
    document.getElementById("waitingItemNote").value = "";
    document.getElementById("itemModal").classList.remove("hidden");
    renderWaitingItemOptions();
}

function closeItemModal() {
    document.getElementById("itemModal").classList.add("hidden");
}

function renderWaitingItemOptions() {
    const type = document.getElementById("waitingItemType").value;
    const box = document.getElementById("waitingItemOptions");

    if (type === "tangible") {
        box.innerHTML = `
            <label>Product</label>
            <select id="waitingTangibleProduct" onchange="renderWaitingTangibleFlavors()">
                ${tangibleProducts.map((p, i) => `<option value="${i}">${escapeHtml(p.name)}</option>`).join("")}
            </select>
            <div id="waitingTangibleFlavorBox"></div>
            <div class="option-row">
                <div>
                    <label>Quantity</label>
                    <input type="number" id="waitingQuantity" min="1" value="1">
                </div>
                <div>
                    <label>Extra</label>
                    <select id="waitingExtra" onchange="renderWaitingTangibleFlavors()">
                        <option value="0">No</option>
                        <option value="1">Yes (+${formatPrice(extraCost)} LBP)</option>
                    </select>
                </div>
            </div>
            <div id="waitingExtraFlavorBox"></div>
        `;
        renderWaitingTangibleFlavors();
    } else {
        box.innerHTML = `
            <label>Item</label>
            <select id="waitingIntangibleItem">
                ${intangibleProducts.map((p, i) => `<option value="${i}">${escapeHtml(p.name)} - ${escapeHtml(p.option)} - ${formatPrice(p.price)} LBP</option>`).join("")}
            </select>
        `;
    }
}

function renderWaitingTangibleFlavors() {
    const productIndex = Number(document.getElementById("waitingTangibleProduct")?.value || 0);
    const product = tangibleProducts[productIndex];
    const flavorBox = document.getElementById("waitingTangibleFlavorBox");
    const extraFlavorBox = document.getElementById("waitingExtraFlavorBox");
    if (!product) return;

    flavorBox.innerHTML = `
        <label>Flavor</label>
        <select id="waitingTangibleFlavor">
            ${product.flavors.map((f, i) => `<option value="${i}">${escapeHtml(f.name)} - ${formatPrice(f.price)} LBP - Stock: ${f.stock}</option>`).join("")}
        </select>
    `;

    if (document.getElementById("waitingExtra")?.value === "1") {
        extraFlavorBox.innerHTML = `
            <label>Extra Flavor</label>
            <select id="waitingExtraFlavor">
                ${product.flavors.map(f => `<option value="${escapeHtml(f.name)}">${escapeHtml(f.name)}</option>`).join("")}
            </select>
        `;
    } else {
        extraFlavorBox.innerHTML = "";
    }
}

async function addWaitingItem() {
    const customerId = Number(document.getElementById("selectedWaitingCustomerId").value);
    const type = document.getElementById("waitingItemType").value;
    const note = document.getElementById("waitingItemNote").value.trim();
    let payload = { waiting_customer_id: customerId, item_type: type, note };

    if (type === "tangible") {
        const product = tangibleProducts[Number(document.getElementById("waitingTangibleProduct").value)];
        const flavor = product.flavors[Number(document.getElementById("waitingTangibleFlavor").value)];
        const quantity = Math.max(1, Number(document.getElementById("waitingQuantity").value || 1));
        const isExtra = Number(document.getElementById("waitingExtra").value || 0);
        payload = {
            ...payload,
            product_name: product.name,
            flavor: flavor.name,
            quantity,
            unit_price: flavor.price + (isExtra ? extraCost : 0),
            is_extra: isExtra,
            extra_flavor: isExtra ? document.getElementById("waitingExtraFlavor").value : null
        };
    } else {
        const item = intangibleProducts[Number(document.getElementById("waitingIntangibleItem").value)];
        payload = {
            ...payload,
            product_name: item.name,
            duration_minutes: item.duration,
            quantity: 1,
            unit_price: item.price
        };
    }

    const response = await postJson(`${WAITING_API}/add_item.php`, payload);
    if (response.status === "success") {
        closeItemModal();
        await loadWaitingList();
        const person = document.querySelector(`.waiting-person[data-id="${customerId}"]`);
        if (person) person.classList.add("open");
    } else {
        alert(response.message || "Failed to add pending item.");
    }
}

async function markItemPaid(itemId) {
    if (!confirm("Add this item to the report now?")) return;
    const response = await postJson(`${WAITING_API}/mark_paid.php`, { item_id: itemId });
    if (response.status === "success") {
        await loadPricesForWaitingList();
        await loadWaitingList();
    } else {
        alert(response.message || "Failed to add item to report.");
    }
}

async function deleteWaitingItem(itemId) {
    if (!confirm("Delete this item from the waiting list?")) return;
    const response = await postJson(`${WAITING_API}/delete_item.php`, { item_id: itemId });
    if (response.status === "success") {
        await loadWaitingList();
    } else {
        alert(response.message || "Failed to delete item.");
    }
}

async function markAllPaid(customerId) {
    if (!confirm("Add all pending items under this name to the report now?")) return;
    const response = await postJson(`${WAITING_API}/mark_all_paid.php`, { waiting_customer_id: customerId });
    if (response.status === "success") {
        await loadPricesForWaitingList();
        await loadWaitingList();
    } else {
        alert(response.message || "Failed to add all items to report.");
    }
}

async function deleteWaitingCustomer(customerId) {
    if (!confirm("Delete this waiting-list name and its pending items?")) return;
    const response = await postJson(`${WAITING_API}/delete_customer.php`, { waiting_customer_id: customerId });
    if (response.status === "success") await loadWaitingList();
    else alert(response.message || "Failed to delete name.");
}

async function postJson(url, payload) {
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        return await res.json();
    } catch (error) {
        console.error(error);
        return { status: "error", message: "Error connecting to server." };
    }
}

function formatPrice(value) {
    return Number(value || 0).toLocaleString();
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
