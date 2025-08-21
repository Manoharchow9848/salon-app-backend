import { DataTypes } from "sequelize";
import { sequelize } from "../connectdb/db.js";
import User from './user.model.js'
const StaffProfile = sequelize.define("staff_profiles", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  availability: {
    type: DataTypes.JSON, // { mon: ["09:00-17:00"], tue: [...] }
  },
});

StaffProfile.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasOne(StaffProfile, { foreignKey: "userId", as: "staffProfile" });

export default StaffProfile;
