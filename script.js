
// ==================================
// COPRAS BUSINESS MANAGEMENT SYSTEM
// ==================================

// LOAD SAVED TRANSACTIONS
let transactions = JSON.parse(
    localStorage.getItem("coprasTransactions") || "[]"
);

// SET TODAY'S DATE
document.getElementById("date").value =
    new Date().toLocaleDateString("en-CA");

// ==================================
// NAVIGATION
// ==================================

function showPage(pageName, button) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    button.classList.add("active");

    if (pageName === "history") {
        displayHistory();
    }
}

// ==================================
// ADD KILO INPUT
// ==================================

function addRow() {

    const container = document.getElementById("kiloEntries");

    const row = document.createElement("div");

    row.className = "kilo-row";

    const input = document.createElement("input");
    input.type = "number";
    input.className = "kilo";
    input.placeholder = "Enter kilos";
    input.min = "0";
    input.step = "any";

    const button = document.createElement("button");
    button.className = "remove-btn";
    button.textContent = "✕";
    button.type = "button";
    button.onclick = function() {
        removeRow(button);
    };

    row.appendChild(input);
    row.appendChild(button);

    container.appendChild(row);

    calculate();
}

// ==================================
// REMOVE KILO INPUT
// ==================================

function removeRow(button) {

    const rows = document.querySelectorAll(".kilo-row");

    if (rows.length > 1) {
        button.parentElement.remove();
    } else {
        button.parentElement.querySelector("input").value = "";
    }

    calculate();
}

// ==================================
// AUTOMATIC COMPUTATION
// ==================================

function calculate() {

    const kiloInputs = document.querySelectorAll(".kilo");

    let totalKilos = 0;

    kiloInputs.forEach(input => {

        const value = Number(input.value);

        if (Number.isFinite(value) && value > 0) {
            totalKilos += value;
        }

    });

    const price = Math.max(
        0,
        Number(document.getElementById("price").value) || 0
    );

    const totalAmount = totalKilos * price;

    document.getElementById("totalKilos").textContent =
        totalKilos.toLocaleString("en-PH") + " kg";

    document.getElementById("displayPrice").textContent =
        formatMoney(price);

    document.getElementById("totalAmount").textContent =
        formatMoney(totalAmount);
}

// ==================================
// CURRENCY FORMAT
// ==================================

function formatMoney(amount) {

    return "₱" + amount.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}

// ==================================
// SAVE TRANSACTION
// ==================================

function saveTransaction() {

    const kiloInputs = document.querySelectorAll(".kilo");

    const kiloValues = [];

    kiloInputs.forEach(input => {

        const value = Number(input.value);

        if (Number.isFinite(value) && value > 0) {
            kiloValues.push(value);
        }

    });

    const totalKilos = kiloValues.reduce(
        (sum, kilo) => sum + kilo, 0
    );

    const priceInput = document.getElementById("price");
    const price = Number(priceInput.value);

    const customer =
        document.getElementById("customer").value.trim()
        || "Walk-in Customer";

    const date = document.getElementById("date").value;

    // VALIDATION

    if (totalKilos <= 0) {
        alert("Please enter at least one valid kilo.");
        return;
    }

    if (
        priceInput.value.trim() === "" ||
        !Number.isFinite(price) ||
        price <= 0
    ) {
        alert("Please enter a valid price per kilo.");
        return;
    }

    if (!date) {
        alert("Please select a transaction date.");
        return;
    }

    // COMPUTATION

    const totalAmount = totalKilos * price;

    // TRANSACTION RECORD

    const transaction = {

        id: Date.now() + Math.random(),

        customer: customer,

        date: date,

        kilos: kiloValues,

        totalKilos: totalKilos,

        price: price,

        total: totalAmount

    };

    // SAVE TO HISTORY

    transactions.unshift(transaction);

    localStorage.setItem(
        "coprasTransactions",
        JSON.stringify(transactions)
    );

    alert("Transaction successfully saved!");

    // RESET FORM

    document.getElementById("customer").value = "";

    document.getElementById("price").value = "";

    document.getElementById("kiloEntries").innerHTML = `
        <div class="kilo-row">
            <input type="number" class="kilo"
                placeholder="Enter kilos"
                min="0" step="any">

            <button class="remove-btn"
                onclick="removeRow(this)">✕</button>
        </div>
    `;

    document.getElementById("date").value =
        new Date().toLocaleDateString("en-CA");

    calculate();

    displayHistory();

}

// ==================================
// DISPLAY TRANSACTION HISTORY
// ==================================

function displayHistory() {

    const historyBody =
        document.getElementById("historyBody");

    const emptyMessage =
        document.getElementById("emptyMessage");

    const search =
        document.getElementById("searchHistory")
            .value.toLowerCase().trim();

    historyBody.innerHTML = "";

    let overallKilos = 0;

    let overallAmount = 0;

    // SUMMARY TOTALS

    transactions.forEach(transaction => {

        overallKilos += transaction.totalKilos;

        overallAmount += transaction.total;

    });

    document.getElementById("transactionCount").textContent =
        transactions.length;

    document.getElementById("overallKilos").textContent =
        overallKilos.toLocaleString("en-PH") + " kg";

    document.getElementById("overallAmount").textContent =
        formatMoney(overallAmount);

    // FILTER TRANSACTIONS

    const filteredTransactions = transactions.filter(transaction =>

        transaction.customer.toLowerCase().includes(search)

    );

    // EMPTY MESSAGE

    if (filteredTransactions.length === 0) {

        emptyMessage.style.display = "block";

        emptyMessage.textContent = transactions.length === 0
            ? "No transactions recorded yet."
            : "No matching transactions found.";

    } else {

        emptyMessage.style.display = "none";

    }

    // CREATE TABLE ROWS

    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");

        const entries = transaction.kilos
            .map(kilo => kilo.toLocaleString("en-PH") + " kg")
            .join(", ");

        const values = [

            transaction.date,

            transaction.customer,

            entries,

            transaction.totalKilos.toLocaleString("en-PH") + " kg",

            formatMoney(transaction.price),

            formatMoney(transaction.total)

        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        // DELETE BUTTON

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.onclick = function() {
            deleteTransaction(transaction.id);
        };

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        historyBody.appendChild(row);

    });

}

// ==================================
// DELETE TRANSACTION
// ==================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) {
        return;
    }

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    localStorage.setItem(
        "coprasTransactions",
        JSON.stringify(transactions)
    );

    displayHistory();

    alert("Transaction deleted successfully.");

}

// ==================================
// AUTOMATIC INPUT CALCULATION
// ==================================

document.addEventListener("input", function(event) {

    if (
        event.target.classList.contains("kilo") ||
        event.target.id === "price"
    ) {
        calculate();
    }

});

// ==================================
// INITIALIZE WEBSITE
// ==================================

calculate();

displayHistory();
