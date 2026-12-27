import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { ALL_ACCOMMODATIONS } from "../lib/homestays-data";
import { INITIAL_FOOTBALL_MATCHES } from "../lib/football-data";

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
          "We are thrilled to announce Maghey Sankranti Mela 2027 from 15–22 January at Jorethang Nayabazar! Join us for cultural programs, concerts, and heritage festivities.",
        eventDate: new Date("2027-01-15"),
        updatedAt: new Date(),
      },
    });
    console.log("📰 Created initial sample news.");
  } else {
    console.log(`📰 Preserving existing ${newsCount} news item(s).`);
  }

  // Ensure the official Namchi Dec 26 Press Conference notice with link exists idempotently
  const pressConfLink =
    "https://www.facebook.com/Sikkimorganic/videos/namchi26-december-press-conference-spearheaded-by-mla-salghari-zoom-and-advisor-/1513971187360334/?mibextid=wwXIfr&rdid=RxJMc3JGPtKpUfoF";
  await prisma.news.upsert({
    where: { id: "press-conference-namchi-dec-26-2026" },
    update: {
      link: pressConfLink,
    },
    create: {
      id: "press-conference-namchi-dec-26-2026",
      title: "Press Conference on Maghey Sankranti Mela 2027 — Namchi",
      content:
        "Official press conference held on 26 December at Namchi, spearheaded by Hon’ble MLA of 08 Zoom–Salghari Constituency and Advisor, Shri Madan Cintury, briefing media on preparations, schedules, and arrangements for the 72nd Maghey Sankranti Mela 2027.\n\nWatch the full press conference video using the official link below.",
      link: pressConfLink,
      eventDate: new Date("2026-12-26T00:00:00.000Z"),
      createdAt: new Date("2026-12-26T12:00:00.000Z"),
      updatedAt: new Date(),
    },
  });
  console.log("🎥 Upserted Namchi Dec 26 Press Conference news item with link.");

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

  // Seed 12th CM Gold Cup 2027 football fixtures (preserve any updated live scores/winners)
  for (const m of INITIAL_FOOTBALL_MATCHES) {
    await prisma.footballMatch.upsert({
      where: { id: m.id },
      update: {
        round: m.round,
        roundLabel: m.roundLabel,
        bracket: m.bracket,
        matchNumber: m.matchNumber,
        dateLabel: m.dateLabel,
        timeLabel: m.timeLabel,
        matchDate: new Date(m.matchDate),
        venue: m.venue,
        sourceA: m.sourceA ?? null,
        sourceB: m.sourceB ?? null,
        sortOrder: m.sortOrder,
      },
      create: {
        id: m.id,
        round: m.round,
        roundLabel: m.roundLabel,
        bracket: m.bracket,
        matchNumber: m.matchNumber,
        dateLabel: m.dateLabel,
        timeLabel: m.timeLabel,
        matchDate: new Date(m.matchDate),
        venue: m.venue,
        teamA: m.teamA,
        teamALoc: m.teamALoc ?? null,
        teamB: m.teamB,
        teamBLoc: m.teamBLoc ?? null,
        sourceA: m.sourceA ?? null,
        sourceB: m.sourceB ?? null,
        status: m.status,
        scoreA: m.scoreA,
        scoreB: m.scoreB,
        winnerSlot: m.winnerSlot,
        statusNote: m.statusNote ?? null,
        sortOrder: m.sortOrder,
      },
    });
  }
  console.log(
    `⚽ Upserted ${INITIAL_FOOTBALL_MATCHES.length} 2027 Gold Cup football fixtures.`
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
