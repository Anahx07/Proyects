/* ============================================================
   STORE.JS — Storefront Logic
   Product Grid, Filters, Reservations, My Orders
   ============================================================ */

/* ── State ──────────────────────────────────────────────── */
let allProducts = [];
let filteredProducts = [];
let activeCategory = '';
let discountOnly = false;
let sortBy = 'recommended';
let priceMin = '';
let priceMax = '';
let searchQuery = '';
let inStockOnly = false;

/* ── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderAuthUI();
  loadProducts();
  setupEventListeners();
});

/* ── Event Listeners Setup ──────────────────────────────── */
function setupEventListeners() {
  // Search
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  let debounceTimer;

  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = searchInput.value.trim();
      applyFilters();
    }, 300);
  });

  searchBtn.addEventListener('click', () => {
    searchQuery = searchInput.value.trim();
    applyFilters();
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      searchQuery = searchInput.value.trim();
      applyFilters();
    }
  });

  // Category buttons
  document.querySelectorAll('.cat-btn[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn[data-category]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      // Sync sidebar radio
      const radio = document.querySelector(`input[name="sidebar-cat"][value="${activeCategory}"]`);
      if (radio) radio.checked = true;
      applyFilters();
    });
  });

  // Discount toggle
  document.getElementById('btn-discount')?.addEventListener('click', function() {
    discountOnly = !discountOnly;
    this.classList.toggle('active', discountOnly);
    document.getElementById('sidebar-discount').checked = discountOnly;
    applyFilters();
  });

  // Sort
  document.getElementById('sort-select')?.addEventListener('change', function() {
    sortBy = this.value;
    applyFilters();
  });

  // Sidebar filters
  document.querySelectorAll('input[name="sidebar-cat"]').forEach(radio => {
    radio.addEventListener('change', () => {
      activeCategory = radio.value;
      document.querySelectorAll('.cat-btn[data-category]').forEach(b => {
        b.classList.toggle('active', b.dataset.category === activeCategory);
      });
      applyFilters();
    });
  });

  document.getElementById('sidebar-discount')?.addEventListener('change', function() {
    discountOnly = this.checked;
    document.getElementById('btn-discount')?.classList.toggle('active', discountOnly);
    applyFilters();
  });

  document.getElementById('sidebar-instock')?.addEventListener('change', function() {
    inStockOnly = this.checked;
    applyFilters();
  });

  document.getElementById('sidebar-min-price')?.addEventListener('input', function() {
    priceMin = this.value;
    applyFilters();
  });

  document.getElementById('sidebar-max-price')?.addEventListener('input', function() {
    priceMax = this.value;
    applyFilters();
  });

  // Clear filters
  document.getElementById('btn-clear-filters')?.addEventListener('click', clearAllFilters);

  // Sidebar mobile toggle
  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-backdrop').classList.toggle('active');
  });

  document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('active');
  });
}

/* ── Load Products ──────────────────────────────────────── */
async function loadProducts() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = `<div class="loading-screen"><div class="spinner"></div><span>Cargando catálogo...</span></div>`;

  try {
    const data = await apiGetProducts();
    allProducts = data.products || [];
    applyFilters();
  } catch (err) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <div class="empty-state__title">Error al cargar productos</div>
        <div class="empty-state__text">${err.message}</div>
        <button class="btn btn--primary" style="margin-top:16px;" onclick="loadProducts()">Reintentar</button>
      </div>
    `;
  }
}

/* ── Filter & Sort ──────────────────────────────────────── */
function applyFilters() {
  let products = [...allProducts];

  // Category
  if (activeCategory) {
    products = products.filter(p => p.category === activeCategory);
  }

  // Search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  // Discount only
  if (discountOnly) {
    products = products.filter(p => p.discountPrice != null && p.discountPrice < p.price);
  }

  // In stock only
  if (inStockOnly) {
    products = products.filter(p => p.stock > 0);
  }

  // Price range
  if (priceMin) {
    products = products.filter(p => {
      const effectivePrice = p.discountPrice ?? p.price;
      return effectivePrice >= parseFloat(priceMin);
    });
  }
  if (priceMax) {
    products = products.filter(p => {
      const effectivePrice = p.discountPrice ?? p.price;
      return effectivePrice <= parseFloat(priceMax);
    });
  }

  // Sort
  switch (sortBy) {
    case 'price-asc':
      products.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      break;
    case 'price-desc':
      products.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      break;
    default: // recommended — newest first
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  filteredProducts = products;
  renderProducts();
}

function clearAllFilters() {
  activeCategory = '';
  discountOnly = false;
  searchQuery = '';
  priceMin = '';
  priceMax = '';
  inStockOnly = false;
  sortBy = 'recommended';

  document.getElementById('search-input').value = '';
  document.getElementById('sort-select').value = 'recommended';
  document.getElementById('sidebar-min-price').value = '';
  document.getElementById('sidebar-max-price').value = '';
  document.getElementById('sidebar-discount').checked = false;
  document.getElementById('sidebar-instock').checked = false;
  document.getElementById('btn-discount')?.classList.remove('active');

  document.querySelectorAll('.cat-btn[data-category]').forEach(b => b.classList.remove('active'));
  document.querySelector('.cat-btn[data-category=""]').classList.add('active');

  const allRadio = document.querySelector('input[name="sidebar-cat"][value=""]');
  if (allRadio) allRadio.checked = true;

  applyFilters();
  showToast('Filtros limpiados', 'info');
}

/* ── Render Product Grid ────────────────────────────────── */
function renderProducts() {
  const grid = document.getElementById('product-grid');
  const countEl = document.getElementById('products-count');

  if (countEl) countEl.textContent = `${filteredProducts.length} producto${filteredProducts.length !== 1 ? 's' : ''}`;

  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">🔍</div>
        <div class="empty-state__title">No se encontraron productos</div>
        <div class="empty-state__text">Prueba con otros filtros o busca algo diferente.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredProducts.map((product, i) => {
    const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
    const effectivePrice = hasDiscount ? product.discountPrice : product.price;
    const discountPercent = hasDiscount ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;
    const imgUrl = getImageUrl(product.imageUrl);
    const categoryEmoji = product.category === 'SHOES' ? '👟' : '⌚';
    const outOfStock = product.stock <= 0;

    return `
      <div class="product-card" style="animation-delay: ${i * 0.06}s;">
        <div class="product-card__img-wrap">
          ${imgUrl
            ? `<img src="${imgUrl}" alt="${product.name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
               <div class="product-card__img-placeholder" style="display:none;">${categoryEmoji}</div>`
            : `<div class="product-card__img-placeholder">${categoryEmoji}</div>`
          }
          <div class="product-card__badges">
            ${hasDiscount ? `<span class="badge badge--discount">-${discountPercent}% 🎉</span>` : ''}
            ${outOfStock ? `<span class="badge badge--out">Agotado</span>` : ''}
          </div>
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${product.category === 'SHOES' ? '👟 Zapatos' : '⌚ Relojes'}</span>
          <h3 class="product-card__name">${product.name}</h3>
          <div class="product-card__pricing">
            <span class="product-card__price ${hasDiscount ? 'product-card__price--discount' : ''}">
              $${effectivePrice.toFixed(2)}
            </span>
            ${hasDiscount ? `<span class="product-card__original-price">$${product.price.toFixed(2)}</span>` : ''}
          </div>
          <span class="product-card__stock ${outOfStock ? '' : ''}">
            <span class="badge ${outOfStock ? 'badge--out' : 'badge--stock'}">
              ${outOfStock ? 'Sin stock' : `📦 ${product.stock} disponible${product.stock !== 1 ? 's' : ''}`}
            </span>
          </span>
          <div class="product-card__actions">
            ${outOfStock
              ? `<button class="btn btn--outline" disabled>Agotado</button>`
              : `<button class="btn btn--primary" onclick="handleReserve('${product.id}')">🛒 Reservar</button>`
            }
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ── Reserve Flow ───────────────────────────────────────── */
function handleReserve(productId) {
  if (!isLoggedIn()) {
    showToast('Debes iniciar sesión para reservar.', 'info');
    openLoginModal();
    return;
  }

  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const user = getUser();
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice : product.price;

  const overlay = document.getElementById('reserve-modal-overlay');
  overlay.innerHTML = `
    <div class="modal" style="max-width:500px;">
      <div class="modal__header">
        <h2 class="modal__title">🛒 Reservar Producto</h2>
        <button class="modal__close" onclick="closeModal('reserve-modal-overlay')">✕</button>
      </div>
      <div class="modal__body">
        <div style="display:flex; gap:16px; padding:16px; background:#F9FAFB; border-radius:12px;">
          <div style="width:72px; height:72px; border-radius:8px; overflow:hidden; background:#E5E7EB; flex-shrink:0;">
            ${product.imageUrl
              ? `<img src="${getImageUrl(product.imageUrl)}" style="width:100%;height:100%;object-fit:cover;" alt="${product.name}">`
              : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:28px;">${product.category === 'SHOES' ? '👟' : '⌚'}</div>`
            }
          </div>
          <div>
            <h3 style="font-weight:700; font-size:15px; margin-bottom:4px;">${product.name}</h3>
            <p style="font-size:20px; font-weight:800; color:${hasDiscount ? 'var(--secondary)' : 'var(--text-primary)'};">
              $${effectivePrice.toFixed(2)}
              ${hasDiscount ? `<span style="font-size:13px; text-decoration:line-through; color:var(--text-secondary); font-weight:400; margin-left:6px;">$${product.price.toFixed(2)}</span>` : ''}
            </p>
            <span class="badge badge--stock" style="margin-top:4px;">📦 ${product.stock} disponibles</span>
          </div>
        </div>

        <div id="reserve-error" style="display:none; color:#EF4444; font-size:13px; padding:10px; background:rgba(239,68,68,0.08); border-radius:8px;"></div>

        <div class="input-group">
          <label>Cantidad</label>
          <input type="number" id="reserve-qty" class="input-field" value="1" min="1" max="${product.stock}"
                 onchange="updateReserveTotal(${effectivePrice})"
                 oninput="updateReserveTotal(${effectivePrice})">
        </div>

        <div class="input-group">
          <label>Teléfono de contacto *</label>
          <input type="tel" id="reserve-phone" class="input-field" placeholder="0999999999" value="${user.phone || ''}">
        </div>

        <div class="input-group">
          <label>Dirección de entrega a domicilio *</label>
          <input type="text" id="reserve-address" class="input-field" placeholder="Av. Principal 123, Ciudad" value="${user.address || ''}">
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding:14px 16px; background:linear-gradient(135deg, rgba(108,60,225,0.06), rgba(244,63,142,0.06)); border-radius:12px;">
          <span style="font-size:14px; color:var(--text-secondary);">Total estimado:</span>
          <span id="reserve-total" style="font-size:22px; font-weight:800; color:var(--primary);">$${effectivePrice.toFixed(2)}</span>
        </div>

        <button class="btn btn--primary btn--lg" onclick="submitReservation('${product.id}')" id="reserve-btn" style="width:100%;">
          ✅ Confirmar Reserva
        </button>

        <p style="text-align:center; font-size:11px; color:var(--text-secondary); line-height:1.5;">
          Sin pagos en línea — coordinarás la entrega y pago directamente.
        </p>
      </div>
    </div>
  `;
  overlay.classList.add('active');
}

function updateReserveTotal(unitPrice) {
  const qty = parseInt(document.getElementById('reserve-qty').value) || 1;
  const total = unitPrice * qty;
  document.getElementById('reserve-total').textContent = `$${total.toFixed(2)}`;
}

async function submitReservation(productId) {
  const btn = document.getElementById('reserve-btn');
  const errorEl = document.getElementById('reserve-error');
  const quantity = parseInt(document.getElementById('reserve-qty').value);
  const phoneNumber = document.getElementById('reserve-phone').value.trim();
  const deliveryAddress = document.getElementById('reserve-address').value.trim();

  if (!phoneNumber || !deliveryAddress) {
    errorEl.textContent = 'El teléfono y la dirección de entrega son obligatorios.';
    errorEl.style.display = 'block';
    return;
  }

  if (quantity < 1) {
    errorEl.textContent = 'La cantidad debe ser al menos 1.';
    errorEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Procesando...';
  errorEl.style.display = 'none';

  try {
    const data = await apiCreateReservation({ productId, quantity, phoneNumber, deliveryAddress });
    closeModal('reserve-modal-overlay');

    showToast('🎉 ¡Reserva confirmada! Te contactaremos para coordinar la entrega.', 'success');

    // Update stock locally for instant UI feedback
    const product = allProducts.find(p => p.id === productId);
    if (product) {
      product.stock -= quantity;
    }
    applyFilters();

  } catch (err) {
    errorEl.textContent = err.message || 'Error al crear la reserva.';
    errorEl.style.display = 'block';
    btn.disabled = false;
    btn.textContent = '✅ Confirmar Reserva';
  }
}

/* ── My Reservations Modal ──────────────────────────────── */
async function openMyReservations() {
  if (!isLoggedIn()) {
    openLoginModal();
    return;
  }

  const overlay = document.getElementById('reserve-modal-overlay');
  overlay.innerHTML = `
    <div class="modal" style="max-width:600px;">
      <div class="modal__header">
        <h2 class="modal__title">📋 Mis Reservas</h2>
        <button class="modal__close" onclick="closeModal('reserve-modal-overlay')">✕</button>
      </div>
      <div class="modal__body">
        <div class="loading-screen" style="padding:30px;"><div class="spinner"></div><span>Cargando reservas...</span></div>
      </div>
    </div>
  `;
  overlay.classList.add('active');

  try {
    const data = await apiGetMyReservations();
    const reservations = data.reservations || [];
    const bodyEl = overlay.querySelector('.modal__body');

    if (reservations.length === 0) {
      bodyEl.innerHTML = `
        <div style="text-align:center; padding:30px;">
          <div style="font-size:48px; margin-bottom:12px;">📭</div>
          <h3 style="font-size:16px; font-weight:700; margin-bottom:6px;">Sin reservas aún</h3>
          <p style="font-size:13px; color:var(--text-secondary);">Explora el catálogo y reserva tus productos favoritos.</p>
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = `
      <div class="reservations-list">
        ${reservations.map(r => {
          const imgUrl = getImageUrl(r.product?.imageUrl);
          const isCancelled = r.status === 'CANCELLED';
          return `
            <div class="reservation-item">
              ${imgUrl
                ? `<img src="${imgUrl}" alt="${r.product?.name}" class="reservation-item__img">`
                : `<div class="reservation-item__img" style="display:flex;align-items:center;justify-content:center;font-size:20px;">${r.product?.category === 'SHOES' ? '👟' : '⌚'}</div>`
              }
              <div class="reservation-item__info">
                <div class="reservation-item__name">${r.product?.name || 'Producto'}</div>
                <div class="reservation-item__meta">
                  Cantidad: ${r.quantity} · ${new Date(r.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                <div class="reservation-item__meta">📍 ${r.deliveryAddress}</div>
              </div>
              <div class="reservation-item__right">
                <span class="badge badge--${isCancelled ? 'cancelled' : 'confirmed'}">
                  ${isCancelled ? 'Cancelada' : 'Confirmada'}
                </span>
                ${!isCancelled ? `<button class="btn btn--danger btn--sm" onclick="cancelReservation('${r.id}')">Cancelar</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } catch (err) {
    overlay.querySelector('.modal__body').innerHTML = `
      <div style="text-align:center; padding:20px; color:#EF4444;">
        Error al cargar reservas: ${err.message}
      </div>
    `;
  }
}

async function cancelReservation(id) {
  if (!confirm('¿Estás seguro de cancelar esta reserva? El stock se restaurará.')) return;

  try {
    await apiCancelReservation(id);
    showToast('Reserva cancelada. Stock restaurado.', 'success');
    openMyReservations(); // Refresh list
    loadProducts(); // Refresh catalog stock
  } catch (err) {
    showToast(err.message || 'Error al cancelar la reserva.', 'error');
  }
}
