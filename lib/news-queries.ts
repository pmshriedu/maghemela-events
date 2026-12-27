import { prisma } from "@/lib/prisma";

export interface NewsRecord {
  id: string;
  title: string;
  content: string;
  link: string | null;
  eventDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Fetches news sorted newest-first, resilient against stale dev-server PrismaClient caches
 * missing newly added columns such as `link`.
 */
export async function getAllNews(take?: number): Promise<NewsRecord[]> {
  const rows = await prisma.news.findMany({
    ...(take ? { take } : {}),
    orderBy: { createdAt: "desc" },
  });

  if (rows.length > 0 && !("link" in rows[0])) {
    const rawRows = take
      ? await prisma.$queryRaw<NewsRecord[]>`
          SELECT "id", "title", "content", "link", "eventDate", "createdAt", "updatedAt"
          FROM "News"
          ORDER BY "createdAt" DESC
          LIMIT ${take}
        `
      : await prisma.$queryRaw<NewsRecord[]>`
          SELECT "id", "title", "content", "link", "eventDate", "createdAt", "updatedAt"
          FROM "News"
          ORDER BY "createdAt" DESC
        `;
    return rawRows;
  }

  return rows as NewsRecord[];
}

export async function getNewsById(id: string): Promise<NewsRecord | null> {
  const row = await prisma.news.findUnique({ where: { id } });
  if (!row) return null;

  if (!("link" in row)) {
    const rawRows = await prisma.$queryRaw<NewsRecord[]>`
      SELECT "id", "title", "content", "link", "eventDate", "createdAt", "updatedAt"
      FROM "News"
      WHERE "id" = ${id}
      LIMIT 1
    `;
    return rawRows[0] ?? null;
  }

  return row as NewsRecord;
}
