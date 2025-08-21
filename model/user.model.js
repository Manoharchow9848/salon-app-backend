import { DataTypes } from "sequelize";
import { sequelize } from "../connectdb/db.js";

const User = sequelize.define("users", {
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
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
  },
  role: {
    type: DataTypes.ENUM("customer", "staff", "admin"),
    allowNull: false,
    defaultValue: "customer",
  },
  activationToken: {
  type: DataTypes.STRING,
  allowNull: true,
},
activationTokenExpires: {
  type: DataTypes.DATE,
  allowNull: true,
},
});

export default User;
