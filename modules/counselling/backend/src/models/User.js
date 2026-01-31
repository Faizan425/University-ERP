const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // ============================================
    // 1. AUTHENTICATION & IDENTITY
    // ============================================
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // Ensures data cleanliness (from ACMS)
      trim: true,      // Removes accidental spaces
    },
    password: {
      type: String,
      required: true,
      minlength: 8,    // Security best practice
    },
    role: {
      type: String,
      enum: ["student", "counsellor", "admin"], // Superset of all roles
      required: true,
    },

    // ============================================
    // 2. PERSONAL DETAILS (From ACMS)
    // ============================================
    firstName: {
      type: String,
      required: true, 
    },
    lastName: {
      type: String,
      required: true,
    },

    // ============================================
    // 3. ACADEMIC DETAILS
    // ============================================
    enrollmentNo: {
      type: String,
      sparse: true, // Allows multiple users to have 'null' enrollment (e.g. admins)
    },
    department: String,
    semester: Number,

    // ============================================
    // 4. RELATIONS
    // ============================================
    // Link to a superior (from ACMS)
    counsellorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    
    // Link to extended profile (Kept from Schema A for compatibility)
    // Note: We updated the ref to 'StudentProfile' to match your new unified model
    student_profile: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'StudentProfile',
        default: null
    }
  },
  {
    timestamps: true, // Automatically creates 'createdAt' and 'updatedAt'
  }
);

// ============================================
// 5. HELPER METHODS (Critical for Login)
// ============================================
// This allows user.comparePassword(password) in your login controller
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if model exists before compiling to prevent "OverwriteModelError"
module.exports = mongoose.models.User || mongoose.model("User", userSchema);