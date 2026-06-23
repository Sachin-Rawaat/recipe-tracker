import mongoose from "mongoose";

const RecipeSchema = new mongoose.Schema(
  {
    recipeName: {
      type: String,
      required: [true, "Recipe name zaroori hai!"],
    },
    cookingTime: {
      type: Number,
      required: [true, "Cooking time batana zaroori hai!"],
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Recipe || mongoose.model("Recipe", RecipeSchema);