import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    email: { type: String },
    phoneNumber: { type: String },
    linkedId: { type: mongoose.Schema.Types.ObjectId, ref: "Contact" },
    linkPrecedence: {
      type: String,
      enum: ["primary", "secondary"],
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Contact", contactSchema);