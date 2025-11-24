import mongoose from "mongoose";

const ClientSchema = new mongoose.Schema(
    {
        email: { type: String, required: true, unique: true },
        hashedPassword: { type: String },
        isPasswordSet: { type: Boolean, default: false },
        fullName: { type: String },
        phoneNumber: { type: String },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

ClientSchema.virtual("orders", {
    ref: "Order",
    localField: "_id",
    foreignField: "clientId",
});

export default mongoose.models.Client || mongoose.model("Client", ClientSchema);
