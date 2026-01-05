import { Router } from "express";
import { registerRequest, loginRequest, me } from "../controller/auth";
import { AuthMiddleware, AuthTeacherMiddleware } from "../middleware/authMiddleware";
import * as teacher from "../controller/teacher"
import * as attendance from "../controller/attendance"
const router = Router()

// Auth route
router.post("/auth/signup", registerRequest)
router.post("/auth/login", loginRequest)
router.get("/auth/me", AuthMiddleware, me)



// teacher specific route
router.post(
    "/class",
    AuthMiddleware,
    AuthTeacherMiddleware,
    teacher.classCreateRequest
)


router.post(
    "/class/:classId/add-student",
    AuthMiddleware,
    AuthTeacherMiddleware,
    teacher.addStudentRequest
)

router.get(
    "/class/:classId",
    AuthMiddleware,
    AuthTeacherMiddleware,
    teacher.getClassRequest
)


router.get(
    "/students",
    AuthMiddleware,
    AuthTeacherMiddleware,
    teacher.getStudenRequest
)



// attendance specific route
router.get(
    "/class/:classId/my-attendance",
    AuthMiddleware,
    attendance.attendancePersistRequest
)

router.post(
    "attendance/start",
    AuthMiddleware,
    AuthTeacherMiddleware,
    attendance.startAttendanceRequest
)



export default router