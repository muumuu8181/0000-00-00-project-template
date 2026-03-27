document.addEventListener('DOMContentLoaded', () => {
    const itemList = document.getElementById('item-list');
    const addBtn = document.getElementById('add-btn');
    const addModal = document.getElementById('add-modal');
    const cancelAdd = document.getElementById('cancel-add');
    const addForm = document.getElementById('add-form');

    const scanInput = document.getElementById('scan-input');
    const scanInc = document.getElementById('scan-inc');
    const scanDec = document.getElementById('scan-dec');
    const scanMessage = document.getElementById('scan-message');

    // Shopping List Elements
    const shoppingListBtn = document.getElementById('shopping-list-btn');
    const shoppingModal = document.getElementById('shopping-modal');
    const closeShopping = document.getElementById('close-shopping');
    const shoppingListContent = document.getElementById('shopping-list-content');
    const shoppingCount = document.getElementById('shopping-count');
    const printListBtn = document.getElementById('print-list');

    // Fetch and render items
    async function fetchItems() {
        try {
            const res = await fetch('/api/items');
            if (!res.ok) throw new Error('Failed to fetch items');
            const items = await res.json();
            renderItems(items);
            updateShoppingCount(items);
        } catch (error) {
            console.error(error);
            scanMessage.textContent = 'Error fetching inventory.';
        }
    }

    function updateShoppingCount(items) {
        const lowStockCount = items.filter(i => i.quantity <= i.threshold).length;
        shoppingCount.textContent = lowStockCount;
        if (lowStockCount > 0) {
            shoppingCount.classList.remove('hidden');
        } else {
            shoppingCount.classList.add('hidden');
        }
    }

    function renderItems(items) {
        itemList.textContent = ''; // clear safely
        items.forEach(item => {
            const isLow = item.quantity <= item.threshold;

            const itemDiv = document.createElement('div');
            itemDiv.className = `p-4 bg-white rounded-lg shadow flex justify-between items-center ${isLow ? 'border-l-4 border-red-500' : ''}`;

            const infoDiv = document.createElement('div');

            const nameEl = document.createElement('h3');
            nameEl.className = 'font-bold text-lg';
            nameEl.textContent = item.name;

            const detailsEl = document.createElement('p');
            detailsEl.className = 'text-sm text-gray-500';

            const qtySpan = document.createElement('span');
            qtySpan.className = 'font-semibold text-gray-800';
            qtySpan.textContent = item.quantity;

            detailsEl.appendChild(document.createTextNode('Qty: '));
            detailsEl.appendChild(qtySpan);
            detailsEl.appendChild(document.createTextNode(` / Threshold: ${item.threshold}`));

            infoDiv.appendChild(nameEl);
            infoDiv.appendChild(detailsEl);

            if (item.nfc_tag_id) {
                const tagSpan = document.createElement('span');
                tagSpan.className = 'text-xs bg-gray-200 px-2 py-1 rounded';
                tagSpan.textContent = `Tag: ${item.nfc_tag_id}`;
                infoDiv.appendChild(tagSpan);
            }

            const btnDiv = document.createElement('div');
            btnDiv.className = 'flex gap-2';

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200';
            deleteBtn.textContent = 'Delete';
            deleteBtn.onclick = () => deleteItem(item.id);

            const editBtn = document.createElement('button');
            editBtn.className = 'bg-gray-100 text-gray-600 px-3 py-1 rounded hover:bg-gray-200';
            editBtn.textContent = 'Edit';
            editBtn.onclick = () => editItem(item.id);

            btnDiv.appendChild(deleteBtn);
            btnDiv.appendChild(editBtn);

            itemDiv.appendChild(infoDiv);
            itemDiv.appendChild(btnDiv);
            itemList.appendChild(itemDiv);
        });
    }

    async function deleteItem(id) {
        if (confirm('Delete this item?')) {
            await fetch(`/api/items/${id}`, { method: 'DELETE' });
            fetchItems();
        }
    }

    async function editItem(id) {
        const newQty = prompt('Enter new quantity:');
        if (newQty !== null) {
            await fetch(`/api/items/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity: parseInt(newQty) })
            });
            fetchItems();
        }
    }

    // Modal Handling
    addBtn.addEventListener('click', () => addModal.classList.remove('hidden'));
    cancelAdd.addEventListener('click', () => addModal.classList.add('hidden'));

    // Shopping List Handling
    shoppingListBtn.addEventListener('click', async () => {
        try {
            const res = await fetch('/api/shopping-list');
            const items = await res.json();
            renderShoppingList(items);
            shoppingModal.classList.remove('hidden');
        } catch (e) {
            alert('Failed to load shopping list');
        }
    });

    closeShopping.addEventListener('click', () => shoppingModal.classList.add('hidden'));

    printListBtn.addEventListener('click', () => {
        window.print();
    });

    function renderShoppingList(items) {
        shoppingListContent.textContent = '';
        if (items.length === 0) {
            shoppingListContent.textContent = 'Everything is well stocked!';
            return;
        }

        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'flex justify-between items-center border-b py-2';

            const name = document.createElement('span');
            name.className = 'font-medium';
            name.textContent = item.name;

            const detail = document.createElement('span');
            detail.className = 'text-sm text-gray-500';
            detail.textContent = `Have: ${item.quantity} (Min: ${item.threshold})`;

            row.appendChild(name);
            row.appendChild(detail);
            shoppingListContent.appendChild(row);
        });
    }

    // Form Submission
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addForm);
        const data = {
            name: formData.get('name'),
            quantity: parseInt(formData.get('quantity')),
            threshold: parseInt(formData.get('threshold')),
            nfc_tag_id: formData.get('nfc_tag_id') || null
        };

        try {
            const res = await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                addModal.classList.add('hidden');
                addForm.reset();
                fetchItems();
            } else {
                alert('Failed to add item');
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Scan Simulation
    async function simulateScan(action) {
        const tag = scanInput.value.trim();
        if (!tag) {
            scanMessage.textContent = 'Enter a Tag ID first.';
            return;
        }

        try {
            const res = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nfc_tag_id: tag, action })
            });

            if (res.ok) {
                const item = await res.json();
                scanMessage.textContent = `Scanned ${item.name}. New Qty: ${item.quantity}`;
                scanMessage.className = "mt-2 text-sm text-green-600";
                fetchItems();
            } else {
                const err = await res.json();
                scanMessage.textContent = `Error: ${err.detail}`;
                scanMessage.className = "mt-2 text-sm text-red-600";
            }
        } catch (error) {
            scanMessage.textContent = 'Network error.';
        }
    }

    scanInc.addEventListener('click', () => simulateScan('increment'));
    scanDec.addEventListener('click', () => simulateScan('decrement'));

    // Initial Load
    fetchItems();
});
