


interface AttendanceRecord {
  
  [studentId: string]: string;
}

type attended = Record<string, string>


type AttendanceSession = {
  classId: string
  startedAt: Date
  attendance?: {studentId: string, status:string}[]
};




export let activeAttendanceSession: AttendanceSession | null  = null


export const getSessionStatus = () => activeAttendanceSession


export const startSession = (classId:string) => {
    activeAttendanceSession = {
        classId,
        startedAt: new Date(),
        attendance:[]
    }

    return activeAttendanceSession
}


export const clearAttendanceState = () => {
  activeAttendanceSession = null
}