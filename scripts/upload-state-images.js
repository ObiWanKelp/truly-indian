import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

const { connectDB } = await import("../lib/db.js");
const { default: Place } = await import("../models/Place.js");

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadAll() {
  await connectDB();

  const folder = path.join(process.cwd(), "state-images");

  const files = fs.readdirSync(folder);

  for (const file of files) {
    const slug = path.parse(file).name;

    console.log(`Uploading ${slug}...`);

    const upload = await cloudinary.uploader.upload(path.join(folder, file), {
      folder: "states",
      public_id: slug,
      overwrite: true,
    });

    const result = await Place.updateOne(
      { slug },
      {
        $set: {
          image: upload.secure_url,
        },
      },
    );

    if (result.matchedCount === 0) {
      console.log(`❌ No MongoDB document found for ${slug}`);
    } else {
      console.log(`✅ Updated ${slug}`);
    }
  }

  console.log("\n🎉 Finished!");
}

uploadAll()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
