"use client";

import dynamic from "next/dynamic";
import type { FestivalMapProps } from "./festival-map";
import { FestivalLoader } from "@/components/ui/festival-loader";

export const DynamicFestivalMap = dynamic<FestivalMapProps>(
  () => import("./festival-map"),
  {
    ssr: false,
    loading: () => (
      <FestivalLoader
        fullScreen={false}
        label="Festival Grounds Map"
        sublabel="Locating venues · Jorethang"
      />
    ),
  }
);

export default DynamicFestivalMap;
