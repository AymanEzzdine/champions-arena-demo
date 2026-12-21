const CUSTOMERS_API = "api/customers/";

document.addEventListener("DOMContentLoaded", () => {
    loadCustomers();
});

async function addCustomer() {
    const fullName = document.getElementById("fullName").value.trim();
    const phoneNumber = document.getElementById("phoneNumber").value.trim();
    const playHours = Number(document.getElementById("playHours").value || 0);

    if (fullName === "" || phoneNumber === "") {
        alert("Please enter full name and phone number.");
        return;
    }

    const res = await fetch(CUSTOMERS_API + "add_customer.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            full_name: fullName,
            phone_number: phoneNumber,
            play_hours: playHours
        })
    });

    const response = await res.json();

    if (response.status === "success") {
        document.getElementById("fullName").value = "";
        document.getElementById("phoneNumber").value = "";
        document.getElementById("playHours").value = "";

        loadCustomers();
    } else {
        alert(response.message || "Failed to add customer.");
    }
}

async function loadCustomers() {
    const search = document.getElementById("searchCustomer")?.value || "";

    const res = await fetch(
        CUSTOMERS_API + "get_customers.php?search=" + encodeURIComponent(search)
    );

    const response = await res.json();

    if (response.status !== "success") {
        document.getElementById("customersList").innerHTML = "<p>Failed to load customers.</p>";
        return;
    }

    let html = `
        <table class="customers-table">
            <tr>
                <th>Full Name</th>
                <th>Phone Number</th>
                <th>Play Hours</th>
                <th>Edit</th>
            </tr>
    `;

    response.data.forEach(customer => {
        html += `
            <tr>
                <td>${escapeRecordHtml(customer.full_name)}</td>
                <td>${escapeRecordHtml(customer.phone_number)}</td>
                <td>
                    <input 
                        type="number"
                        id="hours-${customer.id}"
                        value="${customer.play_hours}"
                        min="0"
                        step="0.5"
                        disabled
                    >
                </td>
                <td>
                     <button onclick="enableEditCustomer(${customer.id})">
                     Edit
                     </button>

                    <button onclick="updateHours(${customer.id})">
                     Save
                    </button>
                    

                    ${USER_ROLE === "admin" ? `
    <button onclick="deleteCustomer(${customer.id})">Delete</button>
` : ""}
                </td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("customersList").innerHTML = html;
}

function enableEdit(id) {
    document.getElementById(`hours-${id}`).disabled = false;
    document.getElementById(`hours-${id}`).focus();

    document.getElementById(`edit-${id}`).style.display = "none";
    document.getElementById(`save-${id}`).style.display = "inline-block";
}

async function updateHours(id) {
    const raw = document.getElementById(`hours-${id}`).value;
    const playHours = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(playHours) || playHours < 0) {
        alert("Enter valid non-negative play hours.");
        return;
    }

    const res = await fetch(CUSTOMERS_API + "update_hours.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            id: id,
            play_hours: playHours
        })
    });

    const response = await res.json();

    if (response.status === "success") {
        loadCustomers();
    } else {
        alert(response.message || "Failed to update hours.");
    }
}

function enableEditCustomer(id) {
    document.getElementById(`hours-${id}`).disabled = false;
    document.getElementById(`hours-${id}`).focus();
}

async function deleteCustomer(id) {
    if (!confirm("Delete this customer?")) return;

    const res = await fetch("api/customers/delete_customer.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ id: id })
    });

    const response = await res.json();

    if (response.status === "success") {
        loadCustomers();
    } else {
        alert(response.message || "Failed to delete customer.");
    }
}
function escapeRecordHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c])); }
