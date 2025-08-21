import { Sequelize,DataTypes } from "sequelize";
import { sequelize } from "../connectdb/db.js";

const Staff = sequelize.define("staff", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING, // e.g. Hair Stylist, Barber, Makeup Artist
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
  },
  password:{
    type: DataTypes.STRING,
  }
});

export default Staff;