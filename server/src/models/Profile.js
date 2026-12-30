import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    skills: [String],
    education: [{ _id: false, degree: String, institution: String, year: String }],
    projects: [{ _id: false, title: String, description: String }],
    experience: [{ _id: false, title: String, company: String, duration: String, description: String }],
    interests: [String],
    targetRole: { type: String, default: null, index: true },
    // skills + finished roadmap steps + implied skills. Kept ready so that
    // scoring and analytics never need to repeat that logic.
    matchSkills: [String],
    // true only for the made-up profiles from "npm run seed:demo".
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

profileSchema.methods.toPublic = function toPublic() {
  const { skills, education, projects, experience, interests, targetRole, updatedAt } = this.toObject();
  return { skills, education, projects, experience, interests, targetRole, updatedAt };
};

export const Profile = mongoose.model('Profile', profileSchema);
