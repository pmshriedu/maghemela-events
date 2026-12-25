"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Building2,
  Home,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "sonner";

export interface AdminAccommodation {
  id: string;
  slug: string;
  name: string;
  type: string;
  address: string;
  area?: string | null;
  rooms: string;
  roomCount: number;
  contactName?: string | null;
  contact: string;
  amenities: string[];
  description: string;
  remarks?: string | null;
  highlights: string[];
  stayGuidance?: string | null;
  mainImage?: string | null;
  galleryImages?: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface AccommodationFormProps {
  accommodation?: AdminAccommodation;
  onSuccessAction: () => void;
  onCancelAction: () => void;
}

const AREA_OPTIONS = [
  "Jorethang",
  "Chakhung",
  "Baiguney",
  "Sisney",
  "Samatar",
  "Zoom",
];

export function AccommodationForm({
  accommodation,
  onSuccessAction,
  onCancelAction,
}: AccommodationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [mainUploading, setMainUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const mainFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: accommodation?.name || "",
    type: accommodation?.type === "homestay" ? "homestay" : "hotel",
    area: accommodation?.area || "Jorethang",
    address: accommodation?.address || "",
    rooms: accommodation?.rooms || "",
    roomCount: accommodation?.roomCount ?? 0,
    contactName: accommodation?.contactName || "",
    contact: accommodation?.contact || "",
    remarks: accommodation?.remarks || "",
    description: accommodation?.description || "",
    stayGuidance: accommodation?.stayGuidance || "",
    amenitiesText: (accommodation?.amenities || []).join(", "),
    highlightsText: (accommodation?.highlights || []).join("\n"),
    mainImage: accommodation?.mainImage || "",
    galleryImages: accommodation?.galleryImages || ([] as string[]),
  });

  const isHomestay = formData.type === "homestay";

  const validateImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error(`${file.name}: Please select a valid image file`);
      return false;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error(`${file.name}: Image must be under 8MB`);
      return false;
    }
    return true;
  };

  const handleMainImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !validateImageFile(file)) return;

    setMainUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setFormData((prev) => ({ ...prev, mainImage: url }));
      toast.success("Main image uploaded to Cloudinary");
    } catch {
      toast.error("Failed to upload main image");
    } finally {
      setMainUploading(false);
      if (mainFileRef.current) mainFileRef.current.value = "";
    }
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter(validateImageFile);
    if (validFiles.length === 0) return;

    setGalleryUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of validFiles) {
        const url = await uploadToCloudinary(file);
        if (url) uploadedUrls.push(url);
      }

      if (uploadedUrls.length > 0) {
        setFormData((prev) => ({
          ...prev,
          galleryImages: Array.from(
            new Set([...prev.galleryImages, ...uploadedUrls])
          ),
        }));
        toast.success(
          `Uploaded ${uploadedUrls.length} gallery image${
            uploadedUrls.length > 1 ? "s" : ""
          } to Cloudinary`
        );
      }
    } catch {
      toast.error("One or more gallery uploads failed");
    } finally {
      setGalleryUploading(false);
      if (galleryFileRef.current) galleryFileRef.current.value = "";
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    if (formData.galleryImages.includes(url)) {
      toast.info("This image URL is already in the gallery");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, url],
    }));
    setGalleryUrlInput("");
  };

  const handleRemoveGalleryImage = (urlToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((u) => u !== urlToRemove),
    }));
  };

  const handlePromoteToMain = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      mainImage: url,
      galleryImages: prev.mainImage
        ? Array.from(
            new Set([
              prev.mainImage,
              ...prev.galleryImages.filter((u) => u !== url),
            ])
          )
        : prev.galleryImages.filter((u) => u !== url),
    }));
    toast.success("Set as main cover image");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = accommodation
        ? `/api/admin/accommodations/${accommodation.id}`
        : "/api/admin/accommodations";
      const method = accommodation ? "PUT" : "POST";

      const amenities = formData.amenitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const highlights = formData.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          area: formData.area,
          address: formData.address,
          rooms: formData.rooms,
          roomCount:
            Number(formData.roomCount) ||
            parseInt(formData.rooms.replace(/\D/g, ""), 10) ||
            0,
          contactName: formData.contactName || null,
          contact: formData.contact,
          remarks: formData.remarks || null,
          description: formData.description,
          stayGuidance: formData.stayGuidance || null,
          amenities,
          highlights,
          mainImage: formData.mainImage.trim() || null,
          galleryImages: formData.galleryImages,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save stay");
      }

      toast.success(
        accommodation
          ? "Stay updated successfully"
          : "New stay created successfully"
      );
      onSuccessAction();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save stay"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto border-amber-200/80 shadow-sm">
      <CardHeader className="border-b border-amber-100 bg-amber-50/40 flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="text-xl font-bold text-gray-900">
            {accommodation ? `Edit: ${accommodation.name}` : "Add Hotel / Homestay"}
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Upload main cover &amp; gallery images via Cloudinary or paste image URLs directly. Leave main image empty to use the icon backdrop fallback.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onCancelAction}>
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back
        </Button>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Core Identity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="stay-name">Property Name *</Label>
              <Input
                id="stay-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g. Anaya Regency (Above SBS)"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(val) =>
                    setFormData({ ...formData, type: val })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hotel">Hotel / Lodge</SelectItem>
                    <SelectItem value="homestay">Homestay</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Locality / Area</Label>
                <Select
                  value={
                    AREA_OPTIONS.includes(formData.area)
                      ? formData.area
                      : "Jorethang"
                  }
                  onValueChange={(val) =>
                    setFormData({ ...formData, area: val })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AREA_OPTIONS.map((area) => (
                      <SelectItem key={area} value={area}>
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="stay-address">Full Address *</Label>
              <Input
                id="stay-address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="e.g. Above SBS, Jorethang"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="stay-rooms">Rooms Label *</Label>
                <Input
                  id="stay-rooms"
                  value={formData.rooms}
                  onChange={(e) => {
                    const val = e.target.value;
                    const parsed = parseInt(val.replace(/\D/g, ""), 10);
                    setFormData({
                      ...formData,
                      rooms: val,
                      roomCount: Number.isNaN(parsed)
                        ? formData.roomCount
                        : parsed,
                    });
                  }}
                  placeholder="e.g. 13 Rooms"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stay-roomCount">Numeric Room Count</Label>
                <Input
                  id="stay-roomCount"
                  type="number"
                  min={0}
                  value={formData.roomCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomCount: parseInt(e.target.value, 10) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="stay-contactName">Manager / Host Name</Label>
                <Input
                  id="stay-contactName"
                  value={formData.contactName}
                  onChange={(e) =>
                    setFormData({ ...formData, contactName: e.target.value })
                  }
                  placeholder="e.g. Roshan Agarwal"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stay-contact">Contact Phone(s)</Label>
                <Input
                  id="stay-contact"
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  placeholder="e.g. 9563910051 / 9242156294"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="stay-remarks">Optional Badge / Remarks</Label>
              <Input
                id="stay-remarks"
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="e.g. Festival Partner Stay / Under Construction"
              />
            </div>
          </div>

          {/* MAIN IMAGE: Upload to Cloudinary OR Image URL + Icon Fallback Preview */}
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/30 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <Label className="text-sm font-semibold">
                  Main Cover Photo (Cloudinary Upload or URL)
                </Label>
                <p className="text-xs text-muted-foreground">
                  If left empty, the stay displays a rich gradient icon backdrop automatically.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={mainFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={mainUploading}
                  onClick={() => mainFileRef.current?.click()}
                  className="bg-white"
                >
                  {mainUploading ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 mr-1.5" />
                  )}
                  Upload Main Photo
                </Button>
                {formData.mainImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFormData({ ...formData, mainImage: "" })}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Use Icon Fallback
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5">
                {formData.mainImage ? (
                  <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-border bg-white shadow-xs">
                    <img
                      src={formData.mainImage}
                      alt={formData.name || "Main preview"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`aspect-[16/10] w-full rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 bg-gradient-to-br ${
                      isHomestay
                        ? "from-emerald-500/15 via-teal-500/10 to-amber-500/15 border-emerald-300 text-emerald-700"
                        : "from-amber-500/15 via-orange-500/12 to-rose-500/12 border-amber-300 text-amber-700"
                    }`}
                  >
                    <div className="h-12 w-12 rounded-2xl bg-white/85 shadow-sm flex items-center justify-center">
                      {isHomestay ? (
                        <Home className="h-6 w-6 text-emerald-600" />
                      ) : (
                        <Building2 className="h-6 w-6 text-amber-600" />
                      )}
                    </div>
                    <span className="text-[11px] font-semibold">
                      Icon Backdrop Fallback Active
                    </span>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 space-y-2">
                <Label htmlFor="main-image-url" className="text-xs font-medium">
                  Or paste Main Image URL directly
                </Label>
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <Input
                    id="main-image-url"
                    value={formData.mainImage}
                    onChange={(e) =>
                      setFormData({ ...formData, mainImage: e.target.value })
                    }
                    placeholder="https://res.cloudinary.com/... or /assets/accomodation/rooms.jpg"
                    className="bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* GALLERY IMAGES: Multiple Cloudinary Upload OR URL List */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <Label className="text-sm font-semibold">
                  Property Gallery Photos ({formData.galleryImages.length})
                </Label>
                <p className="text-xs text-muted-foreground">
                  Upload multiple photos to Cloudinary or add URLs one by one.
                </p>
              </div>
              <div>
                <input
                  ref={galleryFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={galleryUploading}
                  onClick={() => galleryFileRef.current?.click()}
                  className="bg-white"
                >
                  {galleryUploading ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 mr-1.5" />
                  )}
                  Upload Gallery Images
                </Button>
              </div>
            </div>

            {/* Add Gallery URL input */}
            <div className="flex gap-2">
              <Input
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="Paste gallery image URL and click Add..."
                className="bg-white"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddGalleryUrl}
                disabled={!galleryUrlInput.trim()}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add URL
              </Button>
            </div>

            {formData.galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {formData.galleryImages.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-border bg-white shadow-2xs"
                  >
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 via-black/40 to-transparent flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => handlePromoteToMain(url)}
                        title="Promote to Main Cover Photo"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/90 hover:bg-amber-400 text-gray-900 px-1.5 py-0.5 rounded"
                      >
                        <Star className="h-2.5 w-2.5" />
                        Set Main
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(url)}
                        title="Remove from gallery"
                        className="h-6 w-6 rounded bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                <ImageIcon className="h-4 w-4 text-muted-foreground/70" />
                <span>No gallery photos added yet.</span>
              </div>
            )}
          </div>

          {/* Copy & Amenities */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="stay-description">Description *</Label>
              <Textarea
                id="stay-description"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="stay-amenities">
                  Amenities (comma-separated)
                </Label>
                <Textarea
                  id="stay-amenities"
                  rows={3}
                  value={formData.amenitiesText}
                  onChange={(e) =>
                    setFormData({ ...formData, amenitiesText: e.target.value })
                  }
                  placeholder="WiFi Access, Parking, Dining, Comfortable Beds"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stay-highlights">
                  Highlights (one per line)
                </Label>
                <Textarea
                  id="stay-highlights"
                  rows={3}
                  value={formData.highlightsText}
                  onChange={(e) =>
                    setFormData({ ...formData, highlightsText: e.target.value })
                  }
                  placeholder="Walkable to Jorethang festival grounds&#10;Ideal for families and small groups"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="stay-guidance">Booking &amp; Stay Guidance</Label>
              <Textarea
                id="stay-guidance"
                rows={2}
                value={formData.stayGuidance}
                onChange={(e) =>
                  setFormData({ ...formData, stayGuidance: e.target.value })
                }
                placeholder="Call the manager ahead of Jan 15–21 festival dates to confirm availability."
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
            <Button
              type="submit"
              disabled={isLoading || mainUploading || galleryUploading}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {accommodation ? "Update Stay" : "Create Stay"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancelAction}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
