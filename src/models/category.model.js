import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        image: { type: String, required: true, unique: true },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

CategorySchema.virtual("courses", {
    ref: "Course",
    localField: "_id",
    foreignField: "categoryId",
});

export default mongoose.models.Category ||
    mongoose.model("Category", CategorySchema);
