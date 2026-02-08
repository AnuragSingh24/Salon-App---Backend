const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getTodayAppointments,
 getAllServices,
 updateServiceStatus,
 getAppointmentsByDate
} = require("../controllers/AdminController");
router.get("/dashboard-stats", getDashboardStats);
router.get("/today-appointments", getTodayAppointments);
router.get("/services", getAllServices);
router.patch("/services/:id/status",updateServiceStatus);
router.get("/appointments-by-date" ,getAppointmentsByDate);
module.exports = router;
