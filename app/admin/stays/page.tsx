import { AccommodationsTable } from "@/components/admin/accommodations-table";

export default function AdminStaysPage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Stays &amp; Hotels CMS
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Manage all Jorethang hotels, lodges, and heritage homestays along with main cover &amp; gallery photos.
        </p>
      </div>
      <AccommodationsTable />
    </div>
  );
}
