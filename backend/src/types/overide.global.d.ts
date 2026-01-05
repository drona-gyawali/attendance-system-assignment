export {}


declare global {
    namespace Express {
        export interface Request {
            user?: {
                id?:string | undefined
                name?:string | undefined
                email?:string | undefined
                role?:string| undefined
            }
        }
    }
}
