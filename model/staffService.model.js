import { DataTypes } from "sequelize";
import { sequelize } from "../connectdb/db.js";
import User from './user.model.js'
import Service from './service.model.js'
const StaffService = sequelize.define("StaffService", {
  id: { 
    type: DataTypes.INTEGER,
     autoIncrement: true, 
     primaryKey: true 
    },
});

StaffService.belongsTo(User, { foreignKey: "staffId", as: "staff" });
StaffService.belongsTo(Service, { foreignKey: "serviceId", as: "service" });
User.hasMany(StaffService, { foreignKey: "staffId" });
Service.hasMany(StaffService, { foreignKey: "serviceId" });
export default StaffService;
