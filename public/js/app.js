// app.js - Funcionalidades del frontend para Taller AutoFix

const API_BASE = 'http://localhost:3000'; // Ajusta si es necesario

// Funciones de utilidad
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => section.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
    if (sectionId === 'clientes-section') loadClientes();
    if (sectionId === 'vehiculos-section') loadVehiculos();
    if (sectionId === 'ordenes-section') loadOrdenes();
}

// Funciones de Modal
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function checkAuth() {
    fetch(`${API_BASE}/perfil`, { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
            if (data.id) {
                document.getElementById('login-btn').style.display = 'none';
                document.getElementById('logout-btn').style.display = 'inline-block';
            }
        })
        .catch(() => {
            document.getElementById('login-btn').style.display = 'inline-block';
            document.getElementById('logout-btn').style.display = 'none';
        });
}

// Autenticación
document.getElementById('login-btn').addEventListener('click', () => showSection('auth-section'));
document.getElementById('logout-btn').addEventListener('click', () => {
    fetch(`${API_BASE}/logout`, { credentials: 'include' })
        .then(() => {
            checkAuth();
            document.querySelectorAll('.section').forEach(section => section.style.display = 'none');
        });
});

document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        nombre: document.getElementById('reg-nombre').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        rol: document.getElementById('reg-rol').value
    };
    try {
        const res = await fetch(`${API_BASE}/usuarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) document.getElementById('register-form').reset();
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
    };
    try {
        const res = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (res.ok) {
            alert('Login exitoso');
            checkAuth();
            document.getElementById('login-form').reset();
            document.getElementById('auth-section').style.display = 'none';
        } else {
            alert(result);
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Clientes
async function loadClientes() {
    try {
        const res = await fetch(`${API_BASE}/clientes`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            showSection('auth-section');
            return;
        }
        const clientes = await res.json();
        const list = document.getElementById('clientes-list');
        list.innerHTML = '';
        clientes.forEach(cliente => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>${cliente.nombre}</strong><br>
                    Tel: ${cliente.telefono || 'N/A'}<br>
                    Email: ${cliente.email || 'N/A'}<br>
                    Dir: ${cliente.direccion || 'N/A'}
                </div>
                <div>
                    <button class="edit" onclick="editCliente(${cliente.id})">Editar</button>
                    <button class="delete" onclick="deleteCliente(${cliente.id})">Eliminar</button>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (err) {
        alert('Error cargando clientes: ' + err.message);
    }
}

document.getElementById('cliente-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        nombre: document.getElementById('cliente-nombre').value,
        telefono: document.getElementById('cliente-telefono').value,
        email: document.getElementById('cliente-email').value,
        direccion: document.getElementById('cliente-direccion').value
    };
    try {
        const res = await fetch(`${API_BASE}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            document.getElementById('cliente-form').reset();
            loadClientes();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Handler para edición de cliente
document.getElementById('edit-cliente-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const clienteId = document.getElementById('edit-cliente-id').value;
    const data = {
        nombre: document.getElementById('edit-cliente-nombre').value,
        telefono: document.getElementById('edit-cliente-telefono').value,
        email: document.getElementById('edit-cliente-email').value,
        direccion: document.getElementById('edit-cliente-direccion').value
    };
    try {
        const res = await fetch(`${API_BASE}/clientes/${clienteId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            closeModal('edit-cliente-modal');
            loadClientes();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

async function deleteCliente(id) {
    if (confirm('¿Eliminar cliente?')) {
        try {
            const res = await fetch(`${API_BASE}/clientes/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            alert(await res.text());
            loadClientes();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }
}

async function editCliente(id) {
    try {
        const res = await fetch(`${API_BASE}/clientes/${id}`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            return;
        }
        const cliente = await res.json();
        
        // Llenar el formulario con los datos
        document.getElementById('edit-cliente-id').value = cliente.id;
        document.getElementById('edit-cliente-nombre').value = cliente.nombre || '';
        document.getElementById('edit-cliente-telefono').value = cliente.telefono || '';
        document.getElementById('edit-cliente-email').value = cliente.email || '';
        document.getElementById('edit-cliente-direccion').value = cliente.direccion || '';
        
        openModal('edit-cliente-modal');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// Vehículos
async function loadVehiculos() {
    try {
        const res = await fetch(`${API_BASE}/vehiculos`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            showSection('auth-section');
            return;
        }
        const vehiculos = await res.json();
        const list = document.getElementById('vehiculos-list');
        list.innerHTML = '';
        vehiculos.forEach(vehiculo => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>${vehiculo.marca} ${vehiculo.modelo}</strong><br>
                    Placa: ${vehiculo.placa}<br>
                    Año: ${vehiculo.anio || 'N/A'}<br>
                    Cliente: ${vehiculo.cliente_nombre}
                </div>
                <div>
                    <button class="edit" onclick="editVehiculo(${vehiculo.id})">Editar</button>
                    <button class="delete" onclick="deleteVehiculo(${vehiculo.id})">Eliminar</button>
                </div>
            `;
            list.appendChild(li);
        });
        // Cargar clientes para el select
        loadClientesForSelect();
    } catch (err) {
        alert('Error cargando vehículos: ' + err.message);
    }
}

async function loadClientesForSelect() {
    try {
        const res = await fetch(`${API_BASE}/clientes`, { credentials: 'include' });
        const clientes = await res.json();
        const select = document.getElementById('vehiculo-cliente');
        select.innerHTML = '<option value="">Seleccionar Cliente</option>';
        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nombre;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Error cargando clientes para select:', err);
    }
}

async function loadClientesForEditSelect() {
    try {
        const res = await fetch(`${API_BASE}/clientes`, { credentials: 'include' });
        const clientes = await res.json();
        const select = document.getElementById('edit-vehiculo-cliente');
        select.innerHTML = '<option value="">Seleccionar Cliente</option>';
        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nombre;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Error cargando clientes para select:', err);
    }
}

document.getElementById('vehiculo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        cliente_id: document.getElementById('vehiculo-cliente').value,
        marca: document.getElementById('vehiculo-marca').value,
        modelo: document.getElementById('vehiculo-modelo').value,
        anio: document.getElementById('vehiculo-anio').value,
        placa: document.getElementById('vehiculo-placa').value,
        color: document.getElementById('vehiculo-color').value
    };
    try {
        const res = await fetch(`${API_BASE}/vehiculos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            document.getElementById('vehiculo-form').reset();
            loadVehiculos();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Handler para edición de vehículo
document.getElementById('edit-vehiculo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const vehiculoId = document.getElementById('edit-vehiculo-id').value;
    const data = {
        cliente_id: document.getElementById('edit-vehiculo-cliente').value,
        marca: document.getElementById('edit-vehiculo-marca').value,
        modelo: document.getElementById('edit-vehiculo-modelo').value,
        anio: document.getElementById('edit-vehiculo-anio').value,
        placa: document.getElementById('edit-vehiculo-placa').value,
        color: document.getElementById('edit-vehiculo-color').value
    };
    try {
        const res = await fetch(`${API_BASE}/vehiculos/${vehiculoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            closeModal('edit-vehiculo-modal');
            loadVehiculos();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

async function deleteVehiculo(id) {
    if (confirm('¿Eliminar vehículo?')) {
        try {
            const res = await fetch(`${API_BASE}/vehiculos/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            alert(await res.text());
            loadVehiculos();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }
}

async function editVehiculo(id) {
    try {
        const res = await fetch(`${API_BASE}/vehiculos/${id}`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            return;
        }
        const vehiculo = await res.json();
        
        // Llenar el formulario con los datos
        document.getElementById('edit-vehiculo-id').value = vehiculo.id;
        document.getElementById('edit-vehiculo-cliente').value = vehiculo.cliente_id || '';
        document.getElementById('edit-vehiculo-marca').value = vehiculo.marca || '';
        document.getElementById('edit-vehiculo-modelo').value = vehiculo.modelo || '';
        document.getElementById('edit-vehiculo-anio').value = vehiculo.anio || '';
        document.getElementById('edit-vehiculo-placa').value = vehiculo.placa || '';
        document.getElementById('edit-vehiculo-color').value = vehiculo.color || '';
        
        // Cargar clientes en el select
        await loadClientesForEditSelect();
        
        openModal('edit-vehiculo-modal');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// Órdenes
async function loadOrdenes() {
    try {
        const res = await fetch(`${API_BASE}/ordenes`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            showSection('auth-section');
            return;
        }
        const ordenes = await res.json();
        const list = document.getElementById('ordenes-list');
        list.innerHTML = '';
        ordenes.forEach(orden => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>Orden #${orden.id}</strong><br>
                    Vehículo: ${orden.marca} ${orden.modelo} (${orden.placa})<br>
                    Cliente: ${orden.cliente}<br>
                    Descripción: ${orden.descripcion}<br>
                    Estado: ${orden.estado || 'Pendiente'}<br>
                    Costo: $${orden.costo || 0}
                </div>
                <div>
                    <button class="edit" onclick="editOrden(${orden.id})">Editar</button>
                    <button class="delete" onclick="deleteOrden(${orden.id})">Eliminar</button>
                </div>
            `;
            list.appendChild(li);
        });
        // Cargar vehículos para el select
        loadVehiculosForSelect();
    } catch (err) {
        alert('Error cargando órdenes: ' + err.message);
    }
}

async function loadVehiculosForSelect() {
    try {
        const res = await fetch(`${API_BASE}/vehiculos`, { credentials: 'include' });
        const vehiculos = await res.json();
        const select = document.getElementById('orden-vehiculo');
        select.innerHTML = '<option value="">Seleccionar Vehículo</option>';
        vehiculos.forEach(vehiculo => {
            const option = document.createElement('option');
            option.value = vehiculo.id;
            option.textContent = `${vehiculo.marca} ${vehiculo.modelo} - ${vehiculo.placa}`;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Error cargando vehículos para select:', err);
    }
}

async function loadVehiculosForEditSelect() {
    try {
        const res = await fetch(`${API_BASE}/vehiculos`, { credentials: 'include' });
        const vehiculos = await res.json();
        const select = document.getElementById('edit-orden-vehiculo');
        select.innerHTML = '<option value="">Seleccionar Vehículo</option>';
        vehiculos.forEach(vehiculo => {
            const option = document.createElement('option');
            option.value = vehiculo.id;
            option.textContent = `${vehiculo.marca} ${vehiculo.modelo} - ${vehiculo.placa}`;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Error cargando vehículos para select:', err);
    }
}

document.getElementById('orden-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        vehiculo_id: document.getElementById('orden-vehiculo').value,
        descripcion: document.getElementById('orden-descripcion').value,
        costo: document.getElementById('orden-costo').value,
        fecha_entrada: document.getElementById('orden-fecha').value
    };
    try {
        const res = await fetch(`${API_BASE}/ordenes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            document.getElementById('orden-form').reset();
            loadOrdenes();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Handler para edición de orden
document.getElementById('edit-orden-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ordenId = document.getElementById('edit-orden-id').value;
    const data = {
        vehiculo_id: document.getElementById('edit-orden-vehiculo').value,
        descripcion: document.getElementById('edit-orden-descripcion').value,
        costo: document.getElementById('edit-orden-costo').value,
        fecha_entrada: document.getElementById('edit-orden-fecha').value,
        estado: document.getElementById('edit-orden-estado').value
    };
    try {
        const res = await fetch(`${API_BASE}/ordenes/${ordenId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
        });
        alert(await res.text());
        if (res.ok) {
            closeModal('edit-orden-modal');
            loadOrdenes();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

async function deleteOrden(id) {
    if (confirm('¿Eliminar orden?')) {
        try {
            const res = await fetch(`${API_BASE}/ordenes/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            alert(await res.text());
            loadOrdenes();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }
}

async function editOrden(id) {
    try {
        const res = await fetch(`${API_BASE}/ordenes/${id}`, { credentials: 'include' });
        if (res.status === 401) {
            alert('Debes iniciar sesión');
            return;
        }
        const orden = await res.json();
        
        // Llenar el formulario con los datos
        document.getElementById('edit-orden-id').value = orden.id;
        document.getElementById('edit-orden-vehiculo').value = orden.vehiculo_id || '';
        document.getElementById('edit-orden-descripcion').value = orden.descripcion || '';
        document.getElementById('edit-orden-costo').value = orden.costo || '';
        document.getElementById('edit-orden-fecha').value = orden.fecha_entrada || '';
        document.getElementById('edit-orden-estado').value = orden.estado || 'Pendiente';
        
        // Cargar vehículos en el select
        await loadVehiculosForEditSelect();
        
        openModal('edit-orden-modal');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', checkAuth);