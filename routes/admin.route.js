import express from 'express';
import { verifyToken } from '../middleware/protectRoute.js';
import { addService,addStaff, deleteService, deleteStaff, getAppointments, getServices, getStaffDetails } from '../controllers/admin.controller.js';

const router = express.Router();
router.post('/add-service',verifyToken,addService)
router.post('/add-staff',verifyToken,addStaff)
router.get('/appointments', verifyToken, getAppointments)
router.get('/get-staff-details', verifyToken, getStaffDetails)
router.delete('/delete-staff/:id', verifyToken, deleteStaff);
router.get('/services', verifyToken, getServices)
router.delete('/delete-service/:id', verifyToken, deleteService); 
export default router;