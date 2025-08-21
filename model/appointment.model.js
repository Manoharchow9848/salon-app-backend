import { DataTypes } from "sequelize";
import { sequelize } from "../connectdb/db.js";
import User from "./user.model.js";
import Service from "./service.model.js";

const Appointment = sequelize.define("appointments", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  appointmentDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  status: {
  type: DataTypes.ENUM("pending", "booked","completed", "cancelled"),
  defaultValue: "pending",
},

  notes: {
    type: DataTypes.TEXT,
  },
});
Appointment.belongsTo(User, { foreignKey: "userId", as: "customer" });
Appointment.belongsTo(User, { foreignKey: "staffId", as: "staff" });
Appointment.belongsTo(Service, { foreignKey: "serviceId" });
User.hasMany(Appointment, { foreignKey: "userId" });
User.hasMany(Appointment, { foreignKey: "staffId" });
Service.hasMany(Appointment, { foreignKey: "serviceId" });

export default Appointment;
