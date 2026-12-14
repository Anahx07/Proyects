/* ============================================================
   AUTH.JS — Auth UI Management (Modals, State, Header)
   ============================================================ */

/**
 * Renders login/register buttons or user info in the header
 * based on current auth state.
 */
function renderAuthUI() {
  const actionsEl = document.getElementById('header-actions');
  if (!actionsEl) return;

  if (isLoggedIn()) {
    const user = getUser();
    const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    actionsEl.innerHTML = `
      <button class="btn btn--ghost btn--sm" onclick="openMyReservations()" title="Mis Reservas">
        📋 <span class="hide-mobile">Mis Reservas</span>
      </button>
      <div class="header__user-info">
        <div class="user-avatar">${initials}</div>
        <span class="hide-mobile">${user.name}</span>
      </div>
      <button class="btn btn--ghost btn--sm" onclick="handleLogout()" title="Cerrar sesión">
        🚪
      </button>
      ${user.role === 'ADMIN' ? `<a href="admin.html" class="btn btn--accent btn--sm">⚙️ <span class="hide-mobile">Admin</span></a>` : ''}
    `;
  } else {
    actionsEl.innerHTML = `
      <button class="btn btn--ghost btn--sm" onclick="openLoginModal()">
        Iniciar sesión
      </button>
      <button class="btn btn--primary btn--sm" onclick="openRegisterModal()">
        Registrarse
      </button>
    `;
  }
}

/**
 * Opens the login modal.
 */
function openLoginModal() {
  const overlay = document.getElementById('auth-modal-overlay');
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal__header">
        <h2 class="modal__title">Iniciar Sesión</h2>
        <button class="modal__close" onclick="closeModal('auth-modal-overlay')">✕</button>
      </div>
      <div class="modal__body">
        <div id="login-error" style="display:none; color:#EF4444; font-size:13px; padding:10px; background:rgba(239,68,68,0.08); border-radius:8px;"></div>
        <div class="input-group">
          <label>Correo electrónico</label>
          <input type="email" id="login-email" class="input-field" placeholder="tu@correo.com" required>
        </div>
        <div class="input-group">
          <label>Contraseña</label>
          <input type="password" id="login-password" class="input-field" placeholder="••••••••" required>
        </div>
        <button class="btn btn--primary btn--lg" onclick="handleLogin()" id="login-btn" style="width:100%;">
          Entrar
        </button>
        <p style="text-align:center; font-size:13px; color:var(--text-secondary);">
          ¿No tienes cuenta?
          <a href="#" onclick="openRegisterModal(); return false;" style="color:var(--primary); font-weight:600;">Regístrate aquí</a>
        </p>
      </div>
    </div>
  `;
  overlay.classList.add('active');

  // Enter key support
  setTimeout(() => {
    const passField = document.getElementById('login-password');
    if (passField) passField.addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });
  }, 100);
}

/**
 * Opens the register modal.
 */
function openRegisterModal() {
  const overlay = document.getElementById('auth-modal-overlay');
  overlay.innerHTML = `
    <div class="modal" style="max-width:520px;">
      <div class="modal__header">
        <h2 class="modal__title">Crear Cuenta</h2>
        <button class="modal__close" onclick="closeModal('auth-modal-overlay')">✕</button>
      </div>
      <div class="modal__body">
        <div id="register-error" style="display:none; color:#EF4444; font-size:13px; padding:10px; background:rgba(239,68,68,0.08); border-radius:8px;"></div>
        <div class="input-group">
          <label>Nombre completo *</label>
          <input type="text" id="reg-name" class="input-field" placeholder="Juan Pérez" required>
        </div>
        <div class="input-group">
          <label>Correo electrónico *</label>
          <input type="email" id="reg-email" class="input-field" placeholder="tu@gmail.com" required>
        </div>
        <div class="input-group">
          <label>Contraseña *</label>
          <input type="password" id="reg-password" class="input-field" placeholder="Mínimo 6 caracteres" required>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="input-group">
            <label>Teléfono</label>
            <input type="tel" id="reg-phone" class="input-field" placeholder="0999999999">
          </div>
          <div class="input-group">
            <label>Dirección</label>
            <input type="text" id="reg-address" class="input-field" placeholder="Av. Principal 123">
          </div>
        </div>
        <button class="btn btn--primary btn--lg" onclick="handleRegister()" id="register-btn" style="width:100%;">
          Crear Cuenta
        </button>
        <p style="text-align:center; font-size:13px; color:var(--text-secondary);">
          ¿Ya tienes cuenta?
          <a href="#" onclick="openLoginModal(); return false;" style="color:var(--primary); font-weight:600;">Inicia sesión</a>
        </p>
      </div>
    </div>
  `;
  overlay.classList.add('active');
}

/**
 * Handles login form submission.
 */
async function handleLogin() {
  const btn = document.getElementById('login-btn');
  const errorEl = document.getElementById('login-error');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    errorEl.textContent = 'Completa todos los campos.';
    errorEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Entrando...';
  errorEl.style.display = 'none';

  try {
    const data = await apiLogin({ email, password });
    closeModal('auth-modal-overlay');
    showToast(`¡Bienvenido/a, ${data.user.name}!`, 'success');
    renderAuthUI();

    // If admin, offer redirect
    if (data.user.role === 'ADMIN') {
      showToast('Accede al Panel de Admin desde el botón ⚙️', 'info');
    }

    // Refresh products to show reserve buttons
    if (typeof loadProducts === 'function') loadProducts();
  } catch (err) {
    errorEl.textContent = err.message || 'Error al iniciar sesión.';
    errorEl.style.display = 'block';
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

/**
 * Handles register form submission.
 */
async function handleRegister() {
  const btn = document.getElementById('register-btn');
  const errorEl = document.getElementById('register-error');
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const phone = document.getElementById('reg-phone').value.trim();
  const address = document.getElementById('reg-address').value.trim();

  if (!name || !email || !password) {
    errorEl.textContent = 'Nombre, correo y contraseña son obligatorios.';
    errorEl.style.display = 'block';
    return;
  }

  if (password.length < 6) {
    errorEl.textContent = 'La contraseña debe tener al menos 6 caracteres.';
    errorEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creando cuenta...';
  errorEl.style.display = 'none';

  try {
    await apiRegister({ name, email, password, phone, address });
    showToast('¡Cuenta creada exitosamente! Ahora inicia sesión.', 'success');
    openLoginModal(); // Switch to login
  } catch (err) {
    errorEl.textContent = err.message || 'Error al registrarse.';
    errorEl.style.display = 'block';
    btn.disabled = false;
    btn.textContent = 'Crear Cuenta';
  }
}

/**
 * Handles logout.
 */
function handleLogout() {
  apiLogout();
  showToast('Sesión cerrada.', 'info');
  renderAuthUI();
  if (typeof loadProducts === 'function') loadProducts();
}

/**
 * Closes a modal by id.
 */
function closeModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
    e.target.classList.remove('active');
  }
});

// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(el => el.classList.remove('active'));
  }
});
