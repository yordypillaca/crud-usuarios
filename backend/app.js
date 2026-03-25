const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

dotenv.config();

function dbDebugFields(error) {
  if (process.env.NODE_ENV === 'production' || !error?.message) return {};
  return {
    detail: error.message,
    ...(error.code ? { code: error.code } : {})
  };
}

function telefonoSoloDigitos(val) {
  return String(val ?? '').replace(/\D/g, '');
}

const app = express();
app.use(express.json());
app.use(cors());

app.get('/favicon.ico', (req, res) => res.status(204).end());

app.get('/', (req, res) => {
  res.json({ message: 'CRUD Usuarios API en funcionamiento' });
});

app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Health check DB error', error);
    res.status(503).json({
      ok: false,
      database: 'error',
      hint: 'Revisa DATABASE_URL, SSL y que la tabla usuarios exista (ver schema.sql)',
      ...dbDebugFields(error)
    });
  }
});

app.post('/usuarios', async (req, res) => {
  const { nombre, apellido, email, telefono, edad } = req.body;

  if (!nombre?.trim() || !apellido?.trim() || !email?.trim()) {
    return res.status(400).json({
      error: 'nombre, apellido, email y teléfono son obligatorios'
    });
  }

  const tel = telefonoSoloDigitos(telefono);
  if (tel.length !== 9) {
    return res.status(400).json({
      error: 'El teléfono debe tener exactamente 9 dígitos'
    });
  }

  try {
    const result = await db.query(
      'INSERT INTO usuarios(nombre, apellido, email, telefono, edad) VALUES($1, $2, $3, $4, $5) RETURNING *',
      [nombre.trim(), apellido.trim(), email.trim(), tel, edad ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error en POST /usuarios', error);
    res.status(500).json({
      error: 'Error al crear usuario',
      ...dbDebugFields(error)
    });
  }
});

app.get('/usuarios', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM usuarios ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error en GET /usuarios', error);
    res.status(500).json({
      error: 'Error al leer usuarios',
      ...dbDebugFields(error)
    });
  }
});

app.get('/usuarios/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('SELECT * FROM usuarios WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en GET /usuarios/:id', error);
    res.status(500).json({
      error: 'Error al leer usuario',
      ...dbDebugFields(error)
    });
  }
});

app.put('/usuarios/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email, telefono, edad } = req.body;

  let telParam = null;
  if (telefono !== undefined) {
    const tel = telefonoSoloDigitos(telefono);
    if (tel.length !== 9) {
      return res.status(400).json({
        error: 'El teléfono debe tener exactamente 9 dígitos'
      });
    }
    telParam = tel;
  }

  try {
    const exists = await db.query('SELECT id FROM usuarios WHERE id = $1', [id]);
    if (exists.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const result = await db.query(
      `UPDATE usuarios SET
        nombre = COALESCE($1, nombre),
        apellido = COALESCE($2, apellido),
        email = COALESCE($3, email),
        telefono = COALESCE($4, telefono),
        edad = COALESCE($5, edad)
      WHERE id = $6 RETURNING *`,
      [nombre, apellido, email, telParam, edad, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en PUT /usuarios/:id', error);
    res.status(500).json({
      error: 'Error al actualizar usuario',
      ...dbDebugFields(error)
    });
  }
});

app.delete('/usuarios/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM usuarios WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ message: 'Usuario eliminado', usuario: result.rows[0] });
  } catch (error) {
    console.error('Error en DELETE /usuarios/:id', error);
    res.status(500).json({
      error: 'Error al eliminar usuario',
      ...dbDebugFields(error)
    });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
