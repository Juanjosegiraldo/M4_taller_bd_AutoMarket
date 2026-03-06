const API_BASE_URL = 'http://localhost:3000/api';

const uploadStatus = document.getElementById('uploadStatus');
const schemaStatus = document.getElementById('schemaStatus');
const createTablesBtn = document.getElementById('createTablesBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const dropDatabaseBtn = document.getElementById('dropDatabaseBtn');

const userForm = document.getElementById('userForm');
const userIdInput = document.getElementById('userId');
const cancelUserBtn = document.getElementById('cancelUserBtn');
const userFormTitle = document.getElementById('userFormTitle');

const vehicleForm = document.getElementById('vehicleForm');
const vehicleIdInput = document.getElementById('vehicleId');
const cancelVehicleBtn = document.getElementById('cancelVehicleBtn');
const vehicleFormTitle = document.getElementById('vehicleFormTitle');

const transactionForm = document.getElementById('transactionForm');
const transactionIdInput = document.getElementById('transactionId');
const cancelTransactionBtn = document.getElementById('cancelTransactionBtn');
const transactionFormTitle = document.getElementById('transactionFormTitle');
const transactionInventorySelect = document.getElementById('transactionInventory');
const transactionUserSelect = document.getElementById('transactionUser');

const getJson = async (url, options = {}) => {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Request failed');
    }

    return data;
};

const renderUsers = (users) => {
    const tbody = document.getElementById('usersTableBody');

    tbody.innerHTML = users.map((user) => `
        <tr>
            <td>${user.name}</td>
            <td>${user.phone || '-'}</td>
            <td>${user.role}</td>
            <td>
                <button class="btn-warn" onclick="editUser(${user.id})">Edit</button>
                <button class="btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        </tr>
    `).join('');
};

const renderVehicles = (vehicles) => {
    const tbody = document.getElementById('vehiclesTableBody');

    tbody.innerHTML = vehicles.map((vehicle) => `
        <tr>
            <td>${vehicle.licensePlate}</td>
            <td>${vehicle.brand}</td>
            <td>
                <button class="btn-warn" onclick="editVehicle(${vehicle.id})">Edit</button>
                <button class="btn-danger" onclick="deleteVehicle(${vehicle.id})">Delete</button>
            </td>
        </tr>
    `).join('');
};

const renderTransactions = (transactions) => {
    const tbody = document.getElementById('transactionsTableBody');

    tbody.innerHTML = transactions.map((transaction) => `
        <tr>
            <td>${transaction.type}</td>
            <td>${transaction.licensePlate || '-'}</td>
            <td>${transaction.userName || '-'}</td>
            <td>${transaction.date || '-'}</td>
            <td>
                <button class="btn-warn" onclick="editTransaction(${transaction.id})">Edit</button>
                <button class="btn-danger" onclick="deleteTransaction(${transaction.id})">Delete</button>
            </td>
        </tr>
    `).join('');
};

const loadUsers = async () => {
    const users = await getJson(`${API_BASE_URL}/users`);
    renderUsers(users);
    return users;
};

const loadVehicles = async () => {
    const vehicles = await getJson(`${API_BASE_URL}/vehicles`);
    renderVehicles(vehicles);
    return vehicles;
};

const loadTransactions = async () => {
    const transactions = await getJson(`${API_BASE_URL}/transactions`);
    renderTransactions(transactions);
    return transactions;
};

const loadTransactionOptions = async () => {
    const [inventoryRecords, users] = await Promise.all([
        getJson(`${API_BASE_URL}/inventory`),
        getJson(`${API_BASE_URL}/users`)
    ]);

    transactionInventorySelect.innerHTML = [
        '<option value="">Select inventory</option>',
        ...inventoryRecords.map((item) => {
            const buyer = item.buyerName ? ` -> ${item.buyerName}` : '';
            return `<option value="${item.id}">${item.licensePlate} | ${item.sellerName}${buyer}</option>`;
        })
    ].join('');

    transactionUserSelect.innerHTML = [
        '<option value="">Select user</option>',
        ...users.map((user) => `<option value="${user.id}">${user.name} (${user.role})</option>`)
    ].join('');
};

const loadData = async () => {
    try {
        await Promise.all([loadUsers(), loadVehicles(), loadTransactions()]);
        await loadTransactionOptions();
    } catch (error) {
        schemaStatus.textContent = `Schema not ready: ${error.message}`;
    }
};

const resetUserForm = () => {
    userForm.reset();
    userIdInput.value = '';
    userFormTitle.textContent = 'User Form';
    cancelUserBtn.style.display = 'none';
};

const resetVehicleForm = () => {
    vehicleForm.reset();
    vehicleIdInput.value = '';
    vehicleFormTitle.textContent = 'Vehicle Form';
    cancelVehicleBtn.style.display = 'none';
};

const resetTransactionForm = () => {
    transactionForm.reset();
    transactionIdInput.value = '';
    transactionFormTitle.textContent = 'Transaction Form';
    cancelTransactionBtn.style.display = 'none';
};

window.editUser = async (userId) => {
    const user = await getJson(`${API_BASE_URL}/users/${userId}`);

    userIdInput.value = user.id;
    document.getElementById('userName').value = user.name || '';
    document.getElementById('userPhone').value = user.phone || '';
    document.getElementById('userRole').value = user.role || 'seller';

    userFormTitle.textContent = 'Edit User';
    cancelUserBtn.style.display = 'inline-block';
};

window.deleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) {
        return;
    }

    await getJson(`${API_BASE_URL}/users/${userId}`, { method: 'DELETE' });
    await loadData();
};

window.editVehicle = async (vehicleId) => {
    const vehicle = await getJson(`${API_BASE_URL}/vehicles/${vehicleId}`);

    vehicleIdInput.value = vehicle.id;
    document.getElementById('licensePlate').value = vehicle.licensePlate || '';
    document.getElementById('vehicleBrand').value = vehicle.brand || '';
    document.getElementById('vehicleColor').value = vehicle.color || '';
    document.getElementById('vehicleStatus').value = vehicle.status || '';

    vehicleFormTitle.textContent = 'Edit Vehicle';
    cancelVehicleBtn.style.display = 'inline-block';
};

window.deleteVehicle = async (vehicleId) => {
    if (!window.confirm('Delete this vehicle?')) {
        return;
    }

    await getJson(`${API_BASE_URL}/vehicles/${vehicleId}`, { method: 'DELETE' });
    await loadData();
};

window.editTransaction = async (transactionId) => {
    await loadTransactionOptions();

    const transaction = await getJson(`${API_BASE_URL}/transactions/${transactionId}`);

    transactionIdInput.value = transaction.id;
    transactionInventorySelect.value = String(transaction.inventoryId);
    transactionUserSelect.value = String(transaction.userId);
    document.getElementById('transactionType').value = transaction.type;
    document.getElementById('transactionDate').value = transaction.date || '';

    transactionFormTitle.textContent = 'Edit Transaction';
    cancelTransactionBtn.style.display = 'inline-block';
};

window.deleteTransaction = async (transactionId) => {
    if (!window.confirm('Delete this transaction?')) {
        return;
    }

    await getJson(`${API_BASE_URL}/transactions/${transactionId}`, { method: 'DELETE' });
    await loadData();
};

userForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const userPayload = {
        name: document.getElementById('userName').value.trim(),
        phone: document.getElementById('userPhone').value.trim() || null,
        role: document.getElementById('userRole').value
    };

    const userId = userIdInput.value;
    const endpoint = userId ? `${API_BASE_URL}/users/${userId}` : `${API_BASE_URL}/users`;
    const method = userId ? 'PUT' : 'POST';

    await getJson(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userPayload)
    });

    resetUserForm();
    await loadData();
});

vehicleForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const vehiclePayload = {
        licensePlate: document.getElementById('licensePlate').value.trim(),
        brand: document.getElementById('vehicleBrand').value.trim(),
        color: document.getElementById('vehicleColor').value.trim() || null,
        status: document.getElementById('vehicleStatus').value.trim() || null
    };

    const vehicleId = vehicleIdInput.value;
    const endpoint = vehicleId ? `${API_BASE_URL}/vehicles/${vehicleId}` : `${API_BASE_URL}/vehicles`;
    const method = vehicleId ? 'PUT' : 'POST';

    await getJson(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehiclePayload)
    });

    resetVehicleForm();
    await loadData();
});

transactionForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const transactionPayload = {
        inventoryId: Number(transactionInventorySelect.value),
        userId: Number(transactionUserSelect.value),
        type: document.getElementById('transactionType').value,
        date: document.getElementById('transactionDate').value
    };

    const transactionId = transactionIdInput.value;
    const endpoint = transactionId
        ? `${API_BASE_URL}/transactions/${transactionId}`
        : `${API_BASE_URL}/transactions`;
    const method = transactionId ? 'PUT' : 'POST';

    await getJson(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionPayload)
    });

    resetTransactionForm();
    await loadData();
});

cancelUserBtn.addEventListener('click', resetUserForm);
cancelVehicleBtn.addEventListener('click', resetVehicleForm);
cancelTransactionBtn.addEventListener('click', resetTransactionForm);

createTablesBtn.addEventListener('click', async () => {
    schemaStatus.textContent = 'Creating database/tables...';

    try {
        const result = await getJson(`${API_BASE_URL}/schema/create`, { method: 'POST' });
        schemaStatus.textContent = result.message;
        await loadData();
    } catch (error) {
        schemaStatus.textContent = error.message;
    }
});

clearDataBtn.addEventListener('click', async () => {
    if (!window.confirm('Clear all rows from tables and keep schema?')) {
        return;
    }

    schemaStatus.textContent = 'Clearing table data...';

    try {
        const result = await getJson(`${API_BASE_URL}/schema/clear`, { method: 'DELETE' });
        schemaStatus.textContent = result.message;
        await loadData();
    } catch (error) {
        schemaStatus.textContent = error.message;
    }
});

dropDatabaseBtn.addEventListener('click', async () => {
    if (!window.confirm('Drop complete database? This removes all tables and data.')) {
        return;
    }

    schemaStatus.textContent = 'Dropping database...';

    try {
        const result = await getJson(`${API_BASE_URL}/schema/drop-database`, { method: 'DELETE' });
        schemaStatus.textContent = result.message;
        document.getElementById('usersTableBody').innerHTML = '';
        document.getElementById('vehiclesTableBody').innerHTML = '';
        document.getElementById('transactionsTableBody').innerHTML = '';
        transactionInventorySelect.innerHTML = '<option value="">Select inventory</option>';
        transactionUserSelect.innerHTML = '<option value="">Select user</option>';
    } catch (error) {
        schemaStatus.textContent = error.message;
    }
});

document.getElementById('bulkUploadForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const file = document.getElementById('csvFile').files[0];
    if (!file) {
        uploadStatus.textContent = 'Select a CSV file first';
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    uploadStatus.textContent = 'Uploading CSV...';

    try {
        const result = await getJson(`${API_BASE_URL}/csv-upload`, {
            method: 'POST',
            body: formData
        });
        uploadStatus.textContent = result.message;
        await loadData();
    } catch (error) {
        uploadStatus.textContent = error.message;
    }
});

loadData();
