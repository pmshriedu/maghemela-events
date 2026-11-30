"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function MobileGuestsPage() {
  const router = useRouter();

  useEffect(() => {
    // Automatically redirect back to dashboard
    const timer = setTimeout(() => {
      router.replace("/admin/dashboard");
    }, 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <Card className="border-amber-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-amber-600" />
            <CardTitle>Mobile User Tracking Decommissioned</CardTitle>
          </div>
          <CardDescription>
            Mobile user tracking has been removed in favor of the standalone Maghe Mela web platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            You are being redirected to the Admin Dashboard...
          </p>
          <Link href="/admin/dashboard">
            <Button variant="outline" className="border-amber-300">
              <ArrowLeft className="h-4 w-4 mr-2" /> Return to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
