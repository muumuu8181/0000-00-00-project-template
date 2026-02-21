import { getAllProducts, removeProduct } from '../storage/db';

const render = async () => {
  const products = await getAllProducts();
  const list = document.getElementById('product-list');
  if (!list) return;

  list.innerHTML = '';

  if (products.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerText = 'No items tracked yet. Browse a product page to start tracking!';
    list.appendChild(empty);
    return;
  }

  products.forEach(p => {
    const li = document.createElement('li');
    li.className = 'product-item';

    const info = document.createElement('div');
    info.className = 'product-info';

    const title = document.createElement('span');
    title.className = 'product-title';
    title.innerText = p.title || 'Unknown Product';

    const price = document.createElement('span');
    price.className = 'product-price';
    price.innerText = `${p.currentPrice} ${p.currency}`;

    info.appendChild(title);
    info.appendChild(price);

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.innerHTML = '×';
    del.onclick = async () => {
      if (confirm(`Stop tracking "${p.title}"?`)) {
        await removeProduct(p.id);
        render();
      }
    };

    li.appendChild(info);
    li.appendChild(del);
    list.appendChild(li);
  });
};

document.addEventListener('DOMContentLoaded', render);
