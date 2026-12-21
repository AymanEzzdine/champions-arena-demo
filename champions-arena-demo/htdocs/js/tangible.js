const API_URL = "api/tangible/add_sale.php";
const PRICES_URL = "api/prices/get_prices.php";
const DELETE_PRODUCT_URL = "api/prices/delete_tangible_product.php";
const UPDATE_STOCK_URL = "api/prices/update_stock.php";

let drinks = [];
let extraCost = 0;
const state = {};
const giftPageMode = (typeof IS_GIFT_PAGE !== "undefined" && IS_GIFT_PAGE === true);

document.addEventListener("DOMContentLoaded", async () => {
    await reloadTangiblePage();
    setupEvents();
});

async function reloadTangiblePage() {
    await loadTangiblePrices();
    initState();
    renderDrinks();
}

async function loadTangiblePrices() {
    drinks = [];
    try {
        const res = await fetch(PRICES_URL);
        const response = await res.json();

        if (response.status !== "success") {
            alert(response.message || "Failed to load tangible prices.");
            return;
        }

        const tangibleItems = response.data.filter(item => item.category === "tangible");
        const extra = tangibleItems.find(item => item.item_key === "drink_extra");
        extraCost = extra ? Number(extra.price) : 0;

        const flavorItems = tangibleItems.filter(item => item.item_key !== "drink_extra");
        const grouped = Object.create(null);

        flavorItems.forEach(item => {
            const label = String(item.item_label || "");
            const parts = label.split(" - ");
            const drinkName = (parts[0] || label).trim();
            const flavorName = (parts[1] || "Original").trim();

            if (!drinkName) return;

            if (!grouped[drinkName]) {
                grouped[drinkName] = {
                    name: drinkName,
                    flavors: []
                };
            }

            grouped[drinkName].flavors.push({
                key: item.item_key,
                name: flavorName,
                price: Number(item.price || 0),
                stock: Number(item.stock_quantity || 0),
                lowStockAlert: Number(item.low_stock_alert || 0)
            });
        });

        drinks = Object.values(grouped);
    } catch (error) {
        console.error("Failed to load tangible prices:", error);
        alert("Error loading tangible prices from database.");
    }
}

function initState() {
    Object.keys(state).forEach(key => delete state[key]);

    drinks.forEach((_, index) => {
        state[index] = {
            qty: 1,
            extra: false,
            selectedFlavorIndex: 0,
            selectedGiftKey: ""
        };
    });
}

function renderDrinks() {
    const container = document.getElementById("drinkList");
    if (!container) return;

    container.innerHTML = "";

    if (drinks.length === 0) {
        container.innerHTML = "<p>No tangible products found. Add products from this page or the Prices page.</p>";
        return;
    }

    drinks.forEach((drink, index) => {
        const selectedFlavor = drink.flavors[state[index].selectedFlavorIndex];

        container.innerHTML += `
            <div class="drink">
                <h3 data-index="${index}" class="drink-title">
                    <span>${escapeHtml(drink.name)}</span>
                    <span id="title-price-${index}">${giftPageMode ? "0 LBP" : formatPrice(selectedFlavor.price) + " LBP"}</span>
                </h3>

                ${USER_ROLE === "admin" && !giftPageMode ? `
                    <button class="delete-product-btn" data-index="${index}" type="button">Delete Product</button>
                ` : ""}

                <div class="flavors" id="flavor-${index}">
                    <label>Flavor:</label>
                    <select class="flavor-select" data-index="${index}">
                        ${drink.flavors.map((flavor, flavorIndex) => `
                            <option value="${flavorIndex}">
                                ${escapeHtml(flavor.name)} - ${giftPageMode ? "0" : formatPrice(flavor.price)} LBP
                            </option>
                        `).join("")}
                    </select>

                    <div class="stock-row">
                        <p class="stock-status ${stockClass(selectedFlavor)}" id="stock-${index}">${stockText(selectedFlavor)}</p>
                        ${USER_ROLE === "admin" && !giftPageMode ? `
                            <button type="button" class="stock-manage-btn" data-index="${index}">
                                Manage Stock
                            </button>
                        ` : ""}
                    </div>

                    ${!giftPageMode ? `
                        <label>Extra Version (+${formatPrice(extraCost)} LBP)</label>
                        <label class="switch">
                            <input type="checkbox" class="extra-toggle" data-index="${index}">
                            <span class="slider"></span>
                        </label>

                        <label>Extra Flavor:</label>
                        <select class="extra-flavor" data-index="${index}">
                            ${drink.flavors.map(flavor => `
                                <option value="${escapeHtml(flavor.name)}">${escapeHtml(flavor.name)}</option>
                            `).join("")}
                        </select>
                    ` : `<p class="gift-note">Gift price is fixed at 0 LBP.</p>`}


                    <div class="quantity">
                        <button class="qty-btn" data-index="${index}" data-action="decrease">-</button>
                        <span id="qty-${index}">1</span>
                        <button class="qty-btn" data-index="${index}" data-action="increase">+</button>
                    </div>

                    <p class="price">
                        Total: <span id="price-${index}">${formatPrice(calculatePrice(index))}</span> LBP
                    </p>

                    <button class="add-btn" data-index="${index}" ${selectedFlavor.stock <= 0 ? "disabled" : ""}>${giftPageMode ? "Add Gift" : "Add to Cart"}</button>
                </div>
            </div>
        `;
    });
}

function setupEvents() {
    const container = document.getElementById("drinkList");
    if (!container) return;

    container.addEventListener("click", e => {
        const target = e.target;
        const title = target.closest(".drink-title");

        if (title) {
            toggleFlavors(title.dataset.index);
        }

        if (target.classList.contains("qty-btn")) {
            changeQty(target.dataset.index, target.dataset.action);
        }

        if (target.classList.contains("add-btn")) {
            sendTangibleSale(target.dataset.index);
        }

        if (target.classList.contains("delete-product-btn")) {
            deleteTangibleProduct(target.dataset.index);
        }

        if (target.classList.contains("stock-manage-btn")) {
            openStockManagement(target.dataset.index);
        }
    });

    container.addEventListener("change", e => {
        const target = e.target;
        const index = target.dataset.index;

        if (target.classList.contains("flavor-select")) {
            state[index].selectedFlavorIndex = Number(target.value);
            updateUI(index);
        }

        if (target.classList.contains("extra-toggle")) {
            state[index].extra = target.checked;
            updateUI(index);
        }

        if (target.classList.contains("gift-select")) {
            state[index].selectedGiftKey = target.value;
        }
    });
}

function toggleFlavors(index) {
    document.getElementById(`flavor-${index}`).classList.toggle("active");
}

function changeQty(index, action) {
    if (action === "increase") state[index].qty++;
    if (action === "decrease") state[index].qty--;

    const selectedFlavor = drinks[index].flavors[state[index].selectedFlavorIndex];
    const maxStock = Number(selectedFlavor.stock || 0);
    state[index].qty = Math.max(1, state[index].qty);
    if (maxStock > 0) state[index].qty = Math.min(state[index].qty, maxStock);
    updateUI(index);
}

function calculatePrice(index) {
    if (giftPageMode) return 0;
    const drink = drinks[index];
    const selectedFlavor = drink.flavors[state[index].selectedFlavorIndex];

    let price = Number(selectedFlavor.price || 0);

    if (state[index].extra) {
        price += Number(extraCost || 0);
    }

    return price * Number(state[index].qty || 1);
}

function updateUI(index) {
    const selectedFlavor = drinks[index].flavors[state[index].selectedFlavorIndex];

    document.getElementById(`title-price-${index}`).innerText = giftPageMode ? "0 LBP" : `${formatPrice(selectedFlavor.price)} LBP`;
    document.getElementById(`qty-${index}`).innerText = state[index].qty;
    document.getElementById(`price-${index}`).innerText = formatPrice(calculatePrice(index));
    const stockBox = document.getElementById(`stock-${index}`);
    if (stockBox) {
        stockBox.innerText = stockText(selectedFlavor);
        stockBox.className = `stock-status ${stockClass(selectedFlavor)}`;
    }
    const addButton = document.querySelector(`.add-btn[data-index="${index}"]`);
    if (addButton) addButton.disabled = Number(selectedFlavor.stock || 0) <= 0;
}

async function sendTangibleSale(index) {
    const drink = drinks[index];
    const s = state[index];
    const selectedFlavor = drink.flavors[s.selectedFlavorIndex];

    const extraFlavorBox = document.querySelectorAll(".extra-flavor")[index];
    const extraFlavor = extraFlavorBox ? extraFlavorBox.value : null;
    const total = calculatePrice(index);

    const confirmationMessage = giftPageMode
        ? `Are you sure you want to add this gift?\n\nProduct: ${drink.name}\nFlavor: ${selectedFlavor.name}\nQuantity: ${s.qty}`
        : `Are you sure you want to add this item to the cart?\n\nProduct: ${drink.name}\nFlavor: ${selectedFlavor.name}\nQuantity: ${s.qty}\nTotal: ${formatPrice(total)} LBP`;

    if (!confirm(confirmationMessage)) {
        return;
    }

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                product: drink.name,
                flavor: selectedFlavor.name,
                quantity: s.qty,
                total_price: total,
                is_extra: (!giftPageMode && s.extra) ? 1 : 0,
                extra_flavor: (!giftPageMode && s.extra) ? extraFlavor : null,
                is_gift: giftPageMode ? 1 : 0
            })
        });

        const data = await res.json();

        if (data.status === "success") {
            alert(giftPageMode ? "Gift saved to database ✅" : "Saved to database ✅");
            await reloadTangiblePage();
        } else {
            alert(data.message || "Failed to save sale.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server.");
    }
}

async function addTangibleProduct() {
    const nameBox = document.getElementById("newTangibleName");
    const basePriceBox = document.getElementById("newTangibleBasePrice");
    const priceBox = document.getElementById("newTangiblePrice");
    const stockBox = document.getElementById("newTangibleStock");
    const lowStockBox = document.getElementById("newTangibleLowStock");
    const flavorsBox = document.getElementById("newTangibleFlavors");

    const productName = nameBox.value.trim();
    const basePrice = Number(basePriceBox.value || 0);
    const price = Number(priceBox.value || 0);
    const stockQuantity = Number(stockBox.value || 0);
    const lowStockAlert = Number(lowStockBox.value || 5);
    const flavors = flavorsBox.value
        .split("\n")
        .map(f => f.trim())
        .filter(f => f !== "");

    if (productName === "") {
        alert("Please enter product name.");
        return;
    }

    if (basePrice < 0 || price < 0 || stockQuantity < 0 || lowStockAlert < 0) {
        alert("Base price, selling price, stock, and low-stock alert cannot be negative.");
        return;
    }

    try {
        const res = await fetch("api/prices/add_tangible_product.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                product_name: productName,
                base_price: basePrice,
                price: price,
                stock_quantity: stockQuantity,
                low_stock_alert: lowStockAlert,
                flavors: flavors
            })
        });

        const responseText = await res.text();
        let response;

        try {
            response = JSON.parse(responseText);
        } catch (error) {
            console.error("Invalid API response:", responseText);
            alert("Server returned an invalid response. Check login/admin permission and PHP errors.");
            return;
        }

        if (response.status === "success") {
            alert("Product added successfully.");
            nameBox.value = "";
            basePriceBox.value = "";
            priceBox.value = "";
            stockBox.value = "";
            lowStockBox.value = "";
            flavorsBox.value = "";
            await reloadTangiblePage();
        } else {
            alert(response.message || "Failed to add product.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server while adding product.");
    }
}

function openStockManagement(index) {
    if (USER_ROLE !== "admin") {
        alert("Only admins can manage stock.");
        return;
    }

    const drink = drinks[index];
    const selectedFlavor = drink.flavors[state[index].selectedFlavorIndex];

    const params = new URLSearchParams({
        product: drink.name,
        flavor: selectedFlavor.name
    });

    window.location.href = `stock_management.php?${params.toString()}`;
}

async function deleteTangibleProduct(index) {
    if (USER_ROLE !== "admin") {
        alert("Only admins can delete products.");
        return;
    }

    const drink = drinks[index];
    if (!drink) return;

    if (!confirm(`Delete ${drink.name} from Tangible products? Previous sales reports will remain saved.`)) {
        return;
    }

    try {
        const res = await fetch(DELETE_PRODUCT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_name: drink.name })
        });

        const data = await res.json();

        if (data.status === "success") {
            alert("Product deleted successfully.");
            await reloadTangiblePage();
        } else {
            alert(data.message || "Failed to delete product.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server while deleting product.");
    }
}

function getGiftOptions() {
    return drinks.map(drink => drink.flavors.map(flavor => {
        const value = `${drink.name}|||${flavor.name}`;
        return `<option value="${escapeHtml(value)}">${escapeHtml(drink.name)} - ${escapeHtml(flavor.name)} (0 LBP)</option>`;
    }).join("")).join("");
}

function parseGiftSelection(value) {
    if (!value) return null;
    const parts = value.split("|||");
    if (parts.length !== 2) return null;
    return {
        product: parts[0],
        flavor: parts[1]
    };
}

function stockText(flavor) {
    const stock = Number(flavor.stock || 0);
    const low = Number(flavor.lowStockAlert || 0);
    if (stock <= 0) return "Out of stock";
    if (low > 0 && stock <= low) return `Low stock: ${stock} left`;
    return `Stock: ${stock}`;
}

function stockClass(flavor) {
    const stock = Number(flavor.stock || 0);
    const low = Number(flavor.lowStockAlert || 0);
    if (stock <= 0) return "out-stock";
    if (low > 0 && stock <= low) return "low-stock";
    return "good-stock";
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatPrice(num) {
    return Number(num || 0).toLocaleString();
}
