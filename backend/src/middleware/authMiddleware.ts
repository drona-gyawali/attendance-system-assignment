import { verifyToken } from "../utils/utils";
import { Request, Response, NextFunction } from "express";
import { getResponseMessage, getErrorMessage } from "../utils/utils";
import { payload } from "../types/global";

export const AuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const accessToken = req.cookies.access_token
        
        if(!accessToken) {
            return getResponseMessage(req, res, 400, "Token missing")
        }

        const payload = verifyToken(accessToken)
        console.log(payload)
        if(!payload) {return getErrorMessage(req, res, 400, "Unauthorized, token missing or invalid") }
        req.user = payload
        next()
    } catch (error) {
        return getErrorMessage(req, res, 500, error)
    }
}

export const AuthTeacherMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const accessToken = req.cookies.access_token
        if(!accessToken) {
            return getResponseMessage(req, res, 400, "Token missing")
        }

        const _payload= verifyToken(accessToken) as payload
        if(!_payload) {return getErrorMessage(req, res, 400, "Unauthorized, token missing or invalid") }
        if(_payload.role != "teacher") {
            return getErrorMessage(req, res, 403, "Forbidden, teacher access required")
        }
        next()
    } catch (error) {
        return getErrorMessage(req, res, 500, error)
    }
}

