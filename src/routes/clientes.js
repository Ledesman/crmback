import express from 'express'
import db from '../database/db.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all clientes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [clientes] = await db.execute(`
      SELECT c.*, u.nombre as vendedor_nombre
      FROM clientes c
      LEFT JOIN usuarios u ON c.vendedor_id = u.id
      ORDER BY c.ultima_interaccion DESC
    `)
    res.json(clientes)
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Get cliente by id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [clientes] = await db.execute(
      'SELECT * FROM clientes WHERE id = ?',
      [req.params.id]
    )

    if (clientes.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' })
    }

    res.json(clientes[0])
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Create cliente
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { nombre, email, celular, dni, direccion, estado, vendedor_id } = req.body

    const [result] = await db.execute(
      'INSERT INTO clientes (nombre, email, celular, dni, direccion, estado, vendedor_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nombre, email, celular, dni, direccion, estado || 'Nuevo', vendedor_id || req.user.id]
    )

    const [cliente] = await db.execute('SELECT * FROM clientes WHERE id = ?', [result.insertId])
    res.status(201).json(cliente[0])
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Update cliente
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { nombre, email, celular, dni, direccion, estado, vendedor_id } = req.body

    await db.execute(
      'UPDATE clientes SET nombre = ?, email = ?, celular = ?, dni = ?, direccion = ?, estado = ?, vendedor_id = ? WHERE id = ?',
      [nombre, email, celular, dni, direccion, estado, vendedor_id, req.params.id]
    )

    const [cliente] = await db.execute('SELECT * FROM clientes WHERE id = ?', [req.params.id])
    res.json(cliente[0])
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Delete cliente
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await db.execute('DELETE FROM clientes WHERE id = ?', [req.params.id])
    res.json({ message: 'Cliente eliminado' })
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

export default router
