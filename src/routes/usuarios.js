import express from 'express'
import db from '../database/db.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all usuarios
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [usuarios] = await db.execute(`
      SELECT u.id, u.nombre, u.email, u.rol_id, r.nombre as rol_nombre
      FROM usuarios u
      LEFT JOIN roles r ON u.rol_id = r.id
    `)
    res.json(usuarios)
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

export default router
