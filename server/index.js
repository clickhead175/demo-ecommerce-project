const app = require('./app')

const PORT = process.env.PORT || 5000

const server = app.listen(PORT, () => {
  console.log(`Fake store API listening on port ${PORT}`)
})

function shutdown(reason) {
  console.log('Shutting down server — reason:', reason)
  try {
    server.close(() => {
      console.log('Server closed')
      // don't force exit here; allow the runtime to unwind
    })
  } catch (e) {
    console.error('Error while shutting down server:', e && e.message)
  }
}

// handle common shutdown signals and unexpected errors
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('uncaughtException', err => {
  console.error('Uncaught exception:', err && err.stack ? err.stack : err)
  shutdown('uncaughtException')
})
process.on('unhandledRejection', (reason, p) => {
  console.error('Unhandled rejection at:', p, 'reason:', reason)
  shutdown('unhandledRejection')
})
