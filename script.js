/****************************************************
 * NAES POS SYSTEM - FULL STABLE VERSION
 * FIXED: NO RESET, NO DATA LOSS, FULL STORAGE SAFE
 ****************************************************/

// ===============================
// GLOBAL VARIABLES
// ===============================
let products = [];
let salesHistory = [];
let blockedUsers = JSON.parse(localStorage.getItem("blockedUsers")) || [];

let customers = [];
let receiptItems = [];
let bestSelling = {};

let total = 0;
let totalProfit = 0;

let currentUser = "";
let receiptNumber = 1001;

let authVersion = localStorage.getItem("authVersion") || "1";

// ===============================
// START SYSTEM
// ===============================


window.addEventListener("load", function () {

    currentUser = sessionStorage.getItem("currentUser");

    if (!currentUser) {
        alert("Please Login First");
        window.location.href = "home.html";
        return;
    }

    loadProducts();
    loadSalesHistory();
    loadCustomers();

    autoDailyReset();

    renderAll();
    updateDailyReport();
    updateBestSelling();

});

function getUser() {
    const user = localStorage.getItem("userData");
    return user ? JSON.parse(user) : null;
}


function loadProducts() {

    const data = localStorage.getItem("products");

    if (data) {
        products = JSON.parse(data);
    } else {
        products = [];
    }
}

// ===============================
// SAVE PRODUCTS
// ===============================
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}


// ===============================
// SAVE SALES
// ===============================
function saveSales() {
    localStorage.setItem("salesHistory", JSON.stringify(salesHistory));
}


// ===============================
// SAVE CUSTOMERS
// ===============================
function saveCustomers() {
    localStorage.setItem("customers", JSON.stringify(customers));
}


// ===============================
// MASTER RENDER FUNCTION
// ===============================
function renderAll() {

    refreshInventory();
    loadStockPage();
    renderProductDropdown();
    updateSalesHistory();
    updateBestSelling();
    checkLowStock();
}


// ===============================
// PRODUCT DROPDOWN FIX
// ===============================
function renderProductDropdown() {

    const select = document.getElementById("productSelect");
    if (!select) return;

    select.innerHTML = "<option value=''>Select Product</option>";

    // SORT A-Z
    products.sort((a, b) => a.name.localeCompare(b.name));

    products.forEach(p => {

        const option = document.createElement("option");

        option.value = p.name;
        option.textContent = `${p.name} - GHS ${p.price}`;

        select.appendChild(option);
    });
}


// ===============================
// INVENTORY TABLE
// ===============================
function refreshInventory() {

    const body = document.getElementById("inventoryBody");
    if (!body) return;

    body.innerHTML = "";

    products.forEach(product => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.category || "Others"}</td>
            <td>${product.cost || 0}</td>
            <td>${product.price || 0}</td>
            <td>${product.stock || 0}</td>
            <td>${product.expiry || "N/A"}</td>
            <td><button onclick="editProduct('${product.name}')">Edit</button></td>
        `;

  

        body.appendChild(row);
    });

    saveProducts();
}


// ===============================
// ADD NEW PRODUCT
// ===============================
function addNewProduct() {

    const name = document.getElementById("newProductName").value;

    if (!name) {
        alert("Product name required");
        return;
    }

    const product = {
        name: name,
        cost: parseFloat(document.getElementById("newProductCost").value) || 0,
        price: parseFloat(document.getElementById("newProductPrice").value) || 0,
        stock: parseInt(document.getElementById("newProductStock").value) || 0,
        category: document.getElementById("newProductCategory").value,
        expiry: document.getElementById("newProductExpiry").value
    };

    products.push(product);

    saveProducts();

    renderAll();

    alert("Product added successfully");
}


// ===============================
// EDIT PRODUCT (FULL FIX)
// ===============================
function editProduct(name) {

    const product = products.find(p => p.name === name);

    if (!product) return;

    const newName = prompt("Product Name", product.name);
    const newCategory = prompt("Category", product.category || "Others");
    const newCost = prompt("Cost Price", product.cost);
    const newPrice = prompt("Selling Price", product.price);
    const newStock = prompt("Stock", product.stock);
    const newExpiry = prompt("Expiry Date", product.expiry);

    if (newName) product.name = newName;
    if (newCategory) product.category = newCategory;
    if (newCost !== null) product.cost = parseFloat(newCost) || 0;
    if (newPrice !== null) product.price = parseFloat(newPrice) || 0;
    if (newStock !== null) product.stock = parseInt(newStock) || 0;
    if (newExpiry) product.expiry = newExpiry;

    saveProducts();
    renderAll();
}


// ===============================
// STOCK PAGE
// ===============================
function loadStockPage() {

    const body = document.getElementById("stockBody");
    if (!body) return;

    body.innerHTML = "";

    products.forEach(p => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${p.name}</td>
            <td>${p.stock}</td>
            <td>${p.cost}</td>
            <td>${p.price}</td>
            <td>${p.expiry || "N/A"}</td>
            <td><button onclick="addStock('${p.name}')">Add Stock</button></td>
        `;

        setTimeout(() => {

    let stock = Number(p.stock || product.stock);

    if (stock <= 5) {
        row.style.backgroundColor = "#ff4d4d"; // RED
    } 
    else if (stock <= 10) {
        row.style.backgroundColor = "#ffd966"; // YELLOW
    } 
    else {
        row.style.backgroundColor = "#b6fcb6"; // GREEN
    }

}, 0);


        body.appendChild(row);
    });
}


// ===============================
// ADD STOCK
// ===============================
function addStock(name) {

    const product = products.find(p => p.name === name);

    if (!product) return;

    const qty = parseInt(prompt("Quantity")) || 0;

    const cost = parseFloat(prompt("Cost Price")) || product.cost;
    const price = parseFloat(prompt("Selling Price")) || product.price;
    const expiry = prompt("Expiry Date", product.expiry || "");

    product.stock += qty;
    product.cost = cost;
    product.price = price;
    product.expiry = expiry;

    saveProducts();
    renderAll();

    alert("Stock updated");
}


// ===============================
// ADD ITEM TO CART (FIXED)
// ===============================

function addItem() {

    if (currentUser === "") {
        alert("Please Login First");
        return;
    }

    const select = document.getElementById("productSelect");

    if (!select.value) {
        alert("Please select a product");
        return;
    }

    const selectedProduct = products.find(p => p.name === select.value);

    if (!selectedProduct) {
        alert("Product not found");
        return;
    }

    const quantity = parseInt(document.getElementById("quantity").value);

    if (isNaN(quantity) || quantity <= 0) {
        alert("Invalid quantity");
        return;
    }

    if (selectedProduct.stock < quantity) {
        alert("Not enough stock");
        return;
    }

    const price = selectedProduct.price;
    const subtotal = price * quantity;

    const profit = (price - (selectedProduct.cost || 0)) * quantity;
    totalProfit += profit;

    selectedProduct.stock -= quantity;

    localStorage.setItem("products", JSON.stringify(products));

    refreshInventory();

    // rebuild dropdown
    const productSelect = document.getElementById("productSelect");
    productSelect.innerHTML = '<option value="">Select Product</option>';

    products.forEach(product => {
        const option = document.createElement("option");
        option.value = product.name;
        option.textContent = `${product.name} - GHS ${product.price}`;
        productSelect.appendChild(option);
    });

    checkLowStock();

    // cart row
    const row = document.createElement("tr");

   row.innerHTML = `
    <td>${selectedProduct.name}</td>
    <td>${quantity}</td>
    <td>${selectedProduct.stock}</td>
    <td>${subtotal.toFixed(2)}</td>
    <td>
        <button onclick="removeItem(this, ${subtotal}, ${quantity}, '${selectedProduct.name}')">
            Remove
        </button>
    </td>
`;

    document.getElementById("cart").appendChild(row);

    receiptItems.push({
        name: selectedProduct.name,
        qty: quantity,
        amount: subtotal
    });

    total += subtotal;

    document.getElementById("total").textContent = total.toFixed(2);
    document.getElementById("salesValue").textContent = total.toFixed(2);
    document.getElementById("revenue").textContent = total.toFixed(2);
const profitEl = document.getElementById("profit");
if (profitEl) profitEl.textContent = totalProfit.toFixed(2);

const revenueEl = document.getElementById("revenue");
if (revenueEl) revenueEl.textContent = total.toFixed(2);

const bestSellingEl = document.getElementById("bestSellingProducts");
if (bestSellingEl) {
    updateBestSelling();
}

    let itemCount = parseInt(document.getElementById("itemCount").textContent);
    document.getElementById("itemCount").textContent = itemCount + quantity;

    updateBestSelling();
}


// ===============================
// LOAD SALES
// ===============================
function loadSalesHistory() {

    const data = localStorage.getItem("salesHistory");

    if (data) {
        salesHistory = JSON.parse(data);
    } else {
        salesHistory = [];
    }
}

// ===============================
// LOAD CUSTOMERS
// ===============================
function loadCustomers() {
    customers = JSON.parse(localStorage.getItem("customers")) || [];
}

function updateSalesHistory() {

    const table = document.getElementById("salesHistoryBody");

    if (!table) return;

    table.innerHTML = "";

    salesHistory.forEach(sale => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${sale.receiptId}</td>
            <td>${sale.date}</td>
            <td>${sale.time}</td>
            <td>${sale.items.length}</td>
            <td>${Number(sale.total).toFixed(2)}</td>
            <td>${Number(sale.profit).toFixed(2)}</td>
        `;

        table.appendChild(row);
    });
}


function checkLowStock() {

    const box = document.getElementById("lowStockAlert");

    if (!box) return;

    box.innerHTML = "";

    products.forEach(p => {

        if (p.stock <= 5) {
            box.innerHTML += `<p style="color:red">${p.name} is LOW (${p.stock})</p>`;
        }

    });
}


function updateBestSelling() {

    const box = document.getElementById("bestSellingProducts");

    if (!box) return;

    box.innerHTML = "";

    for (let item in bestSelling) {
        box.innerHTML += `<p>${item}: ${bestSelling[item]}</p>`;
    }
}

function calculateChange() {

    const amountPaid = parseFloat(document.getElementById("amountPaid").value) || 0;

    const change = amountPaid - total;

    document.getElementById("change").textContent = change.toFixed(2);
}




function removeItem(button, amount, quantity, productName){

    button.parentElement.parentElement.remove();

    total -= amount;

    document.getElementById("total").textContent =
    total.toFixed(2);

    let currentItems =
    parseInt(document.getElementById("itemCount").textContent);

    document.getElementById("itemCount").textContent =
    currentItems - quantity;

    document.getElementById("salesValue").textContent =
    total.toFixed(2);
     const product =
    products.find(
        p => p.name === productName
    );

    if(product){

        product.stock += quantity;

        localStorage.setItem(
            "products",
            JSON.stringify(products)
        );

        refreshInventory();
    }

}


function generateReceipt() {

    const now = new Date();
    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();



    const receiptId =
        "REC-" + receiptNumber.toString().padStart(4, "0");

        const cashier =
currentUser || "Staff";


const customer =
document.getElementById("customerName").value || "Walk-In Customer";

const phone =
document.getElementById("customerPhone").value;

if(customer !== "Walk-In Customer"){

    customers.push({

        name: customer,

        phone: phone

    });

    updateCustomers();

}

    const amountPaid =
        parseFloat(document.getElementById("amountPaid").value) || 0;

    const change = amountPaid - total;

    let receiptText = `
    <center>
        <h2>NANA AWUAH ELITE SERVICE</h2>

        <p>
DOCUMENT SERVICES • PRINTING • DESIGN
</p>


        <p>
            UMaT SRID - Takoradi<br>
            Phone: 0537996266
        </p>

        <p>
            Receipt ID: ${receiptId}<br>
            Date: ${date}<br>
            Time: ${time}
        </p>

        <p>
Cashier: ${cashier}<br>
Customer: ${customer}
</p>

    </center>

    <hr>

    <table border="1" width="100%" cellspacing="0">
        <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Amount (GHS)</th>
        </tr>
    `;


    receiptItems.forEach(item => {
        receiptText += `
        <tr>
            <td>${item.name}</td>
            <td>${item.qty}</td>
            <td>${item.amount.toFixed(2)}</td>
        </tr>
        `;
    });

    receiptText += `
    </table>

    <hr>

    <table width="100%">


        <tr>
            <td><b>Total</b></td>
            <td align="right">GHS ${total.toFixed(2)}</td>
        </tr>

         <tr>
            <td><b>Paid</b></td>
            <td align="right">GHS ${amountPaid.toFixed(2)}</td>
        </tr>

        <tr>
            <td><b>Change</b></td>
            <td align="right">GHS ${change.toFixed(2)}</td>
        </tr>
    </table>

    <p>
Thank You For Choosing
Nana Awuah Elite Service
</p>

<p>
Goods Sold Are Not Returnable
</p>

<p>
Powered By NAES POS v1.0
</p>

    `;

    document.getElementById("receipt").innerHTML = receiptText;

    const qrDiv =
document.createElement("div");

qrDiv.id = "receiptQR";

document.getElementById("receipt")
.appendChild(qrDiv);

new QRCode(qrDiv, {

text:
receiptId +
" | Total: GHS " +
total.toFixed(2),

width:100,
height:100

});


    

localStorage.setItem(
    "salesHistory",
    JSON.stringify(salesHistory)
);

updateDailyReport();
updateBestSelling();

updateSalesHistory();
   
          let sales =
parseInt(
document.getElementById("dailySales").textContent
);

document.getElementById("dailySales").textContent =
sales + 1;

let revenue =
parseFloat(
document.getElementById("dailyRevenue").textContent
);

document.getElementById("dailyRevenue").textContent =
(revenue + total).toFixed(2);


let receiptCount =
parseInt(document.getElementById("receiptCount").textContent);

document.getElementById("receiptCount").textContent =
receiptCount + 1;


        receiptNumber++;
        localStorage.setItem(
    "receiptNumber",
    receiptNumber
);

const sale = {
    receiptId: "REC-" + Date.now(),
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString(),

    items: [...receiptItems],

    total: Number(total),
    profit: Number(totalProfit)
};

salesHistory.push(sale);

localStorage.setItem("salesHistory", JSON.stringify(salesHistory));

}

function printReceipt() {

    const receiptDiv = document.getElementById("receipt");

    if (!receiptDiv) return;

    const content = receiptDiv.innerHTML;

    const win = window.open("", "", "width=600,height=700");

    win.document.write(`
        <html>
        <head><title>Receipt</title></head>
        <body>${content}</body>
        </html>
    `);

    win.document.close();
    win.print();

    // 🔥 AFTER PRINT CLEANUP
    setTimeout(() => {

        // clear receipt
        receiptDiv.innerHTML = "";

        // clear cart
        document.getElementById("cart").innerHTML = "";

        // reset values
        document.getElementById("total").textContent = "0.00";
        document.getElementById("salesValue").textContent = "0.00";
        document.getElementById("itemCount").textContent = "0";
        document.getElementById("change").textContent = "0.00";
        document.getElementById("amountPaid").value = "";

        receiptItems = [];
        total = 0;

        // OPTIONAL: refresh POS data
        refreshInventory();
        checkLowStock();

    }, 500);
}


function updateSalesHistory() {

    const table = document.getElementById("salesHistoryBody");

    if (!table) return;

    table.innerHTML = "";

    salesHistory.forEach(sale => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${sale.receiptId}</td>
            <td>${sale.date}</td>
            <td>GHS ${Number(sale.total).toFixed(2)}</td>
            <td>
                <button onclick="viewSale('${sale.receiptId}')">
                    View
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}



function searchByDate() {

    const input = document.getElementById("dateSearch").value;

    const table = document.getElementById("salesHistory");

    table.innerHTML = "";

    salesHistory
        .filter(sale => sale.date === input)
        .forEach(sale => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${sale.receiptId}</td>
                <td>${sale.date}</td>
                <td>${sale.time}</td>
                <td>GHS ${sale.total.toFixed(2)}</td>
            `;

            table.appendChild(row);
        });
}


function viewSale(index){

    const sale =
    salesHistory[index];

    let details = "";

    sale.items.forEach(item => {

        details +=
        item.name +
        " | Qty: " +
        item.qty +
        " | GHS " +
        item.amount +
        "\n";

          });

    alert(
        "Receipt: " +
        sale.receiptId +
        "\n\n" +
        details +
        "\nTotal: GHS " +
        sale.total
    );

}

function viewSale(receiptId) {

    const sale = salesHistory.find(s => s.receiptId === receiptId);

    if (!sale) {
        alert("Sale not found");
        return;
    }

    let itemsText = "";

    sale.items.forEach(item => {
        itemsText += `
            ${item.name} x ${item.qty} = GHS ${item.amount}
        \n`;
    });

    const message = `
Receipt ID: ${sale.receiptId}
Date: ${sale.date}
Time: ${sale.time}

Items:
${itemsText}

TOTAL: GHS ${Number(sale.total).toFixed(2)}
PROFIT: GHS ${Number(sale.profit || 0).toFixed(2)}
    `;

    alert(message);
}

function refreshPOS() {

    // reload saved data first
    loadProducts(); // if you have it
    updateSalesHistory();
    checkLowStock();
    updateBestSelling();

    // refresh UI tables
    refreshInventory();
    loadStockPage();

    // reset POS screen values
    document.getElementById("productSelect").value = "";
    document.getElementById("quantity").value = 1;
    document.getElementById("cart").innerHTML = "";

    document.getElementById("total").textContent = "0.00";
    document.getElementById("salesValue").textContent = "0.00";
    document.getElementById("itemCount").textContent = "0";
    document.getElementById("change").textContent = "0.00";
}


function logout() {

    // clear login session
    sessionStorage.removeItem("currentUser");

    localStorage.removeItem("currentUser");

    // optional cleanup
    sessionStorage.clear();

    // redirect to login page
    window.location.href = "home.html";
}


function updateDailyReport() {

    const today = new Date().toLocaleDateString();

    let salesCount = 0;
    let revenue = 0;
    let profit = 0;

    salesHistory.forEach(sale => {

        if (sale.date === today) {

            // SAFE COUNTING
           salesCount += 1;

            // FORCE NUMBER CONVERSION (VERY IMPORTANT)
           revenue += parseFloat(sale.total) || 0;
           profit += parseFloat(sale.profit) || 0;

        }

    });

    document.getElementById("dailySales").textContent = salesCount;
    document.getElementById("dailyRevenue").textContent = revenue.toFixed(2);
    document.getElementById("profit").textContent = profit.toFixed(2);
}

function autoDailyReset() {

    const today = new Date().toLocaleDateString();

    const lastDate = localStorage.getItem("lastActiveDate");

    // IF NEW DAY DETECTED
    if (lastDate !== today) {

        // OPTIONAL: archive old sales first (recommended)
        const oldSales = JSON.parse(localStorage.getItem("salesHistory")) || [];

        if (oldSales.length > 0) {

            const archive = JSON.parse(localStorage.getItem("salesArchive")) || [];

            archive.push({
                date: lastDate,
                sales: oldSales
            });

            localStorage.setItem("salesArchive", JSON.stringify(archive));
        }

        // RESET DAILY DATA
        localStorage.setItem("salesHistory", JSON.stringify([]));

        // reset counters if you use them
        localStorage.setItem("dailySales", "0");
        localStorage.setItem("dailyRevenue", "0");
        localStorage.setItem("dailyProfit", "0");

        console.log("NEW DAY DETECTED → SALES RESET DONE");
    }

    // UPDATE DATE ALWAYS
    localStorage.setItem("lastActiveDate", today);
}

let logOpen = false;

function showDailySalesLog() {

    const container = document.getElementById("dailySalesLog");

    if (!container) return;

    // 🔥 IF OPEN → CLOSE IT
    if (logOpen) {
        container.innerHTML = "";
        logOpen = false;
        return;
    }

    // 🔥 OTHERWISE OPEN IT
    container.innerHTML = "";

    const table = document.createElement("table");

    table.style.width = "100%";
    table.style.borderCollapse = "collapse";

    table.innerHTML = `
        <thead>
            <tr>
                <th>Receipt</th>
                <th>Time</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Total (GHS)</th>
            </tr>
        </thead>
        <tbody id="logBody"></tbody>
    `;

    const tbody = table.querySelector("#logBody");

    salesHistory.forEach(sale => {

        sale.items.forEach(item => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${sale.receiptId}</td>
                <td>${sale.time || "N/A"}</td>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>${item.amount}</td>
            `;

            tbody.appendChild(row);
        });
    });

    container.appendChild(table);

    logOpen = true;
}

function clearAllSalesData() {

    if (!confirm("Are you sure you want to delete ALL sales data?")) return;

    // clear main sales
    salesHistory = [];
    localStorage.setItem("salesHistory", JSON.stringify([]));

    // clear receipt/cart/session data
    receiptItems = [];
    total = 0;
    totalProfit = 0;

    // optional: reset dashboard counters
    localStorage.setItem("dailySales", "0");
    localStorage.setItem("dailyRevenue", "0");
    localStorage.setItem("dailyProfit", "0");

    // clear UI
    const cart = document.getElementById("cart");
    if (cart) cart.innerHTML = "";

    const receipt = document.getElementById("receipt");
    if (receipt) receipt.innerHTML = "";

    const totalEl = document.getElementById("total");
    if (totalEl) totalEl.textContent = "0.00";

    alert("Sales data cleared successfully!");
}



function openAdmin() {
  window.location.href = "admin.html";
}

function protectPage(requiredRole) {

  const user = sessionStorage.getItem("currentUser");
  const role = sessionStorage.getItem("role");

  if (!user) {
    window.location.href = "home.html";
    return;
  }

  if (requiredRole === "admin" && role !== "admin") {
    alert("❌ Access denied (Admin only)");
    window.location.href = "dashboard.html";
  }
}


function canAccess(page) {

  const current = sessionStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(u => u.username === current);

  if (!user) return false;

  if (user.role === "admin") return true;

  if (user.permissions.includes("all")) return true;

  return user.permissions.includes(page);
}


document.addEventListener("DOMContentLoaded", function () {
    initApp();
});




function initApp() {

    const user = getUser();

    if (!user) {
        window.location.href = "home.html";
        return;
    }

    currentUser = user.username;

    loadProducts();
    loadSalesHistory();
    loadCustomers();

    autoDailyReset();

    renderAll();
    updateDailyReport();
    updateBestSelling();
}