"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Star,
  Quote,
  User,
  Phone,
  Mail,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
} from "lucide-react";
import { toast } from "sonner";
import useEmblaCarousel from "embla-carousel-react";
import {
  SuccessDialog,
  SuccessDialogContent,
  SuccessDialogHeader,
  SuccessDialogTitle,
  SuccessDialogDescription,
} from "@/components/ui/success-dialog";

interface Review {
  id: string;
  name?: string;
  star: number;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    dragFree: true,
    breakpoints: {
      "(min-width: 768px)": { slidesToScroll: 2 },
      "(min-width: 1024px)": { slidesToScroll: 3 },
    },
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    star: 5,
    email: "",
    phone: "",
    message: "",
  });

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setPrevBtnDisabled(!emblaApi.canScrollPrev());
      setNextBtnDisabled(!emblaApi.canScrollNext());
    };
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const fetchReviews = async () => {
    try {
      const response = await fetch("/api/reviews");
      if (response.ok) {
        const data = await response.json();
        setReviews(data.slice(0, 12));
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowSuccessDialog(true);
        setFormData({ name: "", star: 5, email: "", phone: "", message: "" });
        setShowForm(false);
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to submit review");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );

  const renderInteractiveStars = (
    currentRating: number,
    onRatingChange: (rating: number) => void
  ) => (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 5 }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onRatingChange(i + 1)}
          aria-label={`Rate ${i + 1} stars`}
          className="p-0.5 touch-manipulation"
        >
          <Star
            className={`h-6 w-6 transition-colors ${
              i < currentRating
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/35 hover:text-amber-300"
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-semibold text-muted-foreground">
        {currentRating}/5
      </span>
    </div>
  );

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <section className="overflow-x-hidden py-14 sm:py-18 md:py-22 bg-gradient-to-b from-amber-50/75 via-orange-50/35 to-background dark:from-amber-950/20 dark:via-background dark:to-background border-t border-border/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide mb-3">
            <Quote className="h-3.5 w-3.5" />
            <span>Visitor Stories &amp; Feedback</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-playfair tracking-tight text-foreground mb-3">
            Testimonials
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Hear from our valued visitors who experienced the celebration of
            Maghey Sankranti Mela
          </p>
        </div>

        {/* Testimonials Carousel */}
        {reviews.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8 sm:p-10 max-w-md mx-auto">
              <Quote className="h-12 w-12 text-amber-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold font-playfair text-foreground mb-2">
                No Reviews Yet
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Be the first to share your experience at Maghey Sankranti Mela!
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {reviews.length > 1 && (
              <div className="flex justify-center sm:justify-end gap-2.5 mb-5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={scrollPrev}
                  disabled={prevBtnDisabled}
                  aria-label="Previous testimonials"
                  className="rounded-full h-10 w-10 shadow-xs bg-card"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={scrollNext}
                  disabled={nextBtnDisabled}
                  aria-label="Next testimonials"
                  className="rounded-full h-10 w-10 shadow-xs bg-card"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="overflow-hidden -mx-2" ref={emblaRef}>
              <div className="flex">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="flex-none w-full md:w-1/2 lg:w-1/3 px-2"
                  >
                    <Card className="rounded-2xl bg-card border border-border/80 hover:border-amber-500/40 hover:shadow-xl transition-all duration-300 h-full p-0">
                      <CardContent className="p-5 sm:p-6 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full shrink-0 shadow-xs">
                              <User className="h-5 w-5 text-white" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-sm sm:text-base text-foreground truncate">
                                {review.name || "Visitor"}
                              </h4>
                              <p className="text-[11px] text-muted-foreground">
                                {formatDate(review.createdAt)}
                              </p>
                            </div>
                          </div>
                          {renderStars(review.star)}
                        </div>

                        <blockquote className="text-xs sm:text-sm text-foreground/85 leading-relaxed line-clamp-4">
                          &ldquo;{review.message}&rdquo;
                        </blockquote>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Add Review CTA */}
        <div className="text-center mt-8 sm:mt-10">
          {!showForm && (
            <Button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-full px-7 min-h-[44px] bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all gap-2"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Share Your Experience</span>
            </Button>
          )}
        </div>

        {/* Review Submission Form */}
        {showForm && (
          <Card className="max-w-2xl mx-auto mt-8 rounded-2xl border-border shadow-lg">
            <CardContent className="p-5 sm:p-7">
              <h3 className="text-xl font-bold font-playfair text-foreground mb-5">
                Share Your Festival Experience
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Your Rating</Label>
                  <div className="mt-2">
                    {renderInteractiveStars(formData.star, (rating) =>
                      setFormData({ ...formData, star: rating })
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="name">
                    Your Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative mt-1.5">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                      placeholder="Your full name"
                      className="pl-10 min-h-[44px] rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative mt-1.5">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                        placeholder="your@email.com"
                        className="pl-10 min-h-[44px] rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone">
                      Phone <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative mt-1.5">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        required
                        placeholder="+91 XXXXX XXXXX"
                        className="pl-10 min-h-[44px] rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="message">
                    Your Testimonial <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    required
                    rows={4}
                    placeholder="Share your experience with us..."
                    className="mt-1.5 rounded-xl"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Review"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="min-h-[44px] px-6 rounded-xl"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Success Dialog */}
        <SuccessDialog
          open={showSuccessDialog}
          onOpenChange={setShowSuccessDialog}
        >
          <SuccessDialogContent className="max-w-md rounded-2xl">
            <SuccessDialogHeader>
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                  <CheckCircle className="h-8 w-8 text-emerald-600" />
                </div>
                <SuccessDialogTitle className="text-xl font-bold text-foreground mb-2">
                  Thank You for Your Review!
                </SuccessDialogTitle>
                <SuccessDialogDescription className="text-muted-foreground text-center">
                  Your testimonial has been submitted successfully. We will
                  review it and showcase your experience soon. Your feedback
                  helps us make the Maghey Sankranti Mela even better!
                </SuccessDialogDescription>
              </div>
            </SuccessDialogHeader>
          </SuccessDialogContent>
        </SuccessDialog>
      </div>
    </section>
  );
}
