const API_BASE = '/api/items';
const SCAN_API = '/api/scan';

document.addEventListener('DOMContentLoaded', () => {
    fetchItems();

    document.getElementById('addItemForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('itemName').value;
        const qty = parseFloat(document.getElementById('itemQty').value);
        const min = parseFloat(document.getElementById('itemMin').value);
        const nfc = document.getElementById('itemNfc').value;

        await addItem({
            name: name,
            quantity: qty,
            min_threshold: min,
            nfc_tag_id: nfc || null
        });

        document.getElementById('itemName').value = '';
        document.getElementById('itemQty').value = '';
        document.getElementById('itemMin').value = '1.0';
        document.getElementById('itemNfc').value = '';
    });
});

async function fetchItems() {
    try {
        const response = await fetch(API_BASE);
        const items = await response.json();
        renderTable(items);
    } catch (error) {
        console.error('Error fetching items:', error);
    }
}

async function addItem(item) {
    try {
        await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(item)
        });
        fetchItems();
    } catch (error) {
        console.error('Error adding item:', error);
    }
}

async function updateQuantity(id, change) {
    // First get the item to know current quantity
    try {
        const res = await fetch(`${API_BASE}/${id}`);
        const item = await res.json();
        const newQty = Math.max(0, item.quantity + change);

        await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQty })
        });
        fetchItems();
    } catch (error) {
        console.error('Error updating quantity:', error);
    }
}

async function simulateScan() {
    const nfcId = document.getElementById('scanNfcId').value;
    const action = document.getElementById('scanAction').value;
    const resultDiv = document.getElementById('scanResult');

    if (!nfcId) {
        resultDiv.textContent = 'Please enter an NFC ID';
        resultDiv.className = 'text-red-500 mt-2';
        return;
    }

    try {
        const response = await fetch(SCAN_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nfc_tag_id: nfcId, action: action })
        });

        if (response.ok) {
            const data = await response.json();
            resultDiv.textContent = `Success: ${data.message} (New Qty: ${data.new_quantity})`;
            resultDiv.className = 'text-green-500 mt-2';
            fetchItems();
        } else {
            const error = await response.json();
            resultDiv.textContent = `Error: ${error.detail}`;
            resultDiv.className = 'text-red-500 mt-2';
        }
    } catch (error) {
        console.error('Error scanning:', error);
        resultDiv.textContent = 'Network error during scan';
        resultDiv.className = 'text-red-500 mt-2';
    }
}

function renderTable(items) {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';

    items.forEach(item => {
        const tr = document.createElement('tr');
        const isLow = item.quantity <= item.min_threshold;

        tr.innerHTML = `
            <td class="p-2 border-b">${item.name}</td>
            <td class="p-2 border-b font-mono">${item.quantity}</td>
            <td class="p-2 border-b font-mono">${item.min_threshold}</td>
            <td class="p-2 border-b">
                ${isLow
                    ? '<span class="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold">LOW STOCK</span>'
                    : '<span class="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">OK</span>'}
            </td>
            <td class="p-2 border-b font-mono text-sm text-gray-500">${item.nfc_tag_id || '-'}</td>
            <td class="p-2 border-b">
                <button onclick="updateQuantity(${item.id}, 1)" class="bg-gray-200 hover:bg-gray-300 px-2 rounded">+</button>
                <button onclick="updateQuantity(${item.id}, -1)" class="bg-gray-200 hover:bg-gray-300 px-2 rounded ml-1">-</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}
