import prisma from "../config/db";
import { Class, classSchema } from "../validator/validate";
import { Status} from "@prisma/client";
import { startSession, getSessionStatus } from "../session/attendanceSession";
import { AppError } from "../utils/utils";

export const  attendancePersist  = async (data: Class) => {
    try {
        const {classId, userId} = classSchema.parse(data)
        if(!classId) return null
        const user = await prisma.user.findUnique({
            where: {id: userId}
        }) 
        if(!user) {return null}
        const isValidStudent = user.classIds.includes(classId)
        if(!isValidStudent) {return false}
        const _attendanceMark = await prisma.attendance.findFirst({
            where : {classId: classId, studentId: userId},
            include: {
                class: true   
            }
        })
        if(_attendanceMark?.status == Status.null) {
            return {
                classId,
                status: Status.null
            }
        }

        return {
            classId,
            status: _attendanceMark?.status
        }

    } catch (error) {
        return AppError(error)
    }
}


export const startAttendance = async (data: Class) => {
    try {

        if(getSessionStatus()) {
            throw new Error("Attendance already started")
        }
        const {classId, teacherId } = classSchema.parse(data)
        const _class = await prisma.class.findUnique({
            where: {id: classId},
            select: {
                teacherId: true
            }
        })
        if(!_class) {
            return false
        }

        if(_class.teacherId !== teacherId) {
            return null
        }

        return startSession(String(classId)) 

    } catch (error) {
        return AppError(error)
    }
}
