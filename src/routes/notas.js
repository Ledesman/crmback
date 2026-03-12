import express from 'express'
import db from '../database/db.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get notas by cliente
router.get('/cliente/:clienteId', authenticateToken, async (req, res) => {
  try {
    const [notas] = await db.execute(`
      SELECT n.*, u.nombre as usuario_nombre
      FROM notas_historial n
      LEFT JOIN usuarios u ON n.usuario_id = u.id
      WHERE n.cliente_id = ?
      ORDER BY n.fecha DESC
    `, [req.params.clienteId])
    res.json(notas)
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Create nota
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { cliente_id, comentario, estado_anterior, estado_nuevo } = req.body

    const [result] = await db.execute(
      'INSERT INTO notas_historial (cliente_id, usuario_id, comentario, estado_anterior, estado_nuevo) VALUES (?, ?, ?, ?, ?)',
      [cliente_id, req.user.id, comentario, estado_anterior, estado_nuevo]
    )

    // Si cambió el estado, actualizar el cliente
    if (estado_nuevo && estado_anterior !== estado_nuevo) {
      await db.execute(
        'UPDATE clientes SET estado = ?, ultima_interaccion = NOW() WHERE id = ?',
        [estado_nuevo, cliente_id]
      )
    }

    const [nota] = await db.execute('SELECT * FROM notas_historial WHERE id = ?', [result.insertId])
    res.status(201).json(nota[0])
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

export default router
