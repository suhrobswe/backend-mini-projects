import mongoose from "mongoose";

const CourseVideoSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        video: { type: String, required: true },
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default mongoose.models.CourseVideo ||
    mongoose.model("CourseVideo", CourseVideoSchema);
