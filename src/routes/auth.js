import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../database/db.js'
import { JWT_SECRET } from '../middleware/auth.js'

const router = express.Router()

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    console.log('Login attempt:', { email, password })

    const [usuarios] = await db.execute(
      'SELECT u.*, r.nombre as rol_nombre FROM usuarios u LEFT JOIN roles r ON u.rol_id = r.id WHERE u.email = ?',
      [email]
    )

    console.log('Users found:', usuarios.length)
    
    if (usuarios.length === 0) {
      console.log('No user found for email:', email)
      return res.status(401).json({ error: 'Credenciales incorrectas' })
    }

    const usuario = usuarios[0]
    console.log('User data:', { id: usuario.id, email: usuario.email, password: usuario.password })

    // En producción usar bcrypt.compare(password, usuario.password)
    // Por ahora comparamos directamente para compatibilidad con el SQL dump
    if (password !== usuario.password) {
      console.log('Password mismatch. Received:', password, 'Expected:', usuario.password)
      return res.status(401).json({ error: 'Credenciales incorrectas' })
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol_id: usuario.rol_id,
        rol: usuario.rol_nombre
      }
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

export default router
