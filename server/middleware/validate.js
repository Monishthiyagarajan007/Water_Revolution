const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check the submitted details', details: parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })) })
  req.validatedBody = parsed.data
  return next()
}

module.exports = { validate }
