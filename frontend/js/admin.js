/* ============================================================
   ADMIN.JS — Admin Dashboard Logic
   Products CRUD, Reservations Management, Stats
   ============================================================ */

/* ── State ──────────────────────────────────────────────── */
let adminProducts = [];
let adminReservations = [];
let editingProductId = null;

/* ── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Check admin auth
  if (!isLoggedIn() || !isAdmin()) {
    window.location.href = 'index.html';
    return;
  }

  renderAdminUserInfo();
  setupAdminNav();
  showSection('products');
  loadAdminProducts();
  loadAdminReservations();
});

/* ── Admin User Info ────────────────────────────────────── */
function renderAdminUserInfo() {
  const user = getUser();
  const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const el = document.getElementById('admin-user-card');
  if (el) {
    el.innerHTML = `
      <div class="admin-user-card__avatar">${initials}</div>
      <div class="admin-user-card__info">
        <div class="admin-user-card__name">${user.name}</div>
        <div class="admin-user-card__role">Administrador</div>
      </div>
    `;
  }
}

/* ── Navigation ─────────────────────────────────────────── */
function setupAdminNav() {
  document.querySelectorAll('.admin-nav-item[data-section]').forEach(item => {
    item.addEventListener('click', () => {
      showSection(item.dataset.section);
    });
  });

  // Mobile menu toggle
  document.getElementById('admin-menu-toggle')?.addEventListener('click', () => {
    document.getElementById('admin-sidebar').classList.toggle('open');
  });
}

function showSection(sectionId) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.admin-nav-item').forEach(n => n.classList.remove('active'));

  const section = document.getElementById(`section-${sectionId}`);
  const navItem = document.querySelector(`.admin-nav-item[data-section="${sectionId}"]`);

  if (section) section.classList.add('active');
  if (navItem) navItem.classList.add('active');

  // Close mobile sidebar
  document.getElementById('admin-sidebar')?.classList.remove('open');
}

/* ── Load Admin Products ────────────────────────────────── */
async function loadAdminProducts() {
  try {
    const data = await apiGetProducts();
    adminProducts = data.products || [];
    renderAdminProductsTable();
    updateStats();
  } catch (err) {
    showToast('Error al cargar productos: ' + err.message, 'error');
  }
}

function renderAdminProductsTable() {
  const tbody = document.getElementById('products-tbody');
  if (!tbody) return;

  if (adminProducts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:40px; color:var(--text-secondary);">
      No hay productos aún. ¡Crea el primero! ☝️
    </td></tr>`;
    return;
  }

  tbody.innerHTML = adminProducts.map(p => {
    const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
    const imgUrl = getImageUrl(p.imageUrl);
    return `
      <tr>
        <td>
          <div class="admin-table__product-cell">
            ${imgUrl
              ? `<img src="${imgUrl}" alt="${p.name}" class="admin-table__product-img">`
              : `<div class="admin-table__product-img" style="display:flex;align-items:center;justify-content:center;font-size:20px;">${p.category === 'SHOES' ? '👟' : '⌚'}</div>`
            }
            <div>
              <div class="admin-table__product-name">${p.name}</div>
              <div class="admin-table__product-cat">${p.category === 'SHOES' ? '👟 Zapatos' : '⌚ Relojes'}</div>
            </div>
          </div>
        </td>
        <td>$${p.price.toFixed(2)}</td>
        <td>${hasDiscount ? `<span style="color:var(--secondary); font-weight:700;">$${p.discountPrice.toFixed(2)}</span>` : '<span style="color:#9CA3AF;">—</span>'}</td>
        <td>
          <span class="badge ${p.stock > 0 ? 'badge--stock' : 'badge--out'}">
            ${p.stock}
          </span>
        </td>
        <td>${new Date(p.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</td>
        <td>
          <div class="admin-table__actions">
            <button class="edit-btn" onclick="openEditProduct('${p.id}')" title="Editar">✏️</button>
            <button class="delete-btn" onclick="deleteProduct('${p.id}', '${p.name.replace(/'/g, "\\'")}')" title="Eliminar">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/* ── Create / Edit Product ──────────────────────────────── */
function openCreateProduct() {
  editingProductId = null;
  document.getElementById('product-form-title').textContent = '➕ Nuevo Producto';
  document.getElementById('product-form').reset();
  document.getElementById('image-preview').innerHTML = `<div class="image-upload__placeholder">📷</div>`;
  document.getElementById('product-form-card').style.display = 'block';
  document.getElementById('product-form-card').scrollIntoView({ behavior: 'smooth' });
}

function openEditProduct(id) {
  const product = adminProducts.find(p => p.id === id);
  if (!product) return;

  editingProductId = id;
  document.getElementById('product-form-title').textContent = '✏️ Editar Producto';

  document.getElementById('prod-name').value = product.name;
  document.getElementById('prod-category').value = product.category;
  document.getElementById('prod-description').value = product.description || '';
  document.getElementById('prod-price').value = product.price;
  document.getElementById('prod-discount').value = product.discountPrice ?? '';
  document.getElementById('prod-stock').value = product.stock;

  const preview = document.getElementById('image-preview');
  const imgUrl = getImageUrl(product.imageUrl);
  if (imgUrl) {
    preview.innerHTML = `<img src="${imgUrl}" alt="${product.name}">`;
  } else {
    preview.innerHTML = `<div class="image-upload__placeholder">📷</div>`;
  }

  document.getElementById('product-form-card').style.display = 'block';
  document.getElementById('product-form-card').scrollIntoView({ behavior: 'smooth' });
}

function cancelProductForm() {
  editingProductId = null;
  document.getElementById('product-form').reset();
  document.getElementById('product-form-card').style.display = 'none';
}

function previewImage(input) {
  const preview = document.getElementById('image-preview');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(input.files[0]);
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();

  const form = document.getElementById('product-form');
  const formData = new FormData();

  formData.append('name', document.getElementById('prod-name').value);
  formData.append('category', document.getElementById('prod-category').value);
  formData.append('description', document.getElementById('prod-description').value);
  formData.append('price', document.getElementById('prod-price').value);
  formData.append('stock', document.getElementById('prod-stock').value);

  const discount = document.getElementById('prod-discount').value;
  if (discount !== '') {
    formData.append('discountPrice', discount);
  }

  const imageFile = document.getElementById('prod-image').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const btn = document.getElementById('product-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    if (editingProductId) {
      await apiUpdateProduct(editingProductId, formData);
      showToast('Producto actualizado exitosamente.', 'success');
    } else {
      await apiCreateProduct(formData);
      showToast('Producto creado exitosamente.', 'success');
    }
    cancelProductForm();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message || 'Error al guardar producto.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = editingProductId ? 'Actualizar' : 'Crear Producto';
  }
}

async function deleteProduct(id, name) {
  if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;

  try {
    await apiDeleteProduct(id);
    showToast('Producto eliminado.', 'success');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message || 'Error al eliminar producto.', 'error');
  }
}

/* ── Load Admin Reservations ────────────────────────────── */
async function loadAdminReservations() {
  try {
    const data = await apiGetAllReservations();
    adminReservations = data.reservations || [];
    renderAdminReservationsTable();
    updateStats();
  } catch (err) {
    showToast('Error al cargar reservas: ' + err.message, 'error');
  }
}

function renderAdminReservationsTable() {
  const tbody = document.getElementById('reservations-tbody');
  if (!tbody) return;

  if (adminReservations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:40px; color:var(--text-secondary);">
      No hay reservas aún.
    </td></tr>`;
    return;
  }

  tbody.innerHTML = adminReservations.map(r => {
    const isCancelled = r.status === 'CANCELLED';
    return `
      <tr>
        <td>
          <div>
            <div style="font-weight:600;">${r.user?.name || '—'}</div>
            <div style="font-size:12px; color:var(--text-secondary);">${r.user?.email || ''}</div>
          </div>
        </td>
        <td>
          <div style="font-weight:500;">${r.product?.name || '—'}</div>
          <div style="font-size:12px; color:var(--text-secondary);">${r.product?.category === 'SHOES' ? '👟' : '⌚'}</div>
        </td>
        <td style="text-align:center; font-weight:600;">${r.quantity}</td>
        <td style="font-size:13px;">📱 ${r.phoneNumber}</td>
        <td style="font-size:13px; max-width:200px;">📍 ${r.deliveryAddress}</td>
        <td>
          <span class="badge badge--${isCancelled ? 'cancelled' : 'confirmed'}">
            ${isCancelled ? 'Cancelada' : 'Confirmada'}
          </span>
        </td>
        <td style="font-size:13px; color:var(--text-secondary);">
          ${new Date(r.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </td>
      </tr>
    `;
  }).join('');
}

/* ── Stats ──────────────────────────────────────────────── */
function updateStats() {
  const totalProducts = adminProducts.length;
  const totalStock = adminProducts.reduce((sum, p) => sum + p.stock, 0);
  const totalReservations = adminReservations.filter(r => r.status === 'CONFIRMED').length;
  const totalRevenue = adminReservations
    .filter(r => r.status === 'CONFIRMED')
    .reduce((sum, r) => {
      const price = r.product?.price || 0;
      return sum + (price * r.quantity);
    }, 0);

  const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
  el('stat-products', totalProducts);
  el('stat-stock', totalStock);
  el('stat-reservations', totalReservations);
  el('stat-revenue', `$${totalRevenue.toFixed(0)}`);
}

/* ── Admin Logout ───────────────────────────────────────── */
function adminLogout() {
  apiLogout();
  window.location.href = 'index.html';
}
