import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
    {
        clientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Client",
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "completed", "canceled"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
