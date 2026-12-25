"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  AccommodationForm,
  AdminAccommodation,
} from "./accommodation-form";
import {
  BedDouble,
  Building2,
  Database,
  Edit,
  Home,
  Images,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export function AccommodationsTable() {
  const [stays, setStays] = useState<AdminAccommodation[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingSeed, setSyncingSeed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "hotel" | "homestay">(
    "all"
  );
  const [showForm, setShowForm] = useState(false);
  const [editingStay, setEditingStay] = useState<AdminAccommodation | null>(
    null
  );
  const [deletingStay, setDeletingStay] = useState<AdminAccommodation | null>(
    null
  );

  const fetchStays = async () => {
    try {
      const response = await fetch("/api/admin/accommodations");
      if (response.ok) {
        const data = await response.json();
        setStays(data);
      } else {
        toast.error("Failed to fetch stays & hotels");
      }
    } catch {
      toast.error("Failed to fetch stays & hotels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStays();
  }, []);

  const handleSyncSeed = async () => {
    setSyncingSeed(true);
    try {
      const res = await fetch("/api/admin/accommodations/seed", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Seed failed");
      }
      toast.success(
        `Synced ${json.total} stays (${json.created} added, ${json.updated} updated)`
      );
      await fetchStays();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to sync seed data"
      );
    } finally {
      setSyncingSeed(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStay) return;
    try {
      const response = await fetch(
        `/api/admin/accommodations/${deletingStay.id}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        toast.success(`Deleted ${deletingStay.name}`);
        fetchStays();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete stay");
      }
    } catch {
      toast.error("Failed to delete stay");
    }
    setDeletingStay(null);
  };

  const stats = useMemo(() => {
    const hotels = stays.filter((s) => s.type !== "homestay").length;
    const homestays = stays.filter((s) => s.type === "homestay").length;
    const totalRooms = stays.reduce((acc, s) => acc + (s.roomCount || 0), 0);
    const withPhotos = stays.filter(
      (s) => Boolean(s.mainImage) || (s.galleryImages?.length || 0) > 0
    ).length;
    return { total: stays.length, hotels, homestays, totalRooms, withPhotos };
  }, [stays]);

  const filteredStays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stays.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        (item.area || "").toLowerCase().includes(q) ||
        (item.contactName || "").toLowerCase().includes(q) ||
        item.contact.toLowerCase().includes(q)
      );
    });
  }, [stays, typeFilter, searchQuery]);

  if (showForm) {
    return (
      <AccommodationForm
        accommodation={editingStay || undefined}
        onSuccessAction={() => {
          setShowForm(false);
          setEditingStay(null);
          fetchStays();
        }}
        onCancelAction={() => {
          setShowForm(false);
          setEditingStay(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-amber-200/80">
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Total Listings
            </div>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {stats.total}
            </div>
            <div className="text-[11px] text-amber-700 mt-0.5">
              {stats.hotels} hotels · {stats.homestays} homestays
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80">
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Total Capacity
            </div>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {stats.totalRooms}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Rooms &amp; cottages combined
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80">
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              With Photos
            </div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">
              {stats.withPhotos}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {stats.total - stats.withPhotos} using icon fallback
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80">
          <CardContent className="p-4 flex flex-col justify-between gap-2">
            <div className="text-xs font-medium text-muted-foreground">
              Sync Default Seed
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={syncingSeed}
              onClick={handleSyncSeed}
              className="w-full border-amber-300 text-amber-900 hover:bg-amber-50"
            >
              {syncingSeed ? (
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5 mr-1.5" />
              )}
              Sync 35 Directory Stays
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Main Directory Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>Hotels, Lodges &amp; Homestays Directory</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Edit details, upload main/gallery photos to Cloudinary, or add new stays.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingStay(null);
              setShowForm(true);
            }}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Stay / Hotel
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search & Type Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by hotel name, area, manager, or phone..."
                className="pl-9"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg border border-border self-start">
              {(
                [
                  { id: "all", label: `All (${stats.total})` },
                  { id: "hotel", label: `Hotels (${stats.hotels})` },
                  { id: "homestay", label: `Homestays (${stats.homestays})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    typeFilter === tab.id
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-sm text-muted-foreground">
              Loading stays from database...
            </div>
          ) : filteredStays.length === 0 ? (
            <div className="text-center py-10 space-y-3 border border-dashed rounded-xl">
              <p className="text-sm text-muted-foreground">
                No stays match your search or filter.
              </p>
              {stays.length === 0 && (
                <Button onClick={handleSyncSeed} disabled={syncingSeed}>
                  <Database className="h-4 w-4 mr-2" />
                  Seed Default 35 Hotels &amp; Homestays
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Stay</TableHead>
                    <TableHead>Type &amp; Area</TableHead>
                    <TableHead>Rooms</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Photos</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStays.map((stay) => {
                    const isHomestay = stay.type === "homestay";
                    const galleryCount = stay.galleryImages?.length || 0;
                    return (
                      <TableRow key={stay.id}>
                        <TableCell>
                          <div className="flex items-center gap-3 min-w-[200px]">
                            {stay.mainImage ? (
                              <img
                                src={stay.mainImage}
                                alt={stay.name}
                                className="h-11 w-14 rounded-lg object-cover border border-border shrink-0"
                              />
                            ) : (
                              <div
                                className={`h-11 w-14 rounded-lg border flex items-center justify-center shrink-0 bg-gradient-to-br ${
                                  isHomestay
                                    ? "from-emerald-500/15 to-teal-500/15 border-emerald-200 text-emerald-700"
                                    : "from-amber-500/15 to-orange-500/15 border-amber-200 text-amber-700"
                                }`}
                              >
                                {isHomestay ? (
                                  <Home className="h-5 w-5" />
                                ) : (
                                  <Building2 className="h-5 w-5" />
                                )}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-gray-900 truncate max-w-[230px]">
                                {stay.name}
                              </div>
                              <div className="text-xs text-muted-foreground flex items-center gap-1 truncate max-w-[230px]">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="truncate">{stay.address}</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1 items-start">
                            <Badge
                              variant="outline"
                              className={
                                isHomestay
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 text-[11px]"
                                  : "border-amber-300 bg-amber-50 text-amber-800 text-[11px]"
                              }
                            >
                              {isHomestay ? "Homestay" : "Hotel / Lodge"}
                            </Badge>
                            {stay.area && (
                              <span className="text-[11px] text-muted-foreground">
                                {stay.area}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                            <BedDouble className="h-3.5 w-3.5 text-amber-700" />
                            <span>{stay.rooms}</span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="text-xs space-y-0.5">
                            {stay.contactName && (
                              <div className="font-medium text-gray-800">
                                {stay.contactName}
                              </div>
                            )}
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3 shrink-0" />
                              <span>{stay.contact || "Helpline"}</span>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="inline-flex items-center gap-1.5 text-xs">
                            <Images className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>
                              {stay.mainImage ? "Main" : "Icon"}
                              {galleryCount > 0
                                ? ` + ${galleryCount}`
                                : ""}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingStay(stay);
                                setShowForm(true);
                              }}
                              title="Edit stay & photos"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeletingStay(stay)}
                              title="Delete stay"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deletingStay)}
        onOpenChange={(open) => {
          if (!open) setDeletingStay(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deletingStay?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes this accommodation from the database and
              public directory. You can re-add it or restore defaults anytime via
              Sync Seed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
