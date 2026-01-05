
import { Router} from "express";
import { Request, Response } from "express";
import { getResponseMessage, getErrorMessage } from "../utils/utils";
import { register, login } from "../repository/auth";
import { setCookie } from "../utils/utils";

const router = Router()


export const registerRequest = async (req:Request, res:Response) => {
    try {    
        const {email, password, role , name} = req.body
        if(!role) {return "Role is undefined"}
        const _register = await register({
            email: email?.toLowerCase(),
            name,
            password,
            role
        })
        console.log(_register)

        if(_register == "User Already registered" || !_register) {
            return getErrorMessage(req, res, 400, "Email Already Exist")
        }

        return getResponseMessage(req, res, 201, _register)
    } catch (error) {
        return getErrorMessage(req, res, 400, error)
    }
}



export const loginRequest = async (req: Request, res:Response) => {
    try {
        const {email, password} = req.body
        const _login = await login({
            email: email?.toLowerCase(),
            password,
        })
        


        if(!_login) {
            return getErrorMessage(req, res, 400, "Invalid email or password")
        }

        setCookie(req, res, String(_login), false)
        setCookie(req, res, String(_login), true)
        return getResponseMessage(req, res, 200, {"token" : _login})
    } catch (error) {
        return getErrorMessage(req, res, 500, ` ${error}`)
    }
}


export const me = (req: Request, res:Response) => {
    try {
        const userDetails = req.user
        console.log(req.user)
        if(!userDetails) {return getErrorMessage(req, res, 400, "User not found")}
        const {iat, exp , ...details} = userDetails
        return getResponseMessage(req, res, 200, details)
    } catch (error) {
        return getErrorMessage(req, res, 500, ` ${error}`)
    }
}

