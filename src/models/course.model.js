import mongoose from "mongoose";

const CourseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, default: 0 },
        image: { type: String, required: true },
        ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "Owner" },
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

CourseSchema.virtual("videos", {
    ref: "CourseVideo",
    localField: "_id",
    foreignField: "courseId",
});

export default mongoose.models.Course || mongoose.model("Course", CourseSchema);
