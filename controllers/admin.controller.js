import { sequelize } from "../connectdb/db.js";
import Service from "../model/service.model.js";
import StaffService from "../model/staffService.model.js";
import User from "../model/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
import StaffProfile from "../model/staffProfile.model.js";
import Appointment from "../model/appointment.model.js";
export const addService = async (req, res) => {
  try {
    const user = req.user;

    // Only admin can add services
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can add services" });
    }

    const { name, description, duration, price } = req.body;

    if (!name || !duration || !price) {
      return res
        .status(400)
        .json({ message: "Name, duration, and price are required" });
    }

    // Check if service already exists (case-insensitive)
    const existingService = await Service.findOne({
      where: sequelize.where(
        sequelize.fn("LOWER", sequelize.col("name")),
        name.toLowerCase()
      ),
    });

    if (existingService) {
      return res.status(400).json({ message: "Service name already exists" });
    }

    const newService = await Service.create({
      name,
      description,
      duration,
      price,
    });

    res.status(201).json({ message: "Service added successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


  export const addStaff = async (req, res) => {
  const user = req.user;
  try {
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can add staff" });
    }

    const { name, email, phone, serviceIds, specialization, availability } =
      req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "User already exist" });
    }

    const password = email; 
    const hashedPassword = bcrypt.hashSync(password, 10);

   
    const token = jwt.sign({ userId: email }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    
    const staff = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "staff",
      phone,
      activationToken: token,
      activationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
    });

   
    await StaffProfile.create({
      userId: staff.id,
      specialization: specialization || "General",
      availability: availability || {
        mon: ["09:00-17:00"],
        tue: ["09:00-17:00"],
        wed: ["09:00-17:00"],
        thu: ["09:00-17:00"],
        fri: ["09:00-17:00"],
      },
    });

    
    if (serviceIds && serviceIds.length > 0) {
      await StaffService.bulkCreate(
        serviceIds.map((serviceId) => ({
          staffId: staff.id,
          serviceId,
        }))
      );
    }

    
    const activationLink = `${process.env.FRONTEND_URL}/activate-account?token=${token}`;
    await sendEmail(
      email,
      "Activate Your Staff Account",
      `Hello ${name},\n\nPlease activate your account here: ${activationLink}`,
      `<p>Hello <strong>${name}</strong>,</p>
       <p>Please activate your account by clicking below:</p>
       <a href="${activationLink}" style="background:#ec4899;color:white;padding:10px 15px;border-radius:5px;text-decoration:none;">Activate Account</a>`
    );

    res.status(201).json({
      message: "Staff added successfully. Activation email sent.",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getAppointments = async (req, res) => {
     try {
        const user = req.user;
        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can view appointments" });
        }
        const appointments = await Appointment.findAll({
          include:[
            {
          model: Service,
          as: "service",
          attributes: ["id", "name", "description"],
        },
        {
          model: User,
          as: "customer", 
          attributes: ["id", "name", "email", "phone"],
        },
        {
          model: User,
          as: "staff", 
          attributes: ["id", "name", "email"],
        },
          ],
          order: [["appointmentDate", "ASC"]],
        })
        res.status(200).json(appointments);
     } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
     }
}
export const getStaffDetails = async (req, res) => {
  const user = req.user;
  try {
      if(!user || user.role !== "admin") {
          return res.status(403).json({ message: "Only admin can view staff details" });
      }
      const staffDetails = await StaffProfile.findAll({
          include: [
              {
                  model: User,
                  as: "user",
                  attributes: ["id", "name", "email", "phone"]
              },
              
              
          ]
      });
      res.status(200).json(staffDetails);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
    
  }
}
export const deleteStaff = async (req, res) => {
  const user = req.user;
  const { id } = req.params;

  try {
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete staff" });
    }

    const staff = await User.findByPk(id);
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    await StaffProfile.destroy({ where: { userId: id } });
    await StaffService.destroy({ where: { staffId: id } });
    await User.destroy({ where: { id } });

    res.status(200).json({ message: "Staff deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}
export const getServices = async(req,res)=>{
  const user = req.user;
  try {
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can view services" });
    }
    const services = await Service.findAll();
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}
export const deleteService = async(req,res)=>{
    const user = req.user;
    const {id} = req.params;
    try {
      if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete staff" });
    }
    const service = await Service.findByPk(id);
    await service.destroy();
    res.status(200).json({ message: "Service deleted successfully" });
    } catch (error) {
      
    }
}


