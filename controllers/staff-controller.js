import User from "../model/user.model.js";
import Appointment from "../model/appointment.model.js";
import Payment from "../model/payment.js";
import Service from "../model/service.model.js";
import {sendEmail} from "../utils/sendEmail.js";
export const getAllSchedules = async (req, res) => {
  try {
    const staffId = req.user.id;

    const schedules = await Appointment.findAll({
      where: { staffId, status: ["booked","completed","cancelled"] }, // only completed schedules for staff
      include: [
        {
          model: Service,
          as: "service",
          attributes: ["id", "name", "description"],
        },
        {
          model: User,
          as: "customer", // ✅ must match association
          attributes: ["id", "name", "email", "phone"],
        },
        {
          model: User,
          as: "staff", // ✅ if you also want staff info
          attributes: ["id", "name", "email"],
        },
      ],
      attributes: ["id", "appointmentDate", "status"],
      order: [["appointmentDate", "ASC"]],
    });

    return res.status(200).json(schedules);
  } catch (error) {
    console.error("Error fetching schedules:", error);
    return res.status(500).json({ message: "Failed to fetch schedules" });
  }
};
export const markAppointmentAsCompleted = async (req, res) => {
    try {
        const appointmentId = req.params.id;
        const staffId = req.user.id;
    
        // Find the appointment
        const appointment = await Appointment.findOne({
        where: { id: appointmentId, staffId },
        });
    
        if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
        }
        const user = await User.findByPk(appointment.userId);
        
    
        // Update status to completed
        appointment.status = "completed";
        await appointment.save();

        await sendEmail(
  user.email,
  "Appointment Completed",
  `Thank you for visiting us! Your appointment on ${new Date(appointment.appointmentDate).toLocaleDateString()} has been marked as completed. We hope you had a great experience and look forward to serving you again soon.`,
  `<p>Thank you for visiting us!</p>
   <p>Your appointment on <strong>${new Date(appointment.appointmentDate).toLocaleDateString()}</strong> has been marked as completed.</p>
   <p>We hope you had a great experience and look forward to meeting you again. 💇✨</p>
   <p>If you’d like to book your next appointment, you can easily do so through our platform.</p>`
);

    
        
    
        return res.status(200).json({ message: "Appointment marked as completed" });
    } catch (error) {
        console.error("Error marking appointment as completed:", error);
        return res.status(500).json({ message: "Failed to mark appointment as completed" });
    }
}
export const markAppointmentAsCancelled = async (req, res) => {
    try {
        const appointmentId = req.params.id;
        const staffId = req.user.id;
    
        
        const appointment = await Appointment
            .findOne({
                where: { id: appointmentId, staffId },
            });
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }
         const user = await User.findByPk(appointment.userId);
        appointment.status = "cancelled";
        await appointment.save();
        await sendEmail(
  user.email,
  "Appointment Cancelled",
  `Your appointment on ${new Date(appointment.appointmentDate).toLocaleDateString()} has been cancelled. The refund will be processed and credited to your account within 2-3 business days.`,
  `<p>Dear ${user.name || "Customer"},</p>
   <p>Your appointment on 
   <strong>${new Date(appointment.appointmentDate).toLocaleDateString()}</strong> has been <span style="color:red;">cancelled</span>.</p>
   <p>The refund will be processed automatically and credited to your account within <strong>2–3 business days</strong>.</p>
   <p>We sincerely apologize for the inconvenience. You can reschedule anytime at your convenience.</p>
   <p>Thank you for your understanding!</p>`
);

        return res.status(200).json({ message: "Appointment marked as cancelled" });
    }
    catch (error) {
        console.error("Error marking appointment as cancelled:", error);
        return res.status(500).json({ message: "Failed to mark appointment as cancelled" });
    }
}

