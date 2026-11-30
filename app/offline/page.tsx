"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  WifiOff,
  RefreshCw,
  PhoneCall,
  MapPin,
  Calendar,
  AlertTriangle,
  Compass,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function OfflinePage() {
  const [isChecking, setIsChecking] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setIsChecking(true);
    setTimeout(() => {
      if (navigator.onLine) {
        window.location.href = "/";
      } else {
        setIsChecking(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/60 via-orange-50/20 to-white text-gray-900 px-4 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Top Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-200/80 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shadow-inner">
            <WifiOff className="h-8 w-8 animate-pulse" />
          </div>

          <div className="space-y-1">
            <Badge className="bg-amber-600 text-white hover:bg-amber-600 px-3 py-1 text-xs">
              Offline Festival Guide
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight pt-1">
              Connection Lost
            </h1>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              You are disconnected from the internet, but your cached festival emergency guide and venue details are saved below.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              onClick={handleRetry}
              disabled={isChecking}
              className="bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-2 shadow-md"
            >
              <RefreshCw className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`} />
              {isChecking ? "Checking Connection..." : isOnline ? "Back Online! Reload" : "Try Reconnecting"}
            </Button>
            <Link href="/">
              <Button variant="outline" className="border-amber-300">
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Festival Verified Quick Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Festival Schedule & Venues */}
          <Card className="border-amber-200 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-amber-900">
                <Calendar className="h-4 w-4 text-amber-600" />
                Maghey Mela 2027 Schedule
              </CardTitle>
              <CardDescription className="text-xs">
                72nd Annual Celebration · 14-22 January 2027
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed">
              <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/60">
                <div className="font-semibold text-gray-900">Dates & Timings:</div>
                <div className="text-gray-700 mt-0.5">
                  14 January 2027 (Makar Sankranti) to 22 January 2027.
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/60">
                <div className="font-semibold text-gray-900">Triveni Sangam Holy Dip & Aarti:</div>
                <div className="text-gray-700 mt-0.5">
                  Rangeet &amp; Rammam River Confluence. Holy Snan starts at 4:30 AM; Maha Sandhya Aarti daily from 5:00 PM to 6:00 PM.
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/60">
                <div className="font-semibold text-gray-900">Main Cultural Stage:</div>
                <div className="text-gray-700 mt-0.5">
                  Jorethang Nayabazar Ground. Daily cultural dances from 1:00 PM and celebrity musical concerts every evening at 6:30 PM.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Helplines */}
          <Card className="border-red-200 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-red-900">
                <PhoneCall className="h-4 w-4 text-red-600" />
                Emergency Helpline Directory
              </CardTitle>
              <CardDescription className="text-xs">
                Direct phone lines available even without internet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50/60 border border-red-200/60">
                <div>
                  <div className="font-bold text-gray-900">Festival Police Control Room</div>
                  <div className="text-gray-500 text-[11px]">Jorethang Police Outpost</div>
                </div>
                <a
                  href="tel:03595257222"
                  className="font-mono font-bold text-red-700 bg-white px-2.5 py-1 rounded border border-red-200 text-xs hover:bg-red-50"
                >
                  03595-257222
                </a>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50/60 border border-red-200/60">
                <div>
                  <div className="font-bold text-gray-900">Emergency Ambulance</div>
                  <div className="text-gray-500 text-[11px]">Sikkim State Emergency</div>
                </div>
                <a
                  href="tel:108"
                  className="font-mono font-bold text-red-700 bg-white px-2.5 py-1 rounded border border-red-200 text-xs hover:bg-red-50"
                >
                  108 / 102
                </a>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50/60 border border-red-200/60">
                <div>
                  <div className="font-bold text-gray-900">Namchi District Hospital</div>
                  <div className="text-gray-500 text-[11px]">Namchi District HQ</div>
                </div>
                <a
                  href="tel:03595252222"
                  className="font-mono font-bold text-red-700 bg-white px-2.5 py-1 rounded border border-red-200 text-xs hover:bg-red-50"
                >
                  03595-252222
                </a>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50/60 border border-red-200/60">
                <div>
                  <div className="font-bold text-gray-900">Disaster Management</div>
                  <div className="text-gray-500 text-[11px]">Toll-Free Control Line</div>
                </div>
                <a
                  href="tel:1077"
                  className="font-mono font-bold text-red-700 bg-white px-2.5 py-1 rounded border border-red-200 text-xs hover:bg-red-50"
                >
                  1077
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Directions & Offline Navigation Guidance */}
        <Card className="border-amber-200 shadow-sm bg-white">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-amber-900">
              <Compass className="h-4 w-4 text-amber-600" />
              Travel Distances &amp; Routes to Jorethang
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60">
              <div className="font-bold text-gray-900">Siliguri / NJP</div>
              <div className="text-amber-800 font-semibold text-sm mt-0.5">~85 km (3.5 hrs)</div>
              <div className="text-gray-600 text-[11px] mt-1">
                Via NH10 · Sevoke · Teesta Bridge · Melli Checkpost · Jorethang
              </div>
            </div>

            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60">
              <div className="font-bold text-gray-900">Gangtok</div>
              <div className="text-amber-800 font-semibold text-sm mt-0.5">~80 km (3 hrs)</div>
              <div className="text-gray-600 text-[11px] mt-1">
                Via Singtam · Ravangla or Namchi route · Nayabazar
              </div>
            </div>

            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60">
              <div className="font-bold text-gray-900">Darjeeling</div>
              <div className="text-amber-800 font-semibold text-sm mt-0.5">~30 km (1.5 hrs)</div>
              <div className="text-gray-600 text-[11px] mt-1">
                Via Tukvar · Jamuni · Rangeet River Bridge
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
