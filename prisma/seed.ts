import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { ALL_ACCOMMODATIONS } from "../lib/homestays-data";

// Initialize Prisma client with adapter for v7
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting to seed database...");

  // Seed admin user only if none exists yet
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash("admin123", 12);
    const admin = await prisma.user.upsert({
      where: { email: "admin@culturalevent.com" },
      update: {},
      create: {
        id: "admin-user",
        email: "admin@culturalevent.com",
        password: hashedPassword,
        role: "ADMIN",
      },
    });
    console.log("👤 Created admin user:", admin.email);
  } else {
    console.log(`👤 Preserving existing ${userCount} user(s).`);
  }

  // Seed sample blogs only on an empty blogs table so live CMS content stays untouched
  const blogCount = await prisma.blog.count();
  if (blogCount === 0) {
    await prisma.blog.upsert({
      where: { slug: "welcome-to-our-cultural-center" },
      update: {},
      create: {
        id: "blog-1",
        title: "Welcome to Our Cultural Center",
        slug: "welcome-to-our-cultural-center",
        content:
          "Welcome to our cultural center! We are excited to share our rich heritage and upcoming events with you. Stay tuned for amazing cultural experiences.",
        coverImage: "/images/sample-blog-1.jpg",
        updatedAt: new Date(),
      },
    });

    await prisma.blog.upsert({
      where: { slug: "traditional-arts-workshop" },
      update: {},
      create: {
        id: "blog-2",
        title: "Traditional Arts Workshop",
        slug: "traditional-arts-workshop",
        content:
          "Join us for an immersive traditional arts workshop where you can learn ancient techniques and create beautiful crafts. This hands-on experience is perfect for all skill levels.",
        coverImage: "/images/sample-blog-2.jpg",
        updatedAt: new Date(),
      },
    });
    console.log("📝 Created initial sample blogs.");
  } else {
    console.log(`📝 Preserving existing ${blogCount} blog post(s).`);
  }

  // Seed sample news only on an empty news table so live CMS notices stay untouched
  const newsCount = await prisma.news.count();
  if (newsCount === 0) {
    await prisma.news.upsert({
      where: { id: "1" },
      update: {},
      create: {
        id: "1",
        title: "Maghey Sankranti Mela 2027",
        content:
          "We are thrilled to announce Maghey Sankranti Mela 2027 from 15–21 January at Jorethang Nayabazar! Join us for cultural programs, concerts, and heritage festivities.",
        eventDate: new Date("2027-01-15"),
        updatedAt: new Date(),
      },
    });
    console.log("📰 Created initial sample news.");
  } else {
    console.log(`📰 Preserving existing ${newsCount} news item(s).`);
  }

  // Seed deduplicated homestays & hotels (idempotent upsert by unique slug)
  for (let i = 0; i < ALL_ACCOMMODATIONS.length; i++) {
    const item = ALL_ACCOMMODATIONS[i];
    await prisma.accommodation.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        type: item.type,
        address: item.address,
        area: item.area ?? null,
        rooms: item.rooms,
        roomCount: item.roomCount,
        contactName: item.contactName ?? null,
        contact: item.contact,
        amenities: item.amenities,
        description: item.description,
        remarks: item.remarks ?? null,
        highlights: item.highlights ?? [],
        stayGuidance: item.stayGuidance ?? null,
        sortOrder: i + 1,
      },
      create: {
        slug: item.slug,
        name: item.name,
        type: item.type,
        address: item.address,
        area: item.area ?? null,
        rooms: item.rooms,
        roomCount: item.roomCount,
        contactName: item.contactName ?? null,
        contact: item.contact,
        amenities: item.amenities,
        description: item.description,
        remarks: item.remarks ?? null,
        highlights: item.highlights ?? [],
        stayGuidance: item.stayGuidance ?? null,
        mainImage: item.mainImage ?? null,
        galleryImages: item.galleryImages ?? [],
        sortOrder: i + 1,
      },
    });
  }

  const totalSeededRooms = ALL_ACCOMMODATIONS.reduce(
    (sum, a) => sum + a.roomCount,
    0
  );
  console.log(
    `🏨 Upserted ${ALL_ACCOMMODATIONS.length} accommodations (${totalSeededRooms} total rooms/cottages) with zero duplicates.`
  );

  console.log("✅ Database has been successfully seeded!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
