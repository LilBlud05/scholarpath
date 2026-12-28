import { Router } from 'express'
import { authorize, protect } from '../middleware/authMiddleware.js'
import { createStudent, deleteStudent, getStudents, getStudentsById, updateStudent } from '../controllers/studentController.js'

const router = Router()

// All student routes require authentication
router.use(protect)

router.get('/', getStudents)
router.get('/:id', getStudentsById)
router.post('/', authorize('ADMIN'), createStudent)
router.put('/:id', authorize('ADMIN'), updateStudent)
router.delete('/:id', authorize('ADMIN'), deleteStudent)

export default router