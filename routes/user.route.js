import express from 'express'
import { login, registerUser,checkAuth,getAllServices, activate, resetPassword,sendResetPasswordLink, getServiceWithStaff, getAllBookedSlots, bookAppointment, handlePaymentReturn, getUserAppointments } from '../controllers/user.controller.js';
import { verifyToken } from '../middleware/protectRoute.js';
const router = express.Router();
router.post('/register',registerUser)
router.post('/login',login)
router.get('/check',verifyToken,checkAuth)
router.get('/get-services',getAllServices);
router.post("/activate", activate);
router.post("/forgot-password", sendResetPasswordLink);
router.post("/reset-password", resetPassword);
router.get("/service/:id",verifyToken, getServiceWithStaff);
router.get("/booked-slots",verifyToken, getAllBookedSlots);
router.post("/book-appointment", bookAppointment);
router.get("/pay/:orderId", handlePaymentReturn);
router.get("/get-appointments", verifyToken, getUserAppointments)


export default router