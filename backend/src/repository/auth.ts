import prisma from "../config/db";
import { userSchema, User } from "../validator/validate";
import { hashPassword, isValidPassword } from "../utils/utils";
import { ZodError } from "zod";
import { createToken } from "../utils/utils";
import { toNamespacedPath } from "node:path";


export const register  = async (data:User) => {
    try {
        const validatedData = userSchema.parse(data)
        const {name, email, password, role} =  validatedData
        if(!name || !email || !password || !role ) {
            return "Invalid input"
        }
        const _hashPassword = await hashPassword(password.toString())
        console.log(_hashPassword)
        const _isRegistered =  await prisma.user.findFirst({
            where: {email}
        })
        if(_isRegistered) {return "User Already registered"}
        const userCreated = await prisma.user.create({
            data: {
                name, email, password: String(_hashPassword), role
            },
            select: {id:true,  name: true, email: true, role: true}
            
        })
        if(!userCreated) {
            return `Unable to registered user |  details=${userCreated}`
        }
        return userCreated 
    } catch (error: unknown) {
        if(error instanceof ZodError) {
            console.log(`Zod Error : ${error}`)
            return error
        }else {
            throw error
        }
    }
} 


export const login = async (data:User) => {
    try {
        const validatedData = userSchema.parse(data)
        const {email, password} = validatedData
        if(!email || !password) {return "Invalid input"}
        const _isRegistered = await prisma.user.findFirst({
            where: {email: email}
        }) 

        const isPasswordCorrect = await isValidPassword(String(password),String(_isRegistered?.password))
        console.log(isPasswordCorrect)
        if(!isPasswordCorrect) {return "Incorrect password Occured"}
        if(!_isRegistered) {
            return "User never exist"
        }
        const _token = createToken({
            id: _isRegistered.id,
            email: _isRegistered.email,
            role: _isRegistered.role,
            name: _isRegistered.name
        })
        console.log(_token)

        return _token
    } catch (error) {
        if(error instanceof ZodError) {
            console.log(`Zod Error : ${error}`)
            return error
        }else {
            throw error
        }       
    }
}