import { redirect } from "next/navigation";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Place from "@/models/Place";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ApproveButton from "./ApproveButton";
import RejectButton from "./RejectButton";
import ApproveAttractionButton from "./ApproveAttractionButton";
import RejectAttractionButton from "./RejectAttractionButton";
import styles from "./page.module.css";

export const metadata = { title: "Admin Panel — Truly Indian" };
export const revalidate = 0; // always fresh

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");

  await connectDB();

  const raw = await Place.find({ status: "approved" }).lean();

  const groups = raw
    .map((place) => {
      const pendingSubplaces = (place.subplaces || [])
        .filter((sub) => sub.status === "pending")
        .map((sub) => ({
          type: "subplace",
          _id: sub._id.toString(),
          placeId: place._id.toString(),
          stateName: place.name,
          name: sub.name,
          image: sub.image,
          description: sub.description,
        }));

      const pendingAttractions = (place.subplaces || [])
        .filter((sub) => sub.status === "approved")
        .flatMap((sub) =>
          (sub.attractions || [])
            .filter((attr) => attr.status === "pending")
            .map((attr) => ({
              type: "attraction",
              _id: attr._id.toString(),
              placeId: place._id.toString(),
              subplaceId: sub._id.toString(),
              stateName: place.name,
              subplaceName: sub.name,
              name: attr.name,
              image: attr.image,
              description: attr.description,
            })),
        );

      return {
        stateName: place.name,
        items: [...pendingSubplaces, ...pendingAttractions],
      };
    })
    .filter((group) => group.items.length > 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Admin Panel</h1>
        <div className={styles.meta}>
          <span className={styles.badge}>Admin only</span>
          <span className={styles.count}>
            {groups.reduce((sum, g) => sum + g.items.length, 0)} pending item
            {groups.reduce((sum, g) => sum + g.items.length, 0) !== 1
              ? "s"
              : ""}
          </span>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="empty-state">
          <p>Everything has been reviewed! 🎉</p>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.stateName} className={styles.stateGroup}>
            <h2 className={styles.stateGroupTitle}>{group.stateName}</h2>
            <div className="grid-cards">
              {group.items.map((item) => (
                <article key={item._id} className={styles.card}>
                  <div className={styles.imageWrap}>
                    {item.image && !item.image.includes("google.com") ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.image}
                      />
                    ) : (
                      <div className={styles.placeholder}>
                        {item.type === "subplace" ? "🗺️" : "📍"}
                      </div>
                    )}
                  </div>

                  <div className={styles.body}>
                    <h3 className={styles.placeName}>{item.name}</h3>
                    {item.type === "subplace" ? (
                      <span className={styles.slug}>
                        City/Area · {item.stateName}
                      </span>
                    ) : (
                      <span className={styles.slug}>
                        Place to Visit · {item.subplaceName} · {item.stateName}
                      </span>
                    )}
                    {item.description && (
                      <p className={styles.desc}>{item.description}</p>
                    )}
                  </div>

                  <div className={styles.actions}>
                    {item.type === "subplace" ? (
                      <>
                        <ApproveButton
                          placeId={item.placeId}
                          subplaceId={item._id}
                        />
                        <RejectButton
                          placeId={item.placeId}
                          subplaceId={item._id}
                        />
                      </>
                    ) : (
                      <>
                        <ApproveAttractionButton
                          placeId={item.placeId}
                          subplaceId={item.subplaceId}
                          attractionId={item._id}
                        />
                        <RejectAttractionButton
                          placeId={item.placeId}
                          subplaceId={item.subplaceId}
                          attractionId={item._id}
                        />
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
