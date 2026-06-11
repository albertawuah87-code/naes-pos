/****************************************************
 * NAES POS - ADMIN SYSTEM (FINAL FIXED VERSION)
 ****************************************************/

let users = JSON.parse(localStorage.getItem("pos_users")) || [];

// ===============================
// LOAD USERS ON PAGE OPEN
// ===============================
window.addEventListener("load", function () {
    loadUsers();
});

// ===============================
// PERMISSIONS SYSTEM (FIXED)
// ===============================
function getPermissions(role) {

    if (role === "admin") {
        return [
            "make_sale",
            "view_products",
            "manage_inventory",
            "view_reports",
            "view_daily_reports",
            "manage_customers",
            "view_admin_panel"
        ];
    }

    if (role === "cashier") {
        return [
            "make_sale",
            "view_products"
        ];
    }

    return [];
}

// ===============================
// ADD USER (FIXED)
// ===============================
function addUser() {

    const username = document.getElementById("newUser").value.trim();
    const password = document.getElementById("newPass").value.trim();
    const role = document.getElementById("role").value;

    if (!username || !password) {
        alert("Username and Password are required!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("pos_users")) || [];

    // prevent duplicate usernames
    if (users.some(u => u.username === username)) {
        alert("Username already exists!");
        return;
    }

    // CREATE USER WITH CORRECT PERMISSIONS
    const newUser = {
        username: username,
        password: password,
        role: role,
        status: "ACTIVE",
        permissions: getPermissions(role)
    };

    users.push(newUser);

    localStorage.setItem("pos_users", JSON.stringify(users));

    alert("User added successfully!");

    // clear inputs
    document.getElementById("newUser").value = "";
    document.getElementById("newPass").value = "";

    loadUsers();
}

// ===============================
// LOAD USERS (DISPLAY)
// ===============================
function loadUsers() {

    let users = JSON.parse(localStorage.getItem("pos_users")) || [];

    const container = document.getElementById("userList");
    container.innerHTML = "";

    if (users.length === 0) {
        container.innerHTML = "<p>No users yet.</p>";
        return;
    }

    users.forEach((user, index) => {

        const isBlocked = user.status === "BLOCKED";

        const div = document.createElement("div");

        div.className = "user";

        div.innerHTML = `
            <div class="user-info">
                <strong>${user.username}</strong> (${user.role})
                <span class="status ${isBlocked ? 'blocked' : 'active'}">
                    ${isBlocked ? 'BLOCKED' : 'ACTIVE'}
                </span>
            </div>

            <div>
                <button onclick="editPermissions(${index})">Permissions</button>

                <button onclick="toggleBlock(${index})">
                    ${isBlocked ? 'Unblock' : 'Block'}
                </button>

                <button onclick="deleteUser(${index})">Delete</button>
            </div>
        `;

        container.appendChild(div);
    });
}

// ===============================
// EDIT PERMISSIONS (OPTIONAL UI)
// ===============================
function editPermissions(index) {

    let users = JSON.parse(localStorage.getItem("pos_users")) || [];
    const user = users[index];

    let perms = prompt(
        "Edit permissions (comma separated):",
        user.permissions.join(",")
    );

    if (!perms) return;

    user.permissions = perms.split(",").map(p => p.trim());

    localStorage.setItem("pos_users", JSON.stringify(users));

    loadUsers();

    alert("Permissions updated!");
}

// ===============================
// BLOCK / UNBLOCK USER
// ===============================
function toggleBlock(index) {

    let users = JSON.parse(localStorage.getItem("pos_users")) || [];

    if (users[index].role === "admin") {
        alert("You cannot block Admin!");
        return;
    }

    users[index].status =
        users[index].status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

    localStorage.setItem("pos_users", JSON.stringify(users));

    loadUsers();
}

// ===============================
// DELETE USER
// ===============================
function deleteUser(index) {

    if (!confirm("Delete this user?")) return;

    let users = JSON.parse(localStorage.getItem("pos_users")) || [];

    users.splice(index, 1);

    localStorage.setItem("pos_users", JSON.stringify(users));

    loadUsers();
}