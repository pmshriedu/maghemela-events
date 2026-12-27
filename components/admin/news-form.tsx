"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import type { News } from "@prisma/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent } from "@/components/ui/card"
import { ExternalLink, Link2, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { normalizeNewsLink } from "@/lib/news-utils"

const newsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  link: z
    .string()
    .trim()
    .refine(
      (val) => !val || Boolean(normalizeNewsLink(val)),
      "Enter a valid URL starting with https:// or http://"
    )
    .optional(),
  eventDate: z.string().optional(),
})

type NewsFormValues = z.infer<typeof newsSchema>

export function NewsForm({ news }: { news?: News }) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<NewsFormValues>({
    resolver: zodResolver(newsSchema),
    defaultValues: news
      ? {
          title: news.title,
          content: news.content,
          link: news.link ?? "",
          eventDate: news.eventDate ? format(new Date(news.eventDate), "yyyy-MM-dd") : "",
        }
      : {
          title: "",
          content: "",
          link: "",
          eventDate: "",
        },
  })

  const watchedLink = watch("link")
  const previewUrl = normalizeNewsLink(watchedLink)

  const onSubmit = async (data: NewsFormValues) => {
    setIsLoading(true)
    try {
      const url = news ? `/api/admin/news/${news.id}` : "/api/admin/news"
      const method = news ? "PUT" : "POST"

      const payload = {
        ...data,
        link: normalizeNewsLink(data.link),
        eventDate: data.eventDate ? new Date(data.eventDate).toISOString() : null,
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error("Failed to save news")

      toast({
        title: "Success",
        description: news ? "News updated successfully" : "News created successfully",
      })

      router.push("/admin/news")
      router.refresh()
    } catch {
      toast({
        title: "Error",
        description: "Failed to save news",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} placeholder="Enter news title" />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="eventDate">Event Date (Optional)</Label>
              <Input id="eventDate" type="date" {...register("eventDate")} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="link" className="inline-flex items-center gap-1.5">
                  <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>External Link / Video URL (Optional)</span>
                </Label>
                {previewUrl && (
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 underline"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <Input
                id="link"
                type="url"
                {...register("link")}
                placeholder="https://www.facebook.com/..."
              />
              {errors.link && <p className="text-sm text-destructive">{errors.link.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content / Description</Label>
            <Textarea id="content" {...register("content")} placeholder="Write your news content here..." rows={10} />
            {errors.content && <p className="text-sm text-destructive">{errors.content.message}</p>}
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {news ? "Update News" : "Create News"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
