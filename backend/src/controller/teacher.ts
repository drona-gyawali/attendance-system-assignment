import  * as teacher from "../repository/teacher"
import {Request, Response} from 'express'
import { getResponseMessage, getErrorMessage } from "../utils/utils"

// TODO: dobut that this will throw error from db level
export const classCreateRequest = async (req:Request, res:Response) => {
    try {

        const {className }  = req.body
        const userId = req?.user?.id
        if(!userId) {return getErrorMessage(req, res, 401,"User not found")}
        if(!className ) {
            return getErrorMessage(req, res, 400, "Invalid Input")
        }

        const _createClass = await teacher.createClass({
            className,
            teacherId: String(userId),
            studentIds: []
        })

        if(!_createClass) {
            return getErrorMessage(req, res, 400, "Unable to create room")
        }
        return getResponseMessage(req, res, 201, _createClass)
    } catch (error: unknown) {
        return getErrorMessage(req, res, 500, error)        
    }
}

export const addStudentRequest = async (req: Request, res:Response) => {
    try {
        const {classId} = req.params
        const userId  = req.user?.id
        const {studentIds} = req.body
        const _addStudent = await teacher.addStudent(String(classId), {
            teacherId: userId,
            studentIds
        }) 

        if(!_addStudent) {
            return getErrorMessage(req, res, 400, "Unable to add student")
        }
        return  getResponseMessage(req, res, 200, _addStudent) 
    } catch (error) {
        return getErrorMessage(req, res, 500, error)
    }
}

export const getClassRequest = async (req:Request, res:Response) => {
    try {
        const {classId} =  req.params
        const userId = req.user?.id

        const _getClass = await teacher.getClass(String(classId), String(userId))
        if(_getClass == null) {
            return getErrorMessage(req, res, 401 , "User not found")
        }

        if(!_getClass) {
            return getErrorMessage(req, res, 400, "Error while Fetching class")
        }

        return getResponseMessage(req, res, 200, _getClass)
     } catch (error) {
        return getErrorMessage(req, res, 500, error)
    }
}


export const getStudenRequest = async (req: Request, res:Response) => {
    try {
        const userId = req.user?.id
        const _getStudent = await teacher.getStudent(String(userId))
        if(_getStudent == null) {
            return getErrorMessage(req, res, 401, "Forbidden: Unauthorized Acess Denied")
        } 
        if(!_getStudent) {
            return  getErrorMessage(req, res, 401, "Teacher only Access")
        }
        return getResponseMessage(req, res, 200, _getStudent)
    } catch (error) {
        return getErrorMessage(req, res, 500, error)
    }
}