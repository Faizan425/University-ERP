require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieSession = require("cookie-session");
const connectDB = require("./config/database"); // Your Main DB Config

// ==========================================
// 1. IMPORT ACMS (Main) ROUTERS
// ==========================================
// These assume your ACMS 'routes' folder is in the root directory
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const dashboardRoutes = require("./routes/dashboard");
const odRequestRoutes = require("./routes/odRequest");
const acmsAdminRoutes = require("./routes/admin"); // Renamed to avoid conflict
const attendanceRoutes = require("./routes/attendance");
const marksRoutes = require("./routes/marks");
const mainStudentDashboardRoutes = require("./modules/mainStudentDashboardRoutes"); // The Router you made earlier

// ==========================================
// 2. IMPORT PLACEMENT MODULE ROUTERS
// ==========================================
// We point to the modules folder
const placementAuthRoutes = require('./modules/placement/routes/auth');
const placementStudentRoutes = require('./modules/placement/routes/studentRoutes');
const placementAdminRoutes = require('./modules/placement/routes/adminRoutes'); // Renamed to avoid conflict

const app = express();

// ==========================================
// 3. SHARED MIDDLEWARE
// ==========================================
// Use one cookie config for the whole app
app.use(cookieSession({
    name: 'session', 
    keys: [process.env.COOKIE_KEY], 
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
}));

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json()); // Replaces body-parser
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 4. DATABASE CONNECTION
// ==========================================
// You only need to connect ONCE. Mongoose handles the rest.
connectDB(); 

// ==========================================
// 5. STATIC FILES (Frontend)
// ==========================================
// A. Serve ACMS React App at Root "/"
app.use(express.static(path.join(__dirname, 'frontend')));

// B. Serve Placement HTML Files at "/placement-portal"
app.use('/placement-portal', express.static(path.join(__dirname, 'modules/placement/frontend')));


// ==========================================
// 6. MOUNT ROUTES (The Traffic Controller)
// ==========================================

// --- A. ACMS Routes (Keep Original Paths) ---
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/od-requests", odRequestRoutes);
app.use("/api/admin", acmsAdminRoutes); // ACMS Admin
app.use("/api/attendance", attendanceRoutes);
app.use("/api/marks", marksRoutes);

// --- B. Placement Routes (PREFIXED to avoid conflict) ---
// We add '/placement' so they don't clash with ACMS
app.use('/api/placement/auth', auth);
app.use('/api/placement/student', studentRoutes);
app.use('/api/placement/admin', adminRoutes); // Placement Admin

// --- C. The "Hub" Route ---
app.use("/mainStudentDashboard", mainStudentDashboardRoutes);

// ==========================================
// 7. HEALTH CHECK & ROOT
// ==========================================
app.get("/health", (req, res) => {
    res.json({ status: "Unified Server Healthy", db: "Connected" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Unified Server running on port ${PORT}`);
  console.log(`🔗 ACMS Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`🔗 Placement Portal: http://localhost:${PORT}/placement-portal/student_login.html`);
});