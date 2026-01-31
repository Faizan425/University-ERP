const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    // =========================================================
    // 1. LINK TO USER (The Bridge)
    // =========================================================
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One user = One profile
    },
    
    // =========================================================
    // 2. PERSONAL DETAILS (From Legacy 'basic_info')
    // =========================================================
    // Note: 'Name' is removed because it lives in the User model now.
    gender: { 
        type: String, 
        enum: ['Male', 'Female', 'Other'],
        default: 'Male'
    },
    mothers_name: { type: String, default: "" },
    fathers_name: { type: String, default: "" },
    
    resumeLink: { type: String, default: "" }, // Unified name

    // =========================================================
    // 3. ACADEMIC DETAILS (Merged ACMS + Legacy)
    // =========================================================
    
    // A. The ACMS Style Attendance (Required for unified dashboard)
    attendance: {
      totalClasses: { type: Number, default: 0 },
      classesAttended: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 },
      lastUpdated: Date,
    },

    // B. The Legacy 'Grades' & CGPA
    // ACMS uses 'marks', Placement uses 'grades'. We can support both structure or alias them.
    // Here we use the Placement structure but allow ACMS to read it.
    cgpa: { type: Number, default: 0.0 }, // Flattened from 'current_cgpa'
    
    activeBacklogs: { type: Number, default: 0 }, // Flattened from 'standing_arrears'
    historyOfArrears: { type: Boolean, default: false },

    // Detailed marks history (Flexible to store Semester results)
    academicHistory: [{
        semester: Number,
        gpa: Number,
        subjects: [{
            name: String,
            code: String,
            grade: String, // 'A', 'B', etc.
            marks: Number
        }]
    }],

    // =========================================================
    // 4. PLACEMENT DATA (From Legacy 'placement_info')
    // =========================================================
    placementStatus: {
        type: String,
        enum: ["unplaced", "placed", "opted_out"],
        default: "unplaced"
    },
    
    // If placed, store details
    placedCompany: { type: String, default: null }, // Legacy: placed_company
    packageOffered: { type: Number, default: 0 },   // Legacy: current_package (LPA)
    
    // Job Applications Tracking
    appliedCompanies: [{
        companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
        appliedDate: { type: Date, default: Date.now },
        status: { 
            type: String, 
            enum: ['applied', 'shortlisted', 'rejected', 'offered'],
            default: 'applied' 
        }
    }]
  },
  {timestamps: true,
    toJSON:{virtuals: true},
    toObject: {virtuals: true}
  }
);

// Virtuals to ensure your OLD code still works without breaking
// If your legacy code asks for 'student.placement_info.current_package', this catches it.
studentProfileSchema.virtual('placement_info').get(function() {
  return {
    is_placed: this.placementStatus === 'placed',
    placed_company: this.placedCompany,
    current_package: this.packageOffered
  };
});

studentProfileSchema.virtual('basic_info').get(function() {
  return {
    resume_link: this.resumeLink,
    gender: this.gender,
    mothers_name: this.mothers_name
  };
});

module.exports = mongoose.models.StudentProfile || mongoose.model("StudentProfile", studentProfileSchema);