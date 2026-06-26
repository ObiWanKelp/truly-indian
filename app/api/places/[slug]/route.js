// app/api/places/[slug]/route.js
import { connectDB } from "@/lib/db";
import Place from "@/models/Place";

/* GET /api/places/:slug -> single place, only approved subplaces shown publicly */
export async function GET(req, { params }) {
  await connectDB();

  const place = await Place.findOne({
    slug: params.slug,
    status: "approved",
  }).lean();
  if (!place) {
    return Response.json({ message: "Place not found" }, { status: 404 });
  }

  place.subplaces = (place.subplaces || []).filter(
    (s) => s.status === "approved",
  );

  return Response.json(place);
}
