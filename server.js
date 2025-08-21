import express from 'express';
import cors from 'cors'
import dotenv from 'dotenv';
import { db, sequelize } from './connectdb/db.js'
import userRoutes from './routes/user.route.js'
import adminRoutes from './routes/admin.route.js'
import staffRoutes from './routes/staff.route.js';
dotenv.config();
const app = express();

app.use(express.json())
app.use(cors({
  origin: 'https://salon-app-frontend-seven.vercel.app',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use('/api/auth',userRoutes);
app.use('/api/admin',adminRoutes)
app.use('/api/staff',staffRoutes);

sequelize.sync().then(()=>{
    app.listen(5000,()=>{
        db()
        console.log("App running on port 5000")
    })
}) 