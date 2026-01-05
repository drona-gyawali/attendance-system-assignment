import z from "zod"

export const userSchema = z.object({
    name: z.string().transform((val) => val.toLowerCase().trim()).optional(),
    email: z.string().email().transform((val) => val.toLocaleLowerCase()).optional(),
    password :z.string().min(4).max(71).optional(),
    role: z.enum(["teacher", "student"]).optional()
})

export type User = z.infer<typeof userSchema>


export const classSchema = z.object({
    className: z.string().transform((val) => val.toLocaleUpperCase().trim()).optional(),
    teacherId: z.string().optional(),
    studentIds: z.array(z.string()).optional(),
    classId: z.string().optional(),
    userId: z.string().optional()
})

export type Class = z.infer<typeof classSchema>



export const attendanceSchema = z.object({
    classId: z.string().optional(),
    status: z.enum(["absent", "present"]).optional()
})

export type Attendance = z.infer<typeof attendanceSchema>

