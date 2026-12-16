const CART_KEY = 'urbanThreadsCart';

let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (err) {
  }
}

const formatPrice = (amount) => 'Rs. ' + amount.toLocaleString('en-US');

const SHIPPING_FEE = 250;

const getCartCount = () => cart.reduce((sum, item) => sum + item.quantity, 0);
const getCartSubtotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
const getCartTotal = () => (cart.length === 0 ? 0 : getCartSubtotal() + SHIPPING_FEE);

function updateCartCount() {
  const badge = document.getElementById('cart-count');
  if (badge) {
    const count = getCartCount();
    badge.textContent = count;
    badge.hidden = count === 0;
  }
}

function addToCart(product, quantity = 1) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    cart = cart.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
    );
  } else {
    cart = [
      ...cart,
      { id: product.id, name: product.name, price: product.price, image: product.image, quantity }
    ];
  }
  saveCart();
  updateCartCount();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  updateCartCount();
}

function setQuantity(id, quantity) {
  if (quantity < 1) {
    removeFromCart(id);
    return;
  }
  cart = cart.map((item) => (item.id === id ? { ...item, quantity: Math.min(99, quantity) } : item));
  saveCart();
  updateCartCount();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartCount();
}

function flashAdded(button) {
  const original = button.textContent;
  button.textContent = 'Added ✓';
  button.disabled = true;
  setTimeout(() => {
    button.textContent = original;
    button.disabled = false;
  }, 900);
}

async function fetchProducts() {
  const response = await fetch('products.json');
  if (!response.ok) {
    throw new Error('Could not load products (HTTP ' + response.status + ')');
  }
  return response.json();
}

function showStatus(message) {
  const status = document.getElementById('status');
  if (status) {
    status.textContent = message;
    status.hidden = !message;
  }
}

function productCardHTML(product) {
  return `
    <div class="col">
      <div class="card h-100">
        <a href="product.html?id=${product.id}">
          <img src="${product.image}" class="card-img-top" alt="${product.name}">
        </a>
        <div class="card-body d-flex flex-column">
          <h2 class="card-title h6">${product.name}</h2>
          <p class="card-text price">${formatPrice(product.price)}</p>
          <button type="button" class="btn btn-dark mt-auto w-100 rounded-0" data-add="${product.id}">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

function initHomePage(products) {
  const grid = document.getElementById('product-grid');
  const filters = document.getElementById('filters');
  const sortBtn = document.getElementById('sort-btn');
  const sortMenu = document.getElementById('sort-menu');
  const heading = document.getElementById('collection-heading');
  const searchToggle = document.getElementById('search-toggle');
  const searchDrawer = document.getElementById('search-drawer');
  const searchInput = document.getElementById('search-input');
  const searchClose = document.getElementById('search-close');
  const genderLinks = document.querySelectorAll('.nav-links [data-gender]');

  const params = new URLSearchParams(window.location.search);
  let gender = params.get('gender') || 'all';
  let category = 'all';
  let searchQuery = '';
  let sortDirection = null;

  if (params.get('search') === 'open' && searchDrawer && searchInput) {
    searchDrawer.hidden = false;
    searchInput.focus();
  }

  function updateNavActiveState() {
    genderLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.gender === gender);
    });
    if (heading) {
      if (gender === 'men') heading.textContent = "Men's Collection";
      else if (gender === 'women') heading.textContent = "Women's Collection";
      else heading.textContent = 'New Arrivals';
    }
  }

  function render() {
    let list = products.filter((p) => {
      const matchesGender = gender === 'all' || p.gender === gender || p.gender === 'unisex';
      const matchesCategory = category === 'all' || p.category === category;
      const matchesSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery) ||
        p.category.toLowerCase().includes(searchQuery);
      return matchesGender && matchesCategory && matchesSearch;
    });

    if (sortDirection === 'asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortDirection === 'desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    grid.innerHTML = list.map(productCardHTML).join('');
    showStatus(list.length === 0 ? 'No matching products found.' : '');
  }

  genderLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      gender = link.dataset.gender;
      updateNavActiveState();
      render();
    });
  });

  if (searchToggle && searchDrawer && searchInput) {
    searchToggle.addEventListener('click', (event) => {
      event.preventDefault();
      searchDrawer.hidden = !searchDrawer.hidden;
      if (!searchDrawer.hidden) {
        searchInput.focus();
      } else {
        searchInput.value = '';
        searchQuery = '';
        render();
      }
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      render();
    });

    if (searchClose) {
      searchClose.addEventListener('click', () => {
        searchDrawer.hidden = true;
        searchInput.value = '';
        searchQuery = '';
        render();
      });
    }
  }

  filters.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-category]');
    if (!btn) return;
    category = btn.dataset.category;
    filters.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });

  sortBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isHidden = sortMenu.hidden;
    sortMenu.hidden = !isHidden;
    sortBtn.setAttribute('aria-expanded', String(isHidden));
  });

  sortMenu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-sort]');
    if (!option) return;
    sortDirection = option.dataset.sort;
    sortMenu.querySelectorAll('.sort-option').forEach((opt) => opt.classList.toggle('active', opt === option));
    sortBtn.textContent = sortDirection === 'asc' ? 'Price: Low to High' : 'Price: High to Low';
    sortMenu.hidden = true;
    sortBtn.setAttribute('aria-expanded', 'false');
    render();
  });

  document.addEventListener('click', (event) => {
    if (!sortMenu.hidden && !event.target.closest('.sort-wrapper')) {
      sortMenu.hidden = true;
      sortBtn.setAttribute('aria-expanded', 'false');
    }
  });

  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-add]');
    if (!btn) return;
    const product = products.find((p) => p.id === Number(btn.dataset.add));
    if (product) {
      addToCart(product);
      flashAdded(btn);
    }
  });

  updateNavActiveState();
  render();
}

function initProductPage(products) {
  const container = document.getElementById('product-detail');
  const id = Number(new URLSearchParams(window.location.search).get('id')) || 1;
  const product = products.find((p) => p.id === id);

  if (!product) {
    container.innerHTML = '<p>Product not found. <a href="index.html">Back to shop</a></p>';
    return;
  }

  let quantity = 1;

  document.title = 'Urban Threads | ' + product.name;
  container.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" class="img-fluid w-100" alt="${product.name}">
    </div>
    <div class="product-details">
      <h1 class="h2">${product.name}</h1>
      <p class="detail-price">${formatPrice(product.price)}</p>
      <div class="mb-3">
        <p class="form-label fw-semibold mb-2">Quantity</p>
        <div class="qty-stepper bg-white" role="group" aria-label="Quantity for ${product.name}">
          <button type="button" data-qty-change="-1" aria-label="Decrease quantity">&minus;</button>
          <span id="detail-qty-val">1</span>
          <button type="button" data-qty-change="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button type="button" id="add-btn" class="btn btn-dark btn-lg w-100 rounded-0">Add to Cart</button>
    </div>
    <div class="product-description">
      <h2 class="h4">Description</h2>
      <p>${product.description}</p>
    </div>`;

  const qtyValEl = document.getElementById('detail-qty-val');

  container.addEventListener('click', (event) => {
    const qtyBtn = event.target.closest('[data-qty-change]');
    if (!qtyBtn) return;
    quantity = Math.min(99, Math.max(1, quantity + Number(qtyBtn.dataset.qtyChange)));
    qtyValEl.textContent = quantity;
  });

  document.getElementById('add-btn').addEventListener('click', (event) => {
    addToCart(product, quantity);
    flashAdded(event.currentTarget);
  });
}

function cartRowHTML(item) {
  return `
    <div class="cart-row" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}" class="cart-thumb">
      <div>
        <h2 class="h6 text-uppercase mb-1">${item.name}</h2>
        <p class="small text-muted mb-1">${formatPrice(item.price)}</p>
        <button type="button" class="btn btn-link p-0 text-muted text-uppercase small text-decoration-none" data-remove="${item.id}">Remove</button>
      </div>
      <div class="cart-controls">
        <div class="text-sm-center">
          <div class="qty-stepper bg-white" role="group" aria-label="Quantity for ${item.name}">
            <button type="button" data-qty-change="-1" aria-label="Decrease quantity">&minus;</button>
            <span>${item.quantity}</span>
            <button type="button" data-qty-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <p class="fw-bold text-end mb-0 small">${formatPrice(item.price * item.quantity)}</p>
      </div>
    </div>`;
}

function renderCart() {
  const itemsEl = document.getElementById('cart-items');
  if (!itemsEl) return;
  const isEmpty = cart.length === 0;
  document.getElementById('cart-empty').hidden = !isEmpty;
  document.getElementById('cart-content').hidden = isEmpty;
  itemsEl.innerHTML = cart.map(cartRowHTML).join('');
  const subtotal = getCartSubtotal();
  const shipping = cart.length === 0 ? 0 : SHIPPING_FEE;
  const subtotalEl = document.getElementById('cart-subtotal');
  const shippingEl = document.getElementById('cart-shipping');
  const countEl = document.getElementById('summary-items-count');
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl) shippingEl.textContent = formatPrice(shipping);
  if (countEl) countEl.textContent = getCartCount();
  document.getElementById('cart-total').textContent = formatPrice(subtotal + shipping);
}

function initCartPage() {
  const itemsEl = document.getElementById('cart-items');

  itemsEl.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('[data-remove]');
    if (removeBtn) {
      removeFromCart(Number(removeBtn.dataset.remove));
      renderCart();
      return;
    }

    const qtyBtn = event.target.closest('[data-qty-change]');
    if (qtyBtn) {
      const row = qtyBtn.closest('.cart-row');
      const id = Number(row.dataset.id);
      const item = cart.find((entry) => entry.id === id);
      if (item) {
        setQuantity(id, item.quantity + Number(qtyBtn.dataset.qtyChange));
        renderCart();
      }
    }
  });

  renderCart();
}

document.addEventListener('DOMContentLoaded', async () => {
  updateCartCount();

  if (document.getElementById('cart-items')) {
    initCartPage();
    return;
  }

  const isHome = document.getElementById('product-grid');
  const isProduct = document.getElementById('product-detail');
  if (!isHome && !isProduct) return;

  showStatus('Loading products...');
  try {
    const products = await fetchProducts();
    showStatus('');
    if (isHome) initHomePage(products);
    if (isProduct) initProductPage(products);
  } catch (err) {
    console.error(err);
    showStatus('Sorry, products could not be loaded. Open the site through a local server (e.g. VS Code Live Server), not by double-clicking the file.');
  }
});