-- Sistema Web de Gestión de Eventos y Venta de Entradas
-- Modelo relacional / Base de datos lógica
-- Autor: Yhamil William Nina Calani

CREATE TABLE usuario (
  id_usuario VARCHAR(10) PRIMARY KEY,
  ci         VARCHAR(15) NOT NULL UNIQUE,
  nombre     VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL,
  telefono   VARCHAR(20)
);

CREATE TABLE organizador (
  id_organizador VARCHAR(10) PRIMARY KEY,
  id_usuario     VARCHAR(10) NOT NULL REFERENCES usuario(id_usuario),
  empresa        VARCHAR(100) NOT NULL
);

CREATE TABLE categoria_evento (
  id_categoria VARCHAR(10) PRIMARY KEY,
  nombre       VARCHAR(50) NOT NULL
);

CREATE TABLE ubicacion (
  id_ubicacion VARCHAR(10) PRIMARY KEY,
  lugar        VARCHAR(100) NOT NULL,
  direccion    VARCHAR(150),
  ciudad       VARCHAR(50),
  latitud      DECIMAL(9,6),
  longitud     DECIMAL(9,6)
);

CREATE TABLE evento (
  id_evento      VARCHAR(10) PRIMARY KEY,
  titulo         VARCHAR(120) NOT NULL,
  fecha          DATE NOT NULL,
  precio         DECIMAL(10,2) NOT NULL,
  cupo           INT NOT NULL,
  estado         VARCHAR(20) DEFAULT 'Publicado',
  id_organizador VARCHAR(10) NOT NULL REFERENCES organizador(id_organizador),
  id_categoria   VARCHAR(10) NOT NULL REFERENCES categoria_evento(id_categoria),
  id_ubicacion   VARCHAR(10) NOT NULL REFERENCES ubicacion(id_ubicacion)
);

CREATE TABLE compra (
  id_compra  VARCHAR(10) PRIMARY KEY,
  id_usuario VARCHAR(10) NOT NULL REFERENCES usuario(id_usuario),
  fecha      DATE NOT NULL,
  total      DECIMAL(10,2) NOT NULL
);

CREATE TABLE pago (
  id_pago   VARCHAR(10) PRIMARY KEY,
  id_compra VARCHAR(10) NOT NULL REFERENCES compra(id_compra),
  metodo    VARCHAR(30) NOT NULL,
  monto     DECIMAL(10,2) NOT NULL,
  estado    VARCHAR(20) NOT NULL
);

CREATE TABLE entrada (
  id_entrada VARCHAR(10) PRIMARY KEY,
  id_evento  VARCHAR(10) NOT NULL REFERENCES evento(id_evento),
  id_compra  VARCHAR(10) NOT NULL REFERENCES compra(id_compra),
  precio     DECIMAL(10,2) NOT NULL,
  codigo_qr  VARCHAR(20) NOT NULL UNIQUE,
  estado     VARCHAR(20) DEFAULT 'Válida'
);

CREATE TABLE asistente (
  id_asistente VARCHAR(10) PRIMARY KEY,
  id_entrada   VARCHAR(10) NOT NULL REFERENCES entrada(id_entrada),
  nombre       VARCHAR(100) NOT NULL,
  ci           VARCHAR(15) NOT NULL
);

CREATE TABLE acceso (
  id_acceso  VARCHAR(10) PRIMARY KEY,
  id_entrada VARCHAR(10) NOT NULL REFERENCES entrada(id_entrada),
  fecha_hora TIMESTAMP NOT NULL,
  puerta     VARCHAR(20),
  resultado  VARCHAR(20) NOT NULL
);

-- Datos de ejemplo
INSERT INTO usuario VALUES ('U-01','7019495','Juan Pérez','juan@mail.com','76268507');
INSERT INTO usuario VALUES ('U-02','9948144','Ana Gómez','ana@mail.com','71234667');
INSERT INTO organizador VALUES ('ORG-01','U-01','Eventos Andes');
INSERT INTO organizador VALUES ('ORG-02','U-02','Fiesta Show');
INSERT INTO categoria_evento VALUES ('CAT-01','Concierto');
INSERT INTO categoria_evento VALUES ('CAT-02','Conferencia');
INSERT INTO ubicacion VALUES ('UBI-01','Coliseo Cerrado','Av. Landaeta','La Paz',-16.500000,-68.130000);
INSERT INTO ubicacion VALUES ('UBI-02','Teatro Municipal','C. Genaro Sanjinés','La Paz',-16.496000,-68.137000);
INSERT INTO evento VALUES ('EV-01','Rock Fest','2026-12-20',50,200,'Publicado','ORG-01','CAT-01','UBI-01');
INSERT INTO evento VALUES ('EV-02','Tech Talk Bolivia','2026-12-22',50,120,'Publicado','ORG-02','CAT-02','UBI-02');
INSERT INTO compra VALUES ('COM-01','U-01','2026-12-10',100);
INSERT INTO compra VALUES ('COM-02','U-02','2026-12-11',50);
INSERT INTO pago VALUES ('PAG-01','COM-01','Tarjeta',100,'Aprobado');
INSERT INTO pago VALUES ('PAG-02','COM-02','QR Bancario',50,'Aprobado');
INSERT INTO entrada VALUES ('ENT-01','EV-01','COM-01',50,'QR-0001','Válida');
INSERT INTO entrada VALUES ('ENT-02','EV-01','COM-01',50,'QR-0002','Válida');
INSERT INTO entrada VALUES ('ENT-03','EV-02','COM-02',50,'QR-0003','Usada');
INSERT INTO asistente VALUES ('ASI-01','ENT-01','Juan Pérez','7019495');
INSERT INTO asistente VALUES ('ASI-02','ENT-02','Dina Mamani','7019496');
INSERT INTO asistente VALUES ('ASI-03','ENT-03','Ana Gómez','9948144');
INSERT INTO acceso VALUES ('ACC-01','ENT-03','2026-12-22 18:30:00','Puerta 1','Permitido');
