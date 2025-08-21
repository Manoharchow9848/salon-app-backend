import User from "../model/user.model.js";
import Service from "../model/service.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import StaffService from "../model/staffService.model.js";
import { sendEmail } from "../utils/sendEmail.js";
import { Op } from "sequelize";
import StaffProfile from "../model/staffProfile.model.js";
import Appointment from "../model/appointment.model.js";
import Payment from "../model/payment.js";
import {
  createOrder,
  getOrderStatus,
  FRONTEND_URL,
} from "../service/cashfreeService.js";
export const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000, // MS
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV !== "development",
  });
  return token;
};
export const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.body;
  try {
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    const existing = await User.findOne({
      where: { email },
    });
    if (existing) {
      res.status(400).json({ message: "Email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword, phone });
    res.status(200).json({ message: "User Registered Successfully" });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: error });
  }
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
  }
  try {
    const user = await User.findOne({
      where: { email },
    });
    if (!user) {
      res.status(404).json({ message: "User not Found" });
    }
    let compare = await bcrypt.compare(password, user.password);

    if (!compare) {
      res.status(401).json({ message: "Invalid Credintials" });
    }
    const token = generateToken(user.id, res);
    const { password: pwd, ...safeUser } = user.toJSON();
    res.status(200).json({ user: safeUser, token });
  } catch (error) {
    res.status(500).json({ message: `Internal server error ${error}` });
  }
};
export const checkAuth = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    console.log("Error in checkAuth controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
export const getAllServices = async (req, res) => {
  try {
    const services = await Service.findAll();
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};
export const activate = async (req, res) => {
  const { token, password } = req.body;

  try {
    // Verify JWT validity first
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by token
    const user = await User.findOne({ where: { activationToken: token } });

    if (!user) {
      return res.status(400).json({ message: "Invalid activation token" });
    }

    // Check if token expired
    if (
      !user.activationTokenExpires ||
      user.activationTokenExpires < new Date()
    ) {
      return res.status(400).json({ message: "Activation token has expired" });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update user: set new password, clear token & expiry
    await User.update(
      {
        password: hashedPassword,
        activationToken: null,
        activationTokenExpires: null,
      },
      { where: { id: user.id } }
    );

    res.json({ message: "Account activated successfully" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};
export const sendResetPasswordLink = async (req, res) => {
  try {
    const { email } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (!existing) {
      return res.status(404).json({ message: "User not Found" });
    }
    const token = jwt.sign({ userId: existing.id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    existing.activationToken = token;
    existing.activationTokenExpires = Date.now() + 3600000; // 1 hr expiry
    await existing.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendEmail(
      email,
      "Change Your Password",
      `Hello ${email},\n\nPlease change your account password here: ${resetLink}`,
      `<p>Hello <strong>${email}</strong>,</p>
           <p>Please chabge your account password by clicking below:</p>
           <a href="${resetLink}" style="background:#ec4899;color:white;padding:10px 15px;border-radius:5px;text-decoration:none;">Activate Account</a>`
    );
    return res.status(200).json({ message: "Reset link sent successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Check if token or password missing
    if (!token || !password) {
      return res
        .status(400)
        .json({ message: "Token and password are required" });
    }

    const user = await User.findOne({
      where: {
        activationToken: token,
        activationTokenExpires: { [Op.gt]: Date.now() },
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    // Update password
    user.password = await bcrypt.hash(password, 10);
    user.activationToken = null;
    user.activationTokenExpires = null;

    await user.save();

    res.json({ message: "Password reset successfully!" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getServiceWithStaff = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findByPk(id, {
      include: [
        {
          model: StaffService,
          as: "StaffServices",
          include: [
            {
              model: User,
              as: "staff",
              attributes: ["id", "name", "email", "phone"],
              include: [
                {
                  model: StaffProfile,
                  as: "staffProfile",
                  attributes: ["specialization", "availability"],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json(service);
  } catch (err) {
    console.error("Error in getServiceWithStaff:", err);
    res.status(500).json({ message: err.message });
  }
};

export const getAllBookedSlots = async (req, res) => {
  try {
    const { staffId } = req.query;
    if (!staffId)
      return res.status(400).json({ message: "staffId is required" });

    const bookings = await Appointment.findAll({
      where: { staffId, status: { [Op.ne]: "cancelled" } },
      attributes: ["appointmentDate"],
      order: [["appointmentDate", "ASC"]],
    });

    res.json(bookings);
  } catch (err) {
    console.error("getAllBookedSlots error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const bookAppointment = async (req, res) => {
  try {
    const { userId, staffId, serviceId, appointmentDate } = req.body;

    if (!userId || !staffId || !serviceId || !appointmentDate) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Ensure service exists to get price (amount)
    const service = await Service.findByPk(serviceId);
    if (!service) return res.status(404).json({ message: "Service not found" });

    // Optional: prevent double-booking at exact slot for the staff
    const clash = await Appointment.findOne({
      where: {
        staffId,
        appointmentDate: new Date(appointmentDate),
        status: { [Op.ne]: "cancelled" },
      },
    });
    if (clash) return res.status(409).json({ message: "Slot already booked" });

    // Create appointment with pending status
    const appointment = await Appointment.create({
      userId,
      staffId,
      serviceId,
      appointmentDate: new Date(appointmentDate),
      status: "pending",
    });

    const orderId = "ORDER" + Date.now();
    const customerPhone = "9999999999";
    const orderCurrency = "INR";
    const orderAmount = service.price;
    const customerId = String(userId);

    const paymentSessionId = await createOrder(
      orderId,
      orderAmount,
      orderCurrency,
      customerId,
      customerPhone
    );

    // Save Payment row (link it to user + appointment)
    await Payment.create({
      userId,
      orderId,
      paymentSessionId,
      orderCurrency: "INR",
      orderAmount: service.price,
      paymentStatus: "pending",
      // Add this column to your model if not present:
      appointmentId: appointment.id,
    });

    return res.json({
      success: true,
      appointment,
      paymentSessionId,
      orderId,
    });
  } catch (err) {
    console.error("bookAppointment error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const handlePaymentReturn = async (req, res) => {
  try {
    const { orderId } = req.params;

    // 1) Ask Cashfree for payment attempts for this order
    const statusArr = await getOrderStatus(orderId);
    if (!statusArr || !Array.isArray(statusArr) || statusArr.length === 0) {
      return res.redirect(
        `${FRONTEND_URL}/payment-result?orderId=${orderId}&status=FAILED`
      );
    }

    // Payment attempts array; consider SUCCESS if any attempt is success
    const hasSuccess = statusArr.some(
      (p) => (p.payment_status || "").toUpperCase() === "SUCCESS"
    );
    const finalStatus = hasSuccess
      ? "SUCCESS"
      : (statusArr[0].payment_status || "FAILED").toUpperCase();

    
    const payment = await Payment.findOne({
  where: { orderId },
  
});
    if (payment) {
      await payment.update({ paymentStatus: finalStatus });
    
      if (payment.appointmentId) {
        const appt = await Appointment.findByPk(payment.appointmentId);
        if (appt) {
          await appt.update({
            status: finalStatus === "SUCCESS" ? "booked" : "cancelled",
          });
        }
      }
    }
    const user = await User.findByPk(payment.userId);
    await sendEmail(
      user.email,
      "Payment Status Update",
      `Your payment for order ${orderId} is ${finalStatus}.`,
      `<p>Your payment for order <strong>${orderId}</strong> is <strong>${finalStatus}</strong>.</p>`
    );
  
    
    return res.redirect(
      `${FRONTEND_URL}/payment-result?orderId=${orderId}&status=${finalStatus}`
    );
  } catch (err) {
    console.error("handlePaymentReturn error:", err);
    return res.redirect(
      `${FRONTEND_URL}/payment-result?orderId=${req.params.orderId}&status=FAILED`
    );
  }
};



export const getUserAppointments = async (req, res) => {
  try {
    const userId = req.user.id;

    // fetch only completed appointments and include service details
    const userAppointments = await Appointment.findAll({
      where: {
        userId,
        status: ["booked","completed","cancelled"], 
      },
      include: [ 
        {
          model: Service,
          attributes: ["id", "name", "description", "price"], // fetch order/service details
        },
         {
          model: User,
          as: "staff", // alias used in association
          attributes: ["id", "name", "email"], // staff details
        },
      ],
      
      order: [["createdAt", "DESC"]], // recent first
    });

    res.status(200).json(userAppointments);
  } catch (error) {
    console.error("Error fetching user appointments:", error);
    res.status(500).json({ message: "Error fetching user appointments" });
  }
};
