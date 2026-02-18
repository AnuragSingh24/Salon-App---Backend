const Booking = require("../models/Booking");
const User = require("../models/User");
const Service = require("../models/Service");
const jwt = require('jsonwebtoken');
function checkAdmin(req) {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return { error: "Access denied. No token provided." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return { error: "Access denied. Admins only." };
    }

    return { user: decoded };

  } catch (err) {
    return { error: "Invalid or expired token." };
  }
}



exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    const admin = checkAdmin(req);
    // ---------- TODAY RANGE ----------
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // ---------- MONTH RANGE ----------
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const startOfLastMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const endOfLastMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
      23,
      59,
      59,
      999
    );

    // 1️⃣ TODAY'S REVENUE
    const todayRevenueAgg = await Booking.aggregate([
      {
        $match: {
          date: { $gte: startOfToday, $lte: endOfToday },
          status: { $in: ["confirmed", "completed"] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" }
        }
      }
    ]);

    const todayRevenue = todayRevenueAgg[0]?.total || 0;

    // 2️⃣ TOTAL CLIENTS
    const totalClients = await User.countDocuments({
      role: "customer"
    });

    // 3️⃣ APPOINTMENTS TODAY
    const appointmentsToday = await Booking.countDocuments({
      date: { $gte: startOfToday, $lte: endOfToday }
    });

    // 4️⃣ MONTHLY GROWTH

    // Current month revenue

    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const thisMonthRevenueAgg = await Booking.aggregate([
      {
        $match: {
          date: { $gte: startOfMonth, $lte: endOfMonth },
          status: { $in: ["confirmed", "completed"] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" }
        }
      }
    ]);

    const thisMonthRevenue = thisMonthRevenueAgg[0]?.total || 0;


    res.status(200).json({
      data: {
        todayRevenue,
        totalClients,
        appointmentsToday,
        monthlyGrowth: thisMonthRevenue
      }
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
exports.getTodayAppointments = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const appointments = await Booking.find({
      date: { $gte: startOfToday, $lte: endOfToday }
    })
      .populate("userId", "firstname lastname")
      .populate("serviceIds", "name duration")
      .populate("packageId", "name duration") // 👈 ADD THIS
      .populate("stylistIds", "name")
      .sort({ timeSlot: 1 });

    const formattedAppointments = appointments.map((booking) => {
      const clientName = booking.userId
        ? `${booking.userId.firstname} ${booking.userId.lastname}`
        : "N/A";

      let serviceName = "General Appointment";
      let duration = 0;

      // 👇 CHECK PACKAGE FIRST
      if (booking.packageId) {
        serviceName = booking.packageId.name;
        duration = booking.packageId.duration || 0;
      }
      // 👇 OTHERWISE SERVICE
      else if (booking.serviceIds?.length > 0) {
        serviceName = booking.serviceIds[0].name;
        duration = booking.serviceIds[0].duration || 0;
      }

      const stylistName = booking.stylistIds[0]?.name || "Stylist";

      return {
        _id: booking._id,
        time: booking.timeSlot,
        duration: `${duration}min`,
        client: clientName,
        service: serviceName,
        stylist: `with ${stylistName}`,
        status: booking.status
      };
    });

    res.status(200).json({
      success: true,
      data: formattedAppointments
    });

  } catch (error) {
    console.error("Today Appointments Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

exports.getAllServices = async (req, res) => {
  try {
    checkAdmin(req); // your existing function

    const services = await Service.find().sort({ createdAt: -1 });

    const formattedServices = services.map(service => ({
      id: service._id,
      name: service.name,
      category: service.category,
      price: service.price,
      duration: service.duration,
      active: service.active
    }));

    res.status(200).json({
      success: true,
      data: formattedServices
    });

  } catch (error) {
    console.error("Get Services Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};


// PATCH /api/admin/services/:id/status
exports.updateServiceStatus = async (req, res) => {
  try {
    checkAdmin(req);

    const { id } = req.params;
    const { active } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Service ID is required"
      });
    }

    const updatedService = await Service.findByIdAndUpdate(
      id,
      { active },
      { new: true }
    );

    if (!updatedService) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.status(200).json({
      success: true,
      data: updatedService
    });

  } catch (error) {
    console.error("Update Service Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};


exports.getAppointmentsByDate = async (req, res) => {
  try {
    checkAdmin(req);

    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required"
      });
    }

    const selectedDate = new Date(date);

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Booking.find({
      date: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate("userId", "firstname lastname")
      .populate("serviceIds", "name duration")
      .populate("packageId", "name duration") // ✅ PACKAGE
      .populate("stylistIds", "name")
      .sort({ timeSlot: 1 });

    const formatted = appointments.map((booking) => {
      const isPackageBooking = booking.packageId && booking.packageId.name;

      return {
        id: booking._id,
        time: booking.timeSlot,

        duration: isPackageBooking
          ? booking.packageId.duration
          : booking.serviceIds[0]?.duration || 0,

        client: booking.userId
          ? `${booking.userId.firstname} ${booking.userId.lastname}`
          : "N/A",

        service: isPackageBooking
          ? booking.packageId.name               // ✅ PACKAGE NAME
          : booking.serviceIds[0]?.name || "Service",

        stylist: booking.stylistIds[0]?.name || "Stylist",

        status: booking.status,

        bookingType: isPackageBooking ? "package" : "service" // 🔥 optional but useful
      };
    });

    res.json({
      success: true,
      data: formatted
    });

  } catch (error) {
    console.error("Filter Date Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
