const API_URL = "api/intangible/add_usage.php";
const PRICES_URL = "api/prices/get_prices.php";
const DELETE_PRODUCT_URL = "api/prices/delete_intangible_product.php";

let total = 0;
let arenas = [];
const giftPageMode = (typeof IS_GIFT_PAGE !== "undefined" && IS_GIFT_PAGE === true);

document.addEventListener("DOMContentLoaded", async () => {
    await loadIntangiblePrices();
    renderArenas();
    updateTotal();
    setupIntangibleEvents();
});

async function loadIntangiblePrices() {
    arenas = [];
    try {
        const res = await fetch(PRICES_URL);
        const response = await res.json();

        if (response.status !== "success") {
            alert(response.message || "Failed to load intangible prices.");
            return;
        }

        const items = response.data.filter(item => item.category === "intangible");
        const grouped = Object.create(null);

        items.forEach(item => {
            const label = String(item.item_label || "");
            const parts = label.split(" - ");
            const arenaName = (parts[0] || label).trim();
            const optionLabel = (parts[1] || "Play").trim();
            const minutes = extractMinutes(optionLabel);

            if (!arenaName) return;

            if (!grouped[arenaName]) {
                grouped[arenaName] = {
                    name: arenaName,
                    options: []
                };
            }

            grouped[arenaName].options.push({
                key: item.item_key,
                label: optionLabel,
                minutes: minutes,
                price: Number(item.price || 0)
            });
        });

        arenas = Object.values(grouped);
    } catch (error) {
        console.error("Failed to load intangible prices:", error);
        alert("Error loading intangible prices from database.");
    }
}

function extractMinutes(label) {
    const lower = String(label).toLowerCase();

    if (lower.includes("half")) return 30;
    if (lower.includes("hour")) return 60;

    const numberMatch = lower.match(/\d+/);
    if (numberMatch) return Number(numberMatch[0]);

    return 60;
}

function renderArenas() {
    const container = document.getElementById("arenaList");
    if (!container) return;

    container.innerHTML = "";

    if (arenas.length === 0) {
        container.innerHTML = "<p>No intangible products found. Add products from this page or the Prices page.</p>";
        return;
    }

    arenas.forEach(arena => {
        const div = document.createElement("div");
        div.className = "arena";

        div.innerHTML = `
            <h3>${escapeHtml(arena.name)}</h3>
            ${USER_ROLE === "admin" && !giftPageMode ? `
                <button class="delete-product-btn" data-name="${escapeHtml(arena.name)}" type="button">Delete Product</button>
            ` : ""}
            <div class="buttons">
                ${arena.options.map(opt => `
                    <button class="btn" data-arena="${escapeHtml(arena.name)}" data-minutes="${opt.minutes}" data-price="${giftPageMode ? 0 : opt.price}" type="button">
                        ${escapeHtml(opt.label)}<br>
                        ${giftPageMode ? "0" : formatPrice(opt.price)} LBP
                    </button>
                `).join("")}
            </div>
        `;

        container.appendChild(div);
    });
}

function escapeForJs(value) {
    return String(value).replace(/'/g, "\\'");
}

async function handleClick(arena, minutes, price) {
    const message = `Add ${arena} (${minutes} minutes) to the report for ${formatPrice(giftPageMode ? 0 : price)} LBP?`;
    if (!confirm(message)) {
        return;
    }

    total += Number(price || 0);
    updateTotal();

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                arena: arena,
                duration: minutes,
                price: giftPageMode ? 0 : price,
                is_gift: giftPageMode ? 1 : 0
            })
        });

        const response = await res.json();

        if (response.status !== "success") {
            alert(response.message || "Failed to save usage.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server.");
    }
}

function updateTotal() {
    const totalBox = document.getElementById("total");
    if (totalBox) totalBox.innerText = formatPrice(total);
}

function resetTotal() {
    total = 0;
    updateTotal();
}

async function addIntangibleProduct() {
    const nameBox = document.getElementById("newIntangibleName");
    const time1Box = document.getElementById("newIntangibleTime1");
    const price1Box = document.getElementById("newIntangiblePrice1");
    const time2Box = document.getElementById("newIntangibleTime2");
    const price2Box = document.getElementById("newIntangiblePrice2");

    const productName = nameBox.value.trim();
    const options = [
        { label: time1Box.value.trim(), price: Number(price1Box.value || 0) },
        { label: time2Box.value.trim(), price: Number(price2Box.value || 0) }
    ].filter(option => option.label !== "");

    if (productName === "") {
        alert("Please enter product name.");
        return;
    }

    if (options.length === 0) {
        alert("Please enter at least one time option.");
        return;
    }

    if (options.some(option => option.price < 0)) {
        alert("Prices cannot be negative.");
        return;
    }

    try {
        const res = await fetch("api/prices/add_intangible_product.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                product_name: productName,
                options: options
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
            time1Box.value = "";
            price1Box.value = "";
            time2Box.value = "";
            price2Box.value = "";
            await loadIntangiblePrices();
            renderArenas();
        } else {
            alert(response.message || "Failed to add product.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server while adding product.");
    }
}

function setupIntangibleEvents() {
    const container = document.getElementById("arenaList");
    if (!container) return;

    container.addEventListener("click", async event => {
        const game = event.target.closest(".btn[data-arena]");
        if (game) {
            await handleClick(game.dataset.arena, Number(game.dataset.minutes), Number(game.dataset.price));
            return;
        }
        const button = event.target.closest(".delete-product-btn");
        if (!button) return;
        await deleteIntangibleProduct(button.dataset.name);
    });
}

async function deleteIntangibleProduct(productName) {
    if (USER_ROLE !== "admin") {
        alert("Only admins can delete products.");
        return;
    }

    if (!productName) return;

    if (!confirm(`Delete ${productName} from Intangible products? Previous usage reports will remain saved.`)) {
        return;
    }

    try {
        const res = await fetch(DELETE_PRODUCT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_name: productName })
        });

        const data = await res.json();

        if (data.status === "success") {
            alert("Product deleted successfully.");
            await loadIntangiblePrices();
            renderArenas();
        } else {
            alert(data.message || "Failed to delete product.");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to server while deleting product.");
    }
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
