import { once } from 'node:events'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { connectDatabase } from './config/database.js'
import { loadConfig } from './config/env.js'
import { User } from './models/user.js'

try {
  const config = loadConfig()
  await connectDatabase(config.MONGODB_URI)
  await User.init()

  const server = createApp(config).listen(config.PORT, '127.0.0.1')
  await once(server, 'listening')

  console.log(`API disponible en http://127.0.0.1:${config.PORT}/api`)
} catch (error) {
  console.error(`No se pudo iniciar la API. ${error.message}`)
  await mongoose.disconnect()
  process.exitCode = 1
}
