import { Role } from "@prisma/client"



export interface Status {
    absent: string
    present: string
    null:string
}

export interface payload 
{
    id:string
    email:string
    name:string
    role: Role | any
}