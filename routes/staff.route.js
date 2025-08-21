import express from 'express';
import { getAllSchedules, markAppointmentAsCancelled, markAppointmentAsCompleted } from '../controllers/staff-controller.js';
import { verifyToken } from '../middleware/protectRoute.js';

const router = express.Router();
router.get('/schedules',verifyToken, getAllSchedules);
router.put('/appointments/:id/complete',verifyToken,markAppointmentAsCompleted)
router.put('/appointments/:id/cancel',verifyToken,markAppointmentAsCancelled) // Assuming you have a cancel function



export default router;