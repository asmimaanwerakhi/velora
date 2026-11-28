import { Router } from 'express'
import { list, detail, create, update, remove } from '../controllers/content.js'
import { requireAuth } from '../middleware/auth.js'
import { uploadImages } from '../middleware/upload.js'
const router = Router()
router.get('/', (req, res, next) => req.query.includeUnpublished === 'true' ? requireAuth(req, res, next) : next(), list)
router.get('/admin/:id', requireAuth, detail)
router.get('/:slug', detail)
router.post('/', requireAuth, uploadImages, create)
router.put('/:id', requireAuth, uploadImages, update)
router.delete('/:id', requireAuth, remove)
export default router
