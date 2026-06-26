import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const { connectDB } = await import("../lib/db.js");
const { default: Place } = await import("../models/Place.js");

await connectDB();

const places = await Place.find();

for (const place of places) {
  let changed = false;

  if (place.image) {
    const optimized = place.image.replace(
      "/image/upload/",
      "/image/upload/f_auto,q_auto/",
    );

    if (optimized !== place.image) {
      place.image = optimized;
      changed = true;
      console.log(`✓ ${place.slug}`);
    }
  }

  for (const sub of place.subplaces) {
    if (sub.image) {
      const optimized = sub.image.replace(
        "/image/upload/",
        "/image/upload/f_auto,q_auto/",
      );

      if (optimized !== sub.image) {
        sub.image = optimized;
        changed = true;
        console.log(`   ↳ ${sub.name}`);
      }
    }
  }

  if (changed) {
    await place.save();
  }
}

console.log("Done!");
process.exit();
