import Place from "@/models/Place";

export async function getAccountDashboard(user) {
  const places = await Place.find({
    $or: [
      { "subplaces.createdBy": user.id },
      { "subplaces.favourites.user": user.id },
      { "subplaces.visits.user": user.id },
      { "subplaces.ratings.user": user.id },
      { "subplaces.comments.user": user.id },
    ],
  }).lean();

  const recommendations = [];
  const savedPlaces = [];
  const visitedPlaces = [];
  const ratings = [];
  const comments = [];

  for (const place of places) {
    for (const sub of place.subplaces || []) {
      if (sub.createdBy && String(sub.createdBy) === String(user.id)) {
        recommendations.push({
          place: place.name,
          placeSlug: place.slug,
          subplaceId: sub._id,
          name: sub.name,
          status: sub.status,
        });
      }

      if (sub.favourites?.some((f) => String(f.user) === String(user.id))) {
        savedPlaces.push({
          place: place.name,
          placeSlug: place.slug,
          subplaceId: sub._id,
          name: sub.name,
          image: sub.image,
          avgRating: sub.avgRating,
        });
      }

      if (sub.visits?.some((v) => String(v.user) === String(user.id))) {
        visitedPlaces.push({
          place: place.name,
          placeSlug: place.slug,
          subplaceId: sub._id,
          name: sub.name,
          image: sub.image,
        });
      }

      const rating = sub.ratings?.find(
        (r) => String(r.user) === String(user.id),
      );
      if (rating) {
        ratings.push({
          place: place.name,
          placeSlug: place.slug,
          subplaceId: sub._id,
          name: sub.name,
          stars: rating.stars,
        });
      }

      for (const comment of sub.comments || []) {
        if (String(comment.user) === String(user.id)) {
          comments.push({
            place: place.name,
            placeSlug: place.slug,
            subplaceId: sub._id,
            name: sub.name,
            text: comment.text,
            createdAt: comment.createdAt,
          });
        }
      }
    }
  }

  return {
    activity: {
      saved: savedPlaces.length,
      visited: visitedPlaces.length,
      ratings: ratings.length,
      recommendations: recommendations.length,
      comments: comments.length,
    },
    recommendations,
    savedPlaces,
    visitedPlaces,
    ratings,
    comments,
  };
}
