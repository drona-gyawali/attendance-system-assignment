import * as attendance from "../repository/attendance"
import { Request, Response } from "express"

import { getErrorMessage, getResponseMessage } from "../utils/utils"

export const  attendancePersistRequest = async (req:Request, res:Response) => {
   try {
    const  {classId} = req.body
    const userId = req.user?.id
    const _attendancePersist = await attendance.attendancePersist({
        classId: String(classId),
        userId: String(userId)
    })

    if(!_attendancePersist) {
        return getErrorMessage(req, res, 401, "Forbidden: Unauthorized  access")
    }

    return getResponseMessage(req, res, 200, {..._attendancePersist})
   } catch (error) {
    return  getErrorMessage(req, res, 500, error)
    
   } 
}


export const  startAttendanceRequest = async (req:Request, res:Response) => {
    try {
        const userId = req.user?.id
        const {classId} = req.body
        const _startAttendance = await attendance.startAttendance({
            classId,
            userId
        }) 

        if(!_startAttendance) {
            return getErrorMessage(req, res, 401, "Class not found")
        }

        if(_startAttendance == null) {
            return getErrorMessage(req, res, 401, "Forbidden: Unauthorized  access")
        }


        return getResponseMessage(req, res, 400, _startAttendance)
    } catch (error) {
        return  getErrorMessage(req, res, 500, error)
    }
}


