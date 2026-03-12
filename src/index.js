import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import clientesRoutes from './routes/clientes.js'
import notasRoutes from './routes/notas.js'
import usuariosRoutes from './routes/usuarios.js'

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Rutas
app.use('/api/auth', authRoutes)
app.use('/api/clientes', clientesRoutes)
app.use('/api/notas', notasRoutes)
app.use('/api/usuarios', usuariosRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`)
})
