-- Tabla de usuarios (pasajeros)
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Tabla de conductores
CREATE TABLE conductores (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  placa VARCHAR(20) NOT NULL,
  disponible BOOLEAN DEFAULT false,
  latitud DECIMAL(9,6),
  longitud DECIMAL(9,6),
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Tabla de viajes
CREATE TABLE viajes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id),
  conductor_id INTEGER REFERENCES conductores(id),
  origen VARCHAR(255) NOT NULL,
  destino VARCHAR(255) NOT NULL,
  lat_origen DECIMAL(9,6),
  lng_origen DECIMAL(9,6),
  lat_destino DECIMAL(9,6),
  lng_destino DECIMAL(9,6),
  estado VARCHAR(20) DEFAULT 'pendiente',
  tarifa DECIMAL(10,2),
  creado_en TIMESTAMP DEFAULT NOW()
);