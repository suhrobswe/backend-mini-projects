import mongoose from "mongoose";

const OwnerCourseSchema = new mongoose.Schema(
    {
        email: { type: String, unique: true, required: true },
        phoneNumber: { type: String, unique: true, required: true },
        fullName: { type: String, required: true },
        isActive: { type: Boolean, default: true },
        hashedPassword: { type: String },
        wallet: { type: Number, default: 0 },
        description: { type: String, required: true },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
        collection: "ownercourses",
    }
);

OwnerCourseSchema.virtual("courses", {
    ref: "Course",
    localField: "_id",
    foreignField: "ownerId",
});

const Owner =
    mongoose.models.Owner || mongoose.model("Owner", OwnerCourseSchema);

export default Owner;
