import db from '../../../db.json'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''
  const user = db.users.find(candidate =>
    candidate.email?.toLowerCase() === email && candidate.password === password
  )

  if (!user) return null

  const { password: _password, ...safeUser } = user
  return safeUser
})
