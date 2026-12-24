import prisma from '../config/db.js'

// GET /api/students (supports ?search=...&classname=...)
export const getStudents = async (req, res) => {
    try {
        const { search, className } = req.query

        const where = {}

        if (className) {
            where.className = className
        }

        if (search) {
            where.OR = [
                { firstName: { contains: search} },
                { lastName: { contains: search} },
                { admissionNo: { contains: search} },
                { email: { contains: search} }
            ];
        }

        const students = await prisma.student.findMany({
            where,
            orderBy: {createdAt: 'desc'}
        });

        res.json({ count: students.length, students})
    } catch (error) {
        console.error('Get students error', error)
        res.status(500).json({ message: 'Server error while fetching students'})
    }
};

// GET /api/students/:id
export const getStudentsById = async (req, res) => {
    try {
        const { id } = req.params

        const student = await prisma.student.findUnique({
            where: {
                id: id
            },
            include: {
                attendance: { orderBy: { date: 'desc'}, take: 10},
                fees: { orderBy: { dueDate: 'desc'}}
            }
        })

        if (!student) {
            return res.status(400).json({ message: 'Student not found'})
        }

        res.json({ student })
    } catch (error) {
        console.error('Get student by ID error', error)
        res.status(500).json({ message: 'Server error while fetching student'})
    }
}

// POST /api/students
export const createStudent = async (req, res) => {
    try {
        const { admissionNo, firstName, lastName, email, className, parentPhone } = req.body

        if (!admissionNo || !firstName || !lastName || !className) {
            return res.status(400).json({ message: 'admissionNo, firstName, lastName, and className are required'})
        }

        const existing = await prisma.student.findFirst({
            where: {
                OR: [
                    { admissionNo },
                    ...(email ? [{email}]: [])
                ]
            }
        })

        if (existing) {
            return res.status(409).json({
                message: 'A student with this admission number or email already exists'
            })
        }

        const student = await prisma.student.create({
            data: {
                admissionNo,
                firstName,
                lastName,
                email: email || null,
                className,
                parentPhone: parentPhone || null
            }
        })

        res.status(201).json( {message: 'Student created successfully', student})
    } catch (error) {
        console.error('Create student error', error)
        res.status(500).json({ message: 'Server error while creating student'})
    }
}

// PUT /api/students/:id
export const updateStudent  = async (req, res) => {
    try {
        const { id } = req.params
        const { admissionNo, firstName, lastName, email, className, parentPhone } = req.body

        const existing = await prisma.student.findUnique({
            where: {
                id: id
            }
        })
        if (existing) {
            return res.status(404).json({ message: 'Student not found'})
        }

        const student = await prisma.student.update({
            where: { id },
            data: {
                admissionNo: admissionNo ?? existing.admissionNo,
                firstName: firstName ?? existing.firstName,
                lastName: lastName ?? existing.lastName,
                email: email !== undefined ? email : existing.email,
                className: className ?? existing.className,
                parentPhone: parentPhone !== undefined ? parentPhone : existing.parentPhone
            },
        })

        res.json({ message: 'Student updated successfully'})
    } catch (error) {
        console.error('Update student error', error)
        res.status(500).json({ message: 'Server error while updating student'})
    }
}

// DELETE /api/students/:id
export const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params

        const existing = await prisma.student.findUnique({ where: { id }})
        if (!existing) {
            return res.status(404).json({ message: 'Student not found'})
        }

        await prisma.student.delete({ where: { id }})

        res.json({ message: 'Student deleted successfully'})
    } catch (error) {
        console.error('Delete student error', error)
        res.status(500).json({ message: 'Server error while deleting student '})
    }
}