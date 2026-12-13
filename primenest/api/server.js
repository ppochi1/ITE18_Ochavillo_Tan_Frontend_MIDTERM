import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import jsonServer from 'json-server'

const server = jsonServer.create()
const router = jsonServer.router(resolve(dirname(fileURLToPath(import.meta.url)), '../db.json'))
const port = Number(process.env.PORT || 3001)

const withoutPasswords = (value) => {
  if (Array.isArray(value)) return value.map(withoutPasswords)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'password')
        .map(([key, nestedValue]) => [key, withoutPasswords(nestedValue)])
    )
  }
  return value
}

server.use(jsonServer.defaults({ cors: true }))
server.use(jsonServer.bodyParser)
server.get('/health', (_request, response) => response.json({ status: 'ok' }))
server.use((request, response, next) => {
  for (const method of ['json', 'jsonp']) {
    const sendJson = response[method].bind(response)
    response[method] = (body) => sendJson(withoutPasswords(body))
  }
  next()
})
server.post('/auth/login', (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  const user = router.db.get('users').value().find(candidate =>
    candidate.email?.toLowerCase() === email && candidate.password === password
  )

  if (!user) return response.json(null)

  const { password: _password, ...safeUser } = user
  return response.json(safeUser)
})
server.use(router)
server.listen(port, '0.0.0.0', () => {
  console.log(`PrimaNest demo API listening on port ${port}`)
})
