import express, { Request } from "express"
import expressWs from "express-ws"
import API_V1 from "../route/index"
import { verifyToken } from "../utils/utils"
import cookieParser from "cookie-parser"
import { getSessionStatus, activeAttendanceSession, clearAttendanceState } from "../session/attendanceSession"
import { WebSocket } from "ws"
import prisma from "./db"
const app: any = express()
const wsInstance = expressWs(app)
const wss = wsInstance.getWss()
import { payload } from "../types/global"

app.use(cookieParser())


interface AugmentedSocket extends WebSocket {
    user: payload
}

app.ws('/ws', async (ws: AugmentedSocket, req: Request) => {
    try {
        const token = req.query.token as string
        if (!token) {
            ws.send(JSON.stringify({
                "event": "Error",
                "data": "No Access token"
            }))
            ws.close()
        }

        const user: any = verifyToken(token)
        if (!user.id) {
            ws.send(JSON.stringify({
                "event": "Access Denied (403)",
                "data": "Forbidden : Unauthorized Acccess"
            }))
            ws.close()
        }
        const { iat, exp, ...userInfo } = user
        ws.user = userInfo
        ws.send(JSON.stringify({
            "event": "CONNECTED",
            "data": userInfo,
        }))
        ws.on('message', async (msg: any) => {
            const message = msg.toString()
            const parsedData = JSON.parse(message)
            if (!parsedData) {
                ws.send("error")
            }

            /// Attendance marked event....
            if (parsedData?.event == "ATTENDANCE_MARKED") {
                if (ws.user.role != 'teacher') {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": "Only teacher can access",
                    }))
                }


                if (getSessionStatus() == null && !activeAttendanceSession) {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": "Attendance Session is not active",
                    }))
                }

                if (parsedData?.data && activeAttendanceSession) {
                    const { studentId, status } = parsedData.data
                    if (!activeAttendanceSession.attendance) {
                        activeAttendanceSession.attendance = []
                    }
                    activeAttendanceSession.attendance.push({ studentId, status })
                    wss.clients.forEach((client) => {
                        client.send(JSON.stringify({
                            "event": "ATTENDANCE_MARKED",
                            "data": {
                                "studentId": studentId,
                                "status": status
                            }
                        }))
                    })

                }

            }

            /// Today summary event
            if (parsedData.event === "TODAY_SUMMARY") {
                if (ws.user.role !== "teacher") {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": "Only teacher can access",
                    }))
                }

                if (!activeAttendanceSession?.attendance) {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": "No active session",
                    }))
                }

                const attendance = activeAttendanceSession.attendance ?? []
                let absent = 0;
                let present = 0;
                const total = attendance.length
                attendance?.forEach((a) => {
                    if (a.status == "absent") { absent += 1 }
                    if (a.status === "present") { present += 1 }
                })


                wss.clients.forEach((client) => {
                        client.send(JSON.stringify({
                            "event": "TODAY_SUMMARY",
                            "data": {
                                "present": present,
                                "absent": absent,
                                "total": total
                            }
                        }))
                    })

            }

            /// my attnedance
            if (parsedData.event === "MY_ATTENDANCE") {
                if (ws.user.role !== "student") {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": {
                            "message": "Only student can access"
                        },
                    }))
                }


                if (!activeAttendanceSession?.attendance) {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": "No active session",
                    }))
                }

                let _status = ""
                const stuVerify = activeAttendanceSession?.attendance?.filter((a) => {
                    if (a.studentId == ws.user.id) {
                        _status = a.status
                        return true
                    } else { return false }
                })

                if (stuVerify) {
                    return ws.send(JSON.stringify({
                        "event": "MY_ATTENDANCE",
                        "data": {
                            "status": _status
                        }
                    })
                    )

                } else {
                    return ws.send(JSON.stringify({
                        "event": "MY_ATTENDANCE",
                        "data": {
                            "status": "Not yet updated"
                        }
                    }))
                }
            }

            if (parsedData.event === "DONE") {
                if (ws.user.role != "teacher") {
                    return ws.send(JSON.stringify({
                        "event": "ERROR",
                        "data": {
                            "message": "Only teacher can access"
                        }
                    }))
                }


                const teacherClass  = await prisma.class.findMany({
                    where: {id : activeAttendanceSession?.classId.toString()}
                })



                const total = teacherClass.length
                let _present = 0
                if(!activeAttendanceSession) {
                    return 
                }
                activeAttendanceSession?.attendance?.filter((x) => {
                    if(x.status == "present") {
                        _present += 1
                    }
                })

                let absent = total - _present

                teacherClass.filter((xi) => {
                    xi.studentIds.filter((x) => {
                        prisma.attendance.create({
                            data: {
                                classId: xi.id,
                                studentId: x,
                                status: activeAttendanceSession?.attendance?.find(x =>  x === x) ? "present" : "absent"
                            }
                        })
                    })
                })

                // cleaning up the space
                if(activeAttendanceSession.attendance) {
                     clearAttendanceState()
                }

                wss.clients.forEach((client) => {
                    return JSON.stringify({
                        "event": "DONE",
                        "data": {
                            "message": "Attendance persisted",
                            "present": _present,
                            "absent": absent,
                            "total": total
                        }
                    })
                })
            }
        })
    } catch (error) {
        ws.send(JSON.stringify({
            "event": "ERROR",
            "data": {
                "message": "Incorrect Token"
            }
        }))
        ws.close()
    }
})


app.use(express.json())
app.use("/", API_V1)

app.listen(3000, () => {
    console.log(`Server is running on 3000`)
})