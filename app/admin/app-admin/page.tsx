"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ShieldAlert } from "lucide-react";

/**
 * Sarvam Voice & AI Admin is hidden/disabled.
 * Conversational voice assistant is now served via ElevenLabs widget.
 */
export default function AppAdminPage() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user) {
      redirect("/admin/login");
    }
  }, [session, status]);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Card className="border-amber-200 bg-amber-50/40">
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-800">
            <ShieldAlert className="h-5 w-5" />
            <CardTitle>Voice &amp; AI Admin Disabled</CardTitle>
          </div>
          <CardDescription>
            Sarvam AI configuration and custom voice controls have been hidden and
            disabled. Festival voice assistance now runs via the ElevenLabs
            Conversational AI widget.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/admin/dashboard">
            <Button variant="outline" className="border-amber-300 text-amber-900">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
