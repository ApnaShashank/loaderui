import mongoose from "mongoose";

const LoaderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    html: {
      type: String,
      required: true,
    },
    css: {
      type: String,
      required: false,
    },
    tailwind: {
      type: String,
      required: false,
    },
    react: {
      type: String,
      required: false,
    },
    nextjs: {
      type: String,
      required: false,
    },
    svg: {
      type: String,
      required: false,
    },
    category: {
      type: String,
      required: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // Optional for now, assuming admin adds them initially
    },
  },
  { timestamps: true }
);

delete mongoose.models.Loader;
export default mongoose.model("Loader", LoaderSchema);
