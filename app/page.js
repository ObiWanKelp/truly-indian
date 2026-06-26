import Link from "next/link";
import { connectDB } from "@/lib/db";
import Place from "@/models/Place";
import PlaceSearch from "@/components/PlaceSearch";
import styles from "./page.module.css";

export const revalidate = 60;

export default async function HomePage() {
  await connectDB();

  const raw = await Place.find({ status: "approved" })
    .select("name slug image description subplaces")
    .sort({ name: 1 }) // A → Z
    .lean();

  const places = raw.map((p) => ({
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    image: p.image || null,
    description: p.description || null,
    subplaces: (p.subplaces || [])
      .filter((s) => s.status === "approved")
      .map((s) => ({
        _id: s._id?.toString() || s.name,
        name: s.name,
        description: s.description || null,
      })),
  }));

  return (
    <>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}>Discover India</span>

          <h1 className={styles.heroTitle}>
            Every corner of India tells a <em>story</em>
          </h1>

          <p className={styles.heroSub}>
            A community-driven guide to India's most remarkable places — curated
            by travellers, approved by locals.
          </p>

          <div className={styles.heroCta}>
            <Link href="#places" className="btn btn-primary">
              Explore Places
            </Link>
          </div>
        </div>
      </section>

      {/* Carousel + Search + Grid */}
      <PlaceSearch places={places} />
    </>
  );
}
