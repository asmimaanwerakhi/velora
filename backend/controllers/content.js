import slugify from 'slugify'
import Product from '../models/Product.js'
import { productInput } from '../utils/validation.js'
import { uploadBuffer, deleteImage } from '../utils/cloudinary.js'

function parse(body) {
  const normalized = { ...body }
  if (typeof normalized.contact === 'string') {
    try {
      normalized.contact = JSON.parse(normalized.contact)
    } catch {
      normalized.contact = {}
    }
  }
  const result = productInput.safeParse(normalized)
  if (!result.success) {
    const error = new Error(result.error.issues.map(issue => issue.message).join(', '))
    error.status = 400
    throw error
  }
  return result.data
}

function uniqueSlug(text) {
  return slugify(text, { lower: true, strict: true })
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function list(req, res) {
  const query = req.query.includeUnpublished === 'true'
    ? (req.admin.role === 'admin' ? {} : { createdBy: req.admin.id })
    : { isPublished: true }
  if (req.query.category) query.category = req.query.category

  const search = String(req.query.search || '').trim().slice(0, 100)
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i')
    query.$or = [{ name: pattern }, { category: pattern }, { description: pattern }]
  }

  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12))
  const [data, total] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(query),
  ])
  res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
}

export async function detail(req, res) {
  const query = req.params.id
    ? { _id: req.params.id }
    : { slug: req.params.slug, isPublished: true }
  const data = await Product.findOne(query)
  if (!data) return res.status(404).json({ message: 'Item not found' })
  res.json({ data })
}

export async function create(req, res) {
  if (req.admin.role === 'employee' && !req.admin.permissions?.createPosts) {
    return res.status(403).json({ message: 'You are not allowed to create posts' })
  }
  const input = parse(req.body)
  const data = {
    ...input,
    slug: uniqueSlug(input.name),
    images: [],
    createdBy: req.admin.role === 'employee' ? req.admin.id : null,
    createdByType: req.admin.role,
  }
  if (req.admin.role === 'employee') {
    const Employee = (await import('../models/Employee.js')).default
    const employee = await Employee.findById(req.admin.id)
    const saved = employee?.contacts || {}
    const selected = input.contact || {}
    data.contact = {
      whatsapp: selected.whatsapp || saved.whatsapp || '',
      paymentMethods: selected.paymentMethods || [],
      paymentAccounts: {
        bKash: selected.paymentAccounts?.bKash || saved.bKash || '',
        nagad: selected.paymentAccounts?.nagad || saved.nagad || '',
        rocket: selected.paymentAccounts?.rocket || saved.rocket || '',
      },
    }
  }
  if (req.files?.length) {
    data.images = await Promise.all(req.files.map(file => uploadBuffer(file, 'velora/products')))
  }
  const created = await Product.create(data)
  res.status(201).json({ data: created })
}

export async function update(req, res) {
  const current = await Product.findById(req.params.id)
  if (!current) return res.status(404).json({ message: 'Item not found' })
  if (req.admin.role === 'employee') {
    return res.status(403).json({ message: 'Employees must submit an edit request for posts' })
  }
  const input = parse(req.body)
  const data = { ...input }
  if (req.files?.length) {
    data.images = [...current.images, ...(await Promise.all(req.files.map(file => uploadBuffer(file, 'velora/products'))))]
  }
  await Product.findByIdAndUpdate(req.params.id, data, { runValidators: true })
  res.json({ data: await Product.findById(req.params.id) })
}

export async function remove(req, res) {
  if (req.admin.role === 'employee') {
    return res.status(403).json({ message: 'Employees must submit a delete request for posts' })
  }
  const data = await Product.findByIdAndDelete(req.params.id)
  if (!data) return res.status(404).json({ message: 'Item not found' })
  await Promise.all(data.images.map(image => deleteImage(image.publicId)))
  res.json({ data: null })
}
