// models/Place.js
import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true },
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

const visitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

const favouriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

const subPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    image: String,
    description: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    ratings: [ratingSchema],
    avgRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },

    comments: [commentSchema],
    visits: [visitSchema],
    favourites: [favouriteSchema],
  },
  { timestamps: true },
);

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    image: String,
    description: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    subplaces: [subPlaceSchema],
  },
  { timestamps: true },
);

// Re-derive avgRating/totalRatings for a subplace after its ratings array changes.
placeSchema.methods.recomputeSubplaceRating = function (subplace) {
  const total = subplace.ratings.reduce((sum, r) => sum + r.stars, 0);
  subplace.totalRatings = subplace.ratings.length;
  subplace.avgRating = subplace.totalRatings
    ? total / subplace.totalRatings
    : 0;
};

export default mongoose.models.Place || mongoose.model("Place", placeSchema);
