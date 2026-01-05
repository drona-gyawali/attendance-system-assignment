import bcrypt from 'bcrypt'
import jwt, { JwtPayload } from 'jsonwebtoken'
import { JWT_SECRET } from '../config/conf'
import { payload } from '../types/global'
import { Request, Response } from 'express'
import { ZodError } from 'zod'


export const hashPassword = async (password:string) => {
    try {
        const salt = await bcrypt.genSalt(6)
        const _hashPassword = await bcrypt.hash(password, salt)
        return _hashPassword
    } catch (error) {
        return error
    }
}


export const isValidPassword = async (password:string, hashPassword:string) => {
    try {
        const _password = await  bcrypt.compare(password, hashPassword)
        return _password
    } catch (error) {
        return error
    }
}

export const createToken = (data:payload) => {
    try {   
        const token = jwt.sign(data, JWT_SECRET, {expiresIn:"5h"} )
        return token
    } catch (error) {
        return error
    }
}


export const verifyToken = (token:string):payload | boolean  | unknown => {
    try {
        const _verified: payload | JwtPayload | string = jwt.verify(token, JWT_SECRET)
        if(!_verified) {return false}
        return _verified
    } catch (error) {
        return error        
    }
}

export const setCookie = (req: Request, res: Response, token:string, isRefresh:boolean) => {
  const name = isRefresh ? 'refresh_token' : 'access_token';
  res.cookie(name, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
  });
};


export const getResponseMessage = (req: Request, res: Response, status:number, data:any) => {
    return res.status(status).json({
        "success": true,
        data: data
    })
}

export const getErrorMessage = (req: Request, res: Response, status:number, data:any) => {
    return res.status(status).json({
        "success": false,
        "error": data,
    })
}




export const AppError = (error: unknown) => {
    if(error instanceof ZodError) {
        return error
    }
    else {
        return error
    }
    console.log(error)

}
