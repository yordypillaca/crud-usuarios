const API_BASE_URL =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000'
        : 'https://usuarios-hegf.onrender.com';

const userForm = document.getElementById('userForm');
const userId = document.getElementById('userId');
const nombreInput = document.getElementById('nombre');
const apellidoInput = document.getElementById('apellido');
const emailInput = document.getElementById('email');
const telefonoInput = document.getElementById('telefono');
const edadInput = document.getElementById('edad');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const usersBody = document.getElementById('usersBody');
const userCountEl = document.getElementById('userCount');

let usersCache = [];

document.addEventListener('DOMContentLoaded', loadUsers);

userForm.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', resetForm);

telefonoInput.addEventListener('input', () => {
    const d = telefonoInput.value.replace(/\D/g, '').slice(0, 9);
    if (telefonoInput.value !== d) telefonoInput.value = d;
});

usersBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id, 10);
    if (btn.dataset.action === 'edit') {
        const user = usersCache.find((u) => u.id === id);
        if (user) fillFormForEdit(user);
    } else if (btn.dataset.action === 'delete') {
        deleteUser(id);
    }
});

function escapeHtml(text) {
    if (text == null || text === '') return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function dash(val) {
    return val != null && val !== '' ? val : '—';
}

async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/usuarios`);
        if (!response.ok) throw new Error('Error al cargar usuarios');

        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        showMessage('Error al cargar usuarios: ' + error.message, 'error');
    }
}

function displayUsers(users) {
    usersCache = users;
    usersBody.innerHTML = '';

    if (userCountEl) {
        const n = users.length;
        userCountEl.textContent = n === 1 ? '1 usuario' : `${n} usuarios`;
    }

    if (users.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML =
            '<td colspan="6" class="empty-state">No hay usuarios todavía. Crea el primero con el formulario.</td>';
        usersBody.appendChild(tr);
        return;
    }

    users.forEach((user) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(dash(user.nombre))}</td>
            <td>${escapeHtml(dash(user.apellido))}</td>
            <td>${escapeHtml(dash(user.email))}</td>
            <td>${escapeHtml(dash(user.telefono))}</td>
            <td>${user.edad != null ? escapeHtml(String(user.edad)) : '—'}</td>
            <td class="td-actions">
                <div class="action-group" role="group" aria-label="Acciones">
                    <button type="button" class="action-btn edit-btn" data-action="edit" data-id="${user.id}">Editar</button>
                    <button type="button" class="action-btn delete-btn" data-action="delete" data-id="${user.id}">Eliminar</button>
                </div>
            </td>
        `;
        usersBody.appendChild(row);
    });
}

function fillFormForEdit(user) {
    userId.value = user.id;
    nombreInput.value = user.nombre ?? '';
    apellidoInput.value = user.apellido ?? '';
    emailInput.value = user.email ?? '';
    telefonoInput.value = String(user.telefono ?? '')
        .replace(/\D/g, '')
        .slice(0, 9);
    edadInput.value = user.edad != null ? user.edad : '';
    submitBtn.textContent = 'Actualizar usuario';
    cancelBtn.hidden = false;
    nombreInput.focus();
}

async function handleSubmit(e) {
    e.preventDefault();

    const tel = telefonoInput.value.replace(/\D/g, '');
    if (tel.length !== 9) {
        showMessage('El teléfono debe tener exactamente 9 dígitos.', 'error');
        telefonoInput.focus();
        return;
    }

    const userData = {
        nombre: nombreInput.value.trim(),
        apellido: apellidoInput.value.trim(),
        email: emailInput.value.trim(),
        telefono: tel,
        edad: edadInput.value ? parseInt(edadInput.value, 10) : null
    };

    const isEditing = Boolean(userId.value);
    const url = isEditing ? `${API_BASE_URL}/usuarios/${userId.value}` : `${API_BASE_URL}/usuarios`;
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.error || 'Error en la operación');
        }

        showMessage(
            isEditing ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente',
            'success'
        );
        resetForm();
        loadUsers();
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function deleteUser(id) {
    if (!confirm('¿Eliminar este usuario?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, { method: 'DELETE' });

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.error || 'Error al eliminar usuario');
        }

        showMessage('Usuario eliminado correctamente', 'success');
        loadUsers();
    } catch (error) {
        showMessage('Error al eliminar usuario: ' + error.message, 'error');
    }
}

function resetForm() {
    userForm.reset();
    userId.value = '';
    submitBtn.textContent = 'Crear usuario';
    cancelBtn.hidden = true;
}

function showMessage(message, type) {
    const existingMessage = document.querySelector('.message');
    if (existingMessage) existingMessage.remove();

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;

    const main = document.querySelector('.app-main');
    main.insertBefore(messageDiv, main.firstChild);

    setTimeout(() => {
        if (messageDiv.parentNode) messageDiv.remove();
    }, 5000);
}
