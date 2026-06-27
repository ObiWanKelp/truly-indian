import { redirect } from "next/navigation";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Place from "@/models/Place";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ApproveButton from "./ApproveButton";
import RejectButton from "./RejectButton";
import styles from "./page.module.css";

export const metadata = { title: "Admin Panel — Truly Indian" };
export const revalidate = 0; // always fresh

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");

  await connectDB();

  const raw = await Place.find({ status: "approved" }).lean();

  const places = raw.flatMap((place) =>
    (place.subplaces || [])
      .filter((sub) => sub.status === "pending")
      .map((sub) => ({
        _id: sub._id.toString(),
        placeId: place._id.toString(),
        stateName: place.name,
        name: sub.name,
        image: sub.image,
        description: sub.description,
      })),
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Admin Panel</h1>
        <div className={styles.meta}>
          <span className={styles.badge}>Admin only</span>
          <span className={styles.count}>
            {places.length} pending submission{places.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {places.length === 0 ? (
        <div className="empty-state">
          <p>No pending submissions. All caught up! 🎉</p>
        </div>
      ) : (
        <div className="grid-cards">
          {places.map((place) => (
            <article key={place._id} className={styles.card}>
              <div className={styles.imageWrap}>
                {place.image && !place.image.includes("google.com") ? (
                  <Image
                    src={place.image}
                    alt={place.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={styles.image}
                  />
                ) : (
                  <div className={styles.placeholder}>🗺️</div>
                )}
              </div>

              <div className={styles.body}>
                <h3 className={styles.placeName}>{place.name}</h3>
                <span className={styles.slug}>State: {place.stateName}</span>
                {place.description && (
                  <p className={styles.desc}>{place.description}</p>
                )}
              </div>

              <div className={styles.actions}>
                <ApproveButton placeId={place.placeId} subplaceId={place._id} />
                <RejectButton placeId={place.placeId} subplaceId={place._id} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
