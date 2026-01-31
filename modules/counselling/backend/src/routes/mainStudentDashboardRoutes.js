const express = require("express");
const router = express.Router();
const path = require("path");

router.get("/", (req, res) => {
    // We use path.join to safely go up from 'modules' to the root/frontend folder
    // Adjust the number of '../' depending on exactly where this file is saved
    // Assuming file is in: University-ERP/modules/
    // And HTML is in:      University-ERP/frontend/
    
    res.sendFile(path.join(__dirname, "../../../../modules/mainStudentDashboard.html"));
});

module.exports = router;