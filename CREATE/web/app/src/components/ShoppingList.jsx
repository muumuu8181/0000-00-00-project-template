import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Trash2, Plus, CheckSquare, Square } from 'lucide-react';

const ShoppingList = () => {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');

  useEffect(() => {
    const fetchItems = async () => {
      const allItems = await db.shoppingList.toArray();
      setItems(allItems);
    };
    fetchItems();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    const id = await db.shoppingList.add({ name: newItem, checked: false });
    setItems([...items, { id, name: newItem, checked: false }]);
    setNewItem('');
  };

  const handleToggle = async (id, checked) => {
    await db.shoppingList.update(id, { checked: !checked });
    setItems(items.map(item => item.id === id ? { ...item, checked: !checked } : item));
  };

  const handleDelete = async (id) => {
    await db.shoppingList.delete(id);
    setItems(items.filter(item => item.id !== id));
  };

  const handleClearChecked = async () => {
    const checkedIds = items.filter(i => i.checked).map(i => i.id);
    await db.shoppingList.bulkDelete(checkedIds);
    setItems(items.filter(i => !i.checked));
  };

  return (
    <div className="shopping-list-container">
      <h2>Shopping List</h2>

      <form onSubmit={handleAddItem} className="add-item-form">
        <input
          type="text"
          value={newItem}
          onChange={e => setNewItem(e.target.value)}
          placeholder="Add item..."
        />
        <button type="submit" className="btn btn-primary">
          <Plus className="icon" />
        </button>
      </form>

      <div className="list-actions">
        {items.some(i => i.checked) && (
          <button onClick={handleClearChecked} className="btn btn-sm btn-danger">
            Clear Checked
          </button>
        )}
      </div>

      <ul className="shopping-list">
        {items.map(item => (
          <li key={item.id} className={item.checked ? 'checked' : ''}>
            <span onClick={() => handleToggle(item.id, item.checked)} className="check-icon">
              {item.checked ? <CheckSquare /> : <Square />}
            </span>
            <span className="item-name">{item.name}</span>
            <button onClick={() => handleDelete(item.id)} className="btn btn-icon btn-danger">
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>

      {items.length === 0 && <p className="empty-msg">List is empty.</p>}
    </div>
  );
};

export default ShoppingList;
