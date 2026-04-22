# Taller AutoFix - Sistema de Gestión para Taller Mecánico

## Descripción del Proyecto

### Nombre del Sistema
Taller AutoFix

### Objetivo del Sistema
Desarrollar una aplicación web funcional para la gestión de un taller mecánico, que permita administrar clientes, vehículos y órdenes de servicio. El sistema integra autenticación de usuarios, manejo de sesiones, conexión a base de datos MySQL y operaciones CRUD mediante peticiones web, cumpliendo con los requisitos del proyecto final de Aplicaciones Web.

## Estructura del Sistema

### Organización de Carpetas
```
taller-autofix/
├── config/
│   └── db.js                 # Configuración de conexión a MySQL
├── database/
│   └── taller.sql            # Esquema y datos iniciales de la base de datos
├── public/
│   ├── index.html            # Página principal del frontend
│   ├── css/
│   │   └── styles.css        # Estilos CSS responsivos
│   └── js/
│       └── app.js            # Lógica JavaScript del frontend
├── routes/
│   ├── auth.js               # Rutas de autenticación (login, registro, logout)
│   ├── clientes.js           # Rutas CRUD para clientes
│   ├── vehiculos.js          # Rutas CRUD para vehículos
│   └── ordenes.js            # Rutas CRUD para órdenes de servicio
├── package.json              # Dependencias y scripts del proyecto
└── server.js                 # Servidor principal con Express.js
```

### Descripción General del Flujo de la Aplicación
1. **Inicio**: El usuario accede a la página principal (`index.html`) que muestra un dashboard con tarjetas para las diferentes secciones.
2. **Autenticación**: Los usuarios deben registrarse e iniciar sesión para acceder a las funcionalidades protegidas. Se utiliza bcrypt para el hash de contraseñas y express-session para mantener sesiones.
3. **Navegación**: Una vez autenticado, el usuario puede gestionar clientes, vehículos y órdenes de servicio a través de formularios y listas dinámicas.
4. **Operaciones CRUD**: Todas las operaciones se realizan mediante peticiones AJAX (fetch API) al servidor backend, que interactúa con la base de datos MySQL.
5. **Protección**: Las rutas del backend requieren autenticación mediante middleware que verifica la sesión activa.

## Base de Datos

### Descripción de Tablas

#### Tabla `usuarios`
- **Campos principales**:
  - `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
  - `nombre` (VARCHAR(100), NOT NULL)
  - `email` (VARCHAR(100), NOT NULL, UNIQUE)
  - `password` (VARCHAR(255), NOT NULL) - Hash con bcrypt
  - `rol` (ENUM: 'admin', 'mecanico', DEFAULT 'mecanico')
  - `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Propósito**: Almacena información de usuarios para autenticación.

#### Tabla `clientes`
- **Campos principales**:
  - `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
  - `nombre` (VARCHAR(100), NOT NULL)
  - `telefono` (VARCHAR(20))
  - `email` (VARCHAR(100))
  - `direccion` (VARCHAR(200))
  - `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Propósito**: Registra información de los clientes del taller.

#### Tabla `vehiculos`
- **Campos principales**:
  - `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
  - `cliente_id` (INT, NOT NULL, FOREIGN KEY → clientes.id)
  - `marca` (VARCHAR(50), NOT NULL)
  - `modelo` (VARCHAR(50), NOT NULL)
  - `anio` (INT)
  - `placa` (VARCHAR(20), NOT NULL, UNIQUE)
  - `color` (VARCHAR(30))
- **Propósito**: Almacena datos de los vehículos asociados a clientes.

#### Tabla `ordenes`
- **Campos principales**:
  - `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
  - `vehiculo_id` (INT, NOT NULL, FOREIGN KEY → vehiculos.id)
  - `descripcion` (TEXT, NOT NULL)
  - `estado` (ENUM: 'pendiente', 'en_proceso', 'terminado', DEFAULT 'pendiente')
  - `costo` (DECIMAL(10,2), DEFAULT 0.00)
  - `fecha_entrada` (DATE, NOT NULL)
  - `fecha_salida` (DATE)
- **Propósito**: Gestiona las órdenes de servicio para reparaciones y mantenimientos.

### Relación entre Tablas
- **usuarios**: Tabla independiente para autenticación.
- **clientes**: Tabla principal sin dependencias directas.
- **vehiculos**: Depende de `clientes` (un cliente puede tener múltiples vehículos).
- **ordenes**: Depende de `vehiculos` (un vehículo puede tener múltiples órdenes).
- **Relaciones**: Todas las relaciones son de uno a muchos, con eliminación en cascada (ON DELETE CASCADE) para mantener integridad referencial.

### Diagrama Simple
```
usuarios (id, nombre, email, password, rol)
    └── (independiente)

clientes (id, nombre, telefono, email, direccion)
    └── vehiculos (cliente_id → clientes.id, marca, modelo, placa, ...)
        └── ordenes (vehiculo_id → vehiculos.id, descripcion, estado, costo, ...)
```

## Funciones Principales

### Explicación de las Funciones Más Importantes
- **Autenticación**: Registro de usuarios con hash de contraseñas, login con validación, y logout con destrucción de sesión.
- **Gestión de Clientes**: Crear, leer, actualizar y eliminar registros de clientes.
- **Gestión de Vehículos**: CRUD completo para vehículos, asociados a clientes existentes.
- **Gestión de Órdenes**: CRUD para órdenes de servicio, vinculadas a vehículos.
- **Middleware de Autenticación**: Función `requireAuth` que protege rutas verificando la existencia de `req.session.usuario`.

### Cómo se Implementa el CRUD
Cada entidad (clientes, vehiculos, ordenes) tiene rutas dedicadas en Express.js:
- **Create**: `POST /entidad` - Inserta nuevos registros en la base de datos.
- **Read**: `GET /entidad` - Consulta y devuelve listas o registros individuales con JOINs para datos relacionados.
- **Update**: `PUT /entidad/:id` - Actualiza registros existentes por ID.
- **Delete**: `DELETE /entidad/:id` - Elimina registros por ID.
Todas las operaciones incluyen validación de datos, manejo de errores y requieren autenticación.

### Cómo se Manejan las Sesiones
- **Configuración**: Se utiliza `express-session` con un secreto definido, cookies con expiración de 2 horas.
- **Inicio de Sesión**: Al login exitoso, se almacena el objeto usuario en `req.session.usuario`.
- **Verificación**: Middleware `requireAuth` comprueba si existe la sesión antes de permitir acceso a rutas protegidas.
- **Cierre**: `GET /logout` destruye la sesión y redirige al usuario.

## Estilos y Diseño

### Decisiones de Diseño Relevantes
- **Tema Oscuro**: Utiliza colores oscuros (#0f1117, #1a1d27) para reducir fatiga visual y crear un aspecto moderno y profesional.
- **Responsivo**: Diseño adaptable con CSS Grid y Flexbox, compatible con dispositivos móviles y de escritorio.
- **Paleta de Colores**: Rojo (#e63946) para acentos y botones, gris claro para texto, negro para fondos.
- **Tipografía**: Fuente 'Segoe UI' para legibilidad, con jerarquía clara en títulos y párrafos.

### Explicación de la Relación entre el Estilo y el Componente
- **Navbar**: Fija en la parte superior con fondo oscuro y borde rojo, proporciona navegación intuitiva.
- **Cards Grid**: Tarjetas con hover effects (elevación y cambio de borde) para interactividad, cada una representa una sección funcional.
- **Formularios**: Contenedores con padding y bordes sutiles, inputs con estilos consistentes para una experiencia de usuario fluida.
- **Botones**: Estilo uniforme con colores de acento para acciones primarias, transiciones suaves para feedback visual.
- **Secciones**: Ocultas por defecto y mostradas dinámicamente con JavaScript, manteniendo la interfaz limpia y enfocada.

## Peticiones Web

### Explicación de Cómo se Realizan las Peticiones
Las peticiones se implementan utilizando la Fetch API de JavaScript en el frontend (`app.js`). Todas las operaciones CRUD y de autenticación se realizan de forma asíncrona mediante AJAX, evitando recargas de página. Se incluyen credenciales (`credentials: 'include'`) para mantener sesiones en las peticiones.

### Ejemplo de Peticiones Importantes
- **Login**:
  ```javascript
  fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password })
  });
  ```
- **Crear Vehículo**:
  ```javascript
  fetch(`${API_BASE}/vehiculos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ cliente_id, marca, modelo, placa, ... })
  });
  ```
- **Obtener Lista de Clientes**:
  ```javascript
  fetch(`${API_BASE}/clientes`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => renderClientes(data));
  ```
- **Actualizar Orden**:
  ```javascript
  fetch(`${API_BASE}/ordenes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ descripcion, estado, costo, ... })
  });
  ```

## Repositorio

El código fuente de la aplicación web y del servidor se encuentra en este repositorio. Incluye todos los archivos necesarios para la instalación y ejecución del proyecto.

### Instalación y Ejecución
1. **Requisitos Previos**:
   - Node.js instalado
   - MySQL Server ejecutándose
   - Base de datos creada con el script `database/taller.sql`

2. **Instalación**:
   ```bash
   npm install
   ```

3. **Configuración**:
   - Editar `config/db.js` con las credenciales de MySQL
   - Ejecutar el script SQL en MySQL para crear la base de datos

4. **Ejecución**:
   ```bash
   npm start
   ```
   O para desarrollo:
   ```bash
   npm run dev
   ```

5. **Acceso**:
   - Abrir `http://localhost:3000` en el navegador

### Tecnologías Utilizadas
- **Backend**: Node.js, Express.js, express-session, bcrypt, mysql2
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Base de Datos**: MySQL
- **Herramientas**: Nodemon para desarrollo

Este proyecto cumple con todos los requisitos del curso, incluyendo autenticación, sesiones, base de datos relacional, operaciones CRUD y diseño responsivo.</content>
<parameter name="filePath">c:\Users\tavit\Documents\taller-autofix\README.md