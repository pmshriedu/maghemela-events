import { FootballManager } from "@/components/admin/football-manager";

export default function AdminFootballPage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Gold Cup Football CMS (2027)
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Update live scores, match statuses, and confirmed winners across all 15 tournament fixtures.
        </p>
      </div>
      <FootballManager />
    </div>
  );
}
