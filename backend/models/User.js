import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  bio: { type: String, default: '' },
  isBlocked: { type: Boolean, default: false },
  skillsOffered: [{
    skillName: { type: String, required: true },
    proficiency: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' }
  }],
  skillsNeeded: [{ type: String }],
}, { timestamps: true });

export default mongoose.model('User', userSchema);
