import prisma from "../config/db";
import { Class, classSchema } from "../validator/validate";
import { Status } from "@prisma/client";
import { AppError } from "../utils/utils";

export const createClass = async (data:Class) => {
    try {
        const {className, studentIds, teacherId} = classSchema.parse(data)
        if(!className || !studentIds || !teacherId) {return false}
        const _classCreated = await prisma.class.create({
            data: {
                className,
                teacherId,
                students: {
                    connect: studentIds.map((id) => ({ id })),
                },
            },
        });

        if(!_classCreated) {return false }
        return _classCreated
    } catch (error) {
        return AppError(error)
    }
}


export const addStudent = async (classId:string, data:Class) => {
    try {
        const  {teacherId, studentIds } = classSchema.parse(data)
        if(!teacherId || !studentIds) {
            return false
        }

        const _studentAdded = await prisma.class.update({
            where: {id: classId, teacherId: teacherId},
            data: {
                studentIds: {push: studentIds}
            }
        })

        await Promise.all(
            studentIds.map((id) => {
                prisma.user.update({
                    where: {id},
                    data: {
                        classIds: {push: classId}
                    }
                })
            })
        )

        if(!_studentAdded) {return false}
        return _studentAdded
    } catch (error) {
        return AppError(error)
    }
}



export const getClass = async (classId:string, userId:string) => {
    try {
        const user = await prisma.user.findUnique({
            where : {id: userId},

        })
        if(!user) {return null}

        const isTeacher = user?.role === "teacher"
        const isStudents = user?.classIds.includes(classId)
        if(!isTeacher || !isStudents) {
            return false
        }

        const _classDetails = await  prisma.class.findUnique({
            where: {id: classId},
            include: {students: true}
        })
        if(!_classDetails){return false}
        return _classDetails
    } catch (error) {
        return AppError(error)
    }
}



export const getStudent = async (userId:string) => {
    try {
        if(!userId) {return "User id required"}
        const user = await prisma.user.findUnique({
            where: {id: userId},

        })
        if(!user) return null
        const isTeacher = user?.role === "teacher"
        if(!isTeacher) {return false}
        const student = await prisma.user.findMany({
            where: {role: "student"},
            select: {name: true, email: true, role:true, id:true}
        })

        return student

    } catch (error) {
       return AppError(error)
    }
}
