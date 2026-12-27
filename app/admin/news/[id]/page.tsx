import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getNewsById } from "@/lib/news-queries";
import { NewsForm } from "@/components/admin/news-form";

export default async function EditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  if (!session) {
    redirect("/admin/login");
  }

  const news = await getNewsById(id);

  if (!news) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit News Article</h1>
        <p className="text-muted-foreground">Update your news article</p>
      </div>

      <NewsForm news={news} />
    </div>
  );
}
