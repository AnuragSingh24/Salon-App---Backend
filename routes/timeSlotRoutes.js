const express = require("express");
const router = express.Router();
const { createTimeSlots , getTimeSlots , toggleAvailability , deleteTimeSlot , getSlotsByDay} = require("../controllers/timeController");

router.post("/admin", createTimeSlots);
router.get("/admin", getTimeSlots);
router.patch("/admin/:id/toggle", toggleAvailability);
router.delete("/admin/:id", deleteTimeSlot);
router.get("/getTime", getSlotsByDay);

module.exports = router;
