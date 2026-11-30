"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { FestivalMapProps } from "./festival-map";

export const DynamicFestivalMap = dynamic<FestivalMapProps>(
  () => import("./festival-map"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[450px] flex flex-col items-center justify-center bg-amber-50/70 border border-amber-200/80 rounded-xl text-amber-800 text-xs gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
        <span>Loading Maghey Mela Festival Map...</span>
      </div>
    ),
  }
);

export default DynamicFestivalMap;
