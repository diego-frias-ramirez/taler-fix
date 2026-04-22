CREATE DATABASE IF NOT EXISTS taller_autofix;
USE taller_autofix;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'mecanico') DEFAULT 'mecanico',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    direccion VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    anio INT,
    placa VARCHAR(20) NOT NULL UNIQUE,
    color VARCHAR(30),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

CREATE TABLE ordenes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehiculo_id INT NOT NULL,
    descripcion TEXT NOT NULL,
    estado ENUM('pendiente','en_proceso','terminado') DEFAULT 'pendiente',
    costo DECIMAL(10,2) DEFAULT 0.00,
    fecha_entrada DATE NOT NULL,
    fecha_salida DATE,
    FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id) ON DELETE CASCADE
);

-- Datos de prueba
INSERT INTO clientes (nombre, telefono, email, direccion) VALUES
('Carlos Mendoza','618-111-2222','carlos@mail.com','Calle Juárez 12, Durango'),
('María López','618-333-4444','maria@mail.com','Av. 20 de Noviembre 45, Durango');

INSERT INTO vehiculos (cliente_id, marca, modelo, anio, placa, color) VALUES
(1,'Nissan','Sentra',2019,'DGO-123-A','Blanco'),
(2,'Chevrolet','Spark',2021,'DGO-456-B','Rojo');

INSERT INTO ordenes (vehiculo_id, descripcion, estado, costo, fecha_entrada) VALUES
(1,'Cambio de aceite y filtros','terminado',450.00,'2025-04-01'),
(2,'Revisión de frenos delanteros','en_proceso',800.00,'2025-04-05');