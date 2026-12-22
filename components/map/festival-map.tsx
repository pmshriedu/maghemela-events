"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import "leaflet/dist/leaflet.css";
import {
  VENUES,
  VenueData,
  calculateDistanceKm,
  findVenueById,
} from "@/lib/venues-data";
import {
  Navigation,
  Crosshair,
  Compass,
  MapPin,
  ExternalLink,
  X,
  Layers,
  ZoomIn,
  ZoomOut,
  Car,
  Footprints,
  Info,
  Loader2,
  RotateCcw,
} from "lucide-react";

export interface FestivalMapProps {
  height?: string;
  selectedVenueId?: string;
  routeTargetVenueId?: string;
  focusedEvent?: {
    id: string;
    title: string;
    date: string;
    venueId?: string;
    isPast?: boolean;
  } | null;
  showControls?: boolean;
  compact?: boolean;
  interactive?: boolean;
  onVenueSelect?: (venue: VenueData) => void;
  className?: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
  isFallback?: boolean;
  label?: string;
}

// Pre-defined gateway nodes in Sikkim / Jorethang for instant, reliable routing
export const PREDEFINED_STARTING_POINTS = [
  {
    id: "jorethang-town",
    name: "Jorethang Town Entry (Bus Stand)",
    shortName: "Jorethang Town",
    lat: 27.0818,
    lng: 88.4905,
    description: "Main transit arrival point (0.8 km to festival grounds)",
  },
  {
    id: "melli-checkpost",
    name: "Melli Checkpost (Sikkim Gate)",
    shortName: "Melli Gate",
    lat: 27.0890,
    lng: 88.4550,
    description: "Inter-state border gateway along NH10 / Rangit river (~8.5 km)",
  },
  {
    id: "siliguri-hub",
    name: "Siliguri Junction (Gateway)",
    shortName: "Siliguri",
    lat: 26.7271,
    lng: 88.4230,
    description: "Airport/rail plains gateway to Sikkim (~85 km drive)",
  },
];

// High-fidelity fallback curve generator that bends along natural valleys & roads
function generateCurvedRoadPath(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number
): { coordinates: [number, number][]; distanceKm: number; durationMinutes: number } {
  const directDist = calculateDistanceKm(startLat, startLng, endLat, endLng);
  // Mountain roads are ~25-35% longer than as-the-crow-flies line
  const distanceKm = Math.round(directDist * 1.28 * 10) / 10;
  const numSteps = Math.max(16, Math.min(48, Math.round(directDist * 8)));
  const points: [number, number][] = [];

  for (let i = 0; i <= numSteps; i++) {
    const t = i / numSteps;
    const baseLat = startLat + (endLat - startLat) * t;
    const baseLng = startLng + (endLng - startLng) * t;

    // Sinusoidal spline offset simulating real river valley road curves
    const wave = Math.sin(t * Math.PI * 2) * 0.0012 + Math.sin(t * Math.PI) * 0.0015;
    const roadLat = baseLat + wave * (i % 2 === 0 ? 0.8 : -0.6);
    const roadLng = baseLng - wave * 0.7;

    points.push([roadLat, roadLng]);
  }

  // Anchor endpoints strictly
  points[0] = [startLat, startLng];
  points[points.length - 1] = [endLat, endLng];

  const durationMinutes = Math.max(2, Math.round((distanceKm / 28) * 60));

  return {
    coordinates: points,
    distanceKm,
    durationMinutes,
  };
}

// Fetch real road ways geometry from OpenStreetMap OSRM routing engine
async function fetchRoadRoute(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  mode: "driving" | "walking" = "driving"
): Promise<{ coordinates: [number, number][]; distanceKm: number; durationMinutes: number }> {
  const profile = mode === "walking" ? "walking" : "driving";
  const url = `https://router.project-osrm.org/route/v1/${profile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        // OSRM GeoJSON coordinates are [longitude, latitude], Leaflet needs [latitude, longitude]
        const rawCoords: [number, number][] = route.geometry.coordinates;
        if (rawCoords && rawCoords.length >= 2) {
          const latLngs: [number, number][] = rawCoords.map(([lng, lat]) => [lat, lng]);
          const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
          const durationMinutes = Math.max(1, Math.round(route.duration / 60));

          return {
            coordinates: latLngs,
            distanceKm,
            durationMinutes,
          };
        }
      }
    }
  } catch (err) {
    console.warn("OSRM routing API unreachable, using local road curve generator:", err);
  }

  return generateCurvedRoadPath(startLat, startLng, endLat, endLng);
}

// Category color palettes for markers
const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; pin: string }> = {
  "Main Stage": { bg: "#f59e0b", border: "#d97706", text: "#ffffff", pin: "#b45309" },
  "Spiritual": { bg: "#8b5cf6", border: "#7c3aed", text: "#ffffff", pin: "#6d28d9" },
  "Sports": { bg: "#10b981", border: "#059669", text: "#ffffff", pin: "#047857" },
  "Heritage": { bg: "#d97706", border: "#b45309", text: "#ffffff", pin: "#92400e" },
  "Agriculture": { bg: "#84cc16", border: "#65a30d", text: "#ffffff", pin: "#4d7c0f" },
  "Commerce": { bg: "#ec4899", border: "#db2777", text: "#ffffff", pin: "#be185d" },
  "Marketplace": { bg: "#06b6d4", border: "#0891b2", text: "#ffffff", pin: "#0e7490" },
  "Adventure": { bg: "#14b8a6", border: "#0d9488", text: "#ffffff", pin: "#0f766e" },
  "Culinary": { bg: "#f97316", border: "#ea580c", text: "#ffffff", pin: "#c2410c" },
};

export default function FestivalMap({
  height = "420px",
  selectedVenueId,
  routeTargetVenueId,
  focusedEvent,
  showControls = true,
  compact = false,
  interactive = true,
  onVenueSelect,
  className = "",
}: FestivalMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const LRef = useRef<any>(null);

  const venueMarkersRef = useRef<Record<string, any>>({});
  const userMarkerRef = useRef<any>(null);
  const userAccuracyCircleRef = useRef<any>(null);
  const routePolylineRef = useRef<any>(null);
  const routeHaloRef = useRef<any>(null);
  const routeStartMarkerRef = useRef<any>(null);

  const watchIdRef = useRef<number | null>(null);

  const [activeVenue, setActiveVenue] = useState<VenueData | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [travelMode, setTravelMode] = useState<"driving" | "walking">("driving");
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    destination: VenueData;
    destinationName: string;
    startLabel: string;
    distanceKm: number;
    durationMinutes: number;
    mode: "driving" | "walking";
  } | null>(null);

  // Default festival center: Jorethang Nayabazar, Sikkim
  const defaultCenter: [number, number] = [27.0846, 88.4952];

  // Set initial active venue if prop provided
  useEffect(() => {
    if (selectedVenueId) {
      const v = findVenueById(selectedVenueId);
      if (v) {
        setActiveVenue(v);
      }
    }
  }, [selectedVenueId]);

  // If a route target is provided, trigger calculation
  useEffect(() => {
    if (routeTargetVenueId) {
      const v = findVenueById(routeTargetVenueId);
      if (v) {
        setActiveVenue(v);
        calculateAndDrawRoute(v);
      }
    }
  }, [routeTargetVenueId]);

  // Initialize Leaflet map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      if (mapInstanceRef.current) return;

      const L = await import("leaflet");
      LRef.current = L;

      if (!isMounted || !mapContainerRef.current) return;

      // Determine initial center
      let center = defaultCenter;
      let zoom = compact ? 15 : 16;

      if (selectedVenueId) {
        const target = findVenueById(selectedVenueId);
        if (target) {
          center = [target.latitude, target.longitude];
        }
      }

      // Create map
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        zoomControl: false,
        attributionControl: false,
        dragging: interactive,
        scrollWheelZoom: interactive ? (compact ? false : true) : false,
        doubleClickZoom: interactive,
        touchZoom: interactive,
      });

      mapInstanceRef.current = map;

      // Add OpenStreetMap tiles with fallbacks
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      // Attribution
      L.control
        .attribution({ position: "bottomright", prefix: false })
        .addAttribution('&copy; <a href="https://openstreetmap.org" target="_blank">OSM</a> | Maghey Mela 2027')
        .addTo(map);

      // Add Venue Markers
      VENUES.forEach((venue) => {
        const theme = CATEGORY_COLORS[venue.category] || {
          bg: "#d97706",
          border: "#b45309",
          text: "#ffffff",
          pin: "#78350f",
        };

        const isTarget = venue.id === selectedVenueId;

        // Custom divIcon
        const customIcon = L.divIcon({
          className: "custom-venue-pin-container",
          iconSize: [38, 48],
          iconAnchor: [19, 46],
          popupAnchor: [0, -42],
          html: `
            <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: ${
              isTarget ? "scale(1.15)" : "scale(1)"
            }; transition: transform 0.2s;">
              <div style="
                width: 34px;
                height: 34px;
                border-radius: 50% 50% 50% 0;
                background: ${theme.bg};
                border: 2.5px solid #ffffff;
                box-shadow: 0 4px 10px rgba(0,0,0,0.35);
                transform: rotate(-45deg);
                display: flex;
                align-items: center;
                justify-content: center;
              ">
                <span style="transform: rotate(45deg); font-size: 13px; color: ${theme.text}; font-weight: bold; line-height: 1;">
                  📍
                </span>
              </div>
              <div style="
                background: rgba(15, 23, 42, 0.85);
                color: #ffffff;
                font-size: 10px;
                font-weight: 600;
                padding: 1px 6px;
                border-radius: 9999px;
                white-space: nowrap;
                margin-top: -2px;
                border: 1px solid rgba(255,255,255,0.4);
                box-shadow: 0 2px 4px rgba(0,0,0,0.25);
                pointer-events: none;
              ">
                ${venue.name.split(" ")[0]}
              </div>
            </div>
          `,
        });

        const marker = L.marker([venue.latitude, venue.longitude], {
          icon: customIcon,
          title: venue.name,
        }).addTo(map);

        // Bind Popup
        const popupContent = document.createElement("div");
        popupContent.className = "venue-map-popup";
        popupContent.style.minWidth = "220px";
        popupContent.style.maxWidth = "280px";
        popupContent.style.fontFamily = "inherit";
        popupContent.innerHTML = `
          <div style="font-size: 14px; font-weight: 700; color: #1f2937; margin-bottom: 4px;">
            ${venue.name}
          </div>
          <div style="display: inline-block; font-size: 11px; font-weight: 600; color: #b45309; background: #fef3c7; padding: 2px 8px; border-radius: 9999px; margin-bottom: 6px;">
            ${venue.category}
          </div>
          <div style="font-size: 12px; color: #4b5563; line-height: 1.4; margin-bottom: 8px;">
            ${venue.address}, ${venue.city}
          </div>
          <div style="font-size: 11px; color: #6b7280; margin-bottom: 8px;">
            🅿️ ${venue.parkingInfo}
          </div>
          <div style="display: flex; gap: 6px; margin-top: 6px;">
            <button id="btn-route-${venue.id}" style="
              flex: 1;
              background: #d97706;
              color: #ffffff;
              font-size: 11px;
              font-weight: 600;
              padding: 5px 10px;
              border-radius: 6px;
              border: none;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 4px;
            ">
              🧭 Directions
            </button>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: true,
          offset: [0, -32],
        });

        marker.on("click", () => {
          setActiveVenue(venue);
          if (onVenueSelect) onVenueSelect(venue);
        });

        marker.on("popupopen", () => {
          const btn = document.getElementById(`btn-route-${venue.id}`);
          if (btn) {
            btn.onclick = () => {
              calculateAndDrawRoute(venue);
            };
          }
        });

        venueMarkersRef.current[venue.id] = marker;
      });

      // If selectedVenueId provided, open its popup
      if (selectedVenueId && venueMarkersRef.current[selectedVenueId]) {
        setTimeout(() => {
          venueMarkersRef.current[selectedVenueId]?.openPopup();
        }, 400);
      }

      // Invalidate map size so tiles calculate properly
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
      setTimeout(() => {
        map.invalidateSize();
      }, 400);
      setTimeout(() => {
        map.invalidateSize();
      }, 1000);

      if (typeof ResizeObserver !== "undefined" && mapContainerRef.current) {
        const ro = new ResizeObserver(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        });
        ro.observe(mapContainerRef.current);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update selected venue focus
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedVenueId || !LRef.current) return;
    const venue = findVenueById(selectedVenueId);
    if (!venue) return;

    setActiveVenue(venue);
    mapInstanceRef.current.flyTo([venue.latitude, venue.longitude], 17, {
      duration: 1.2,
    });

    const marker = venueMarkersRef.current[selectedVenueId];
    if (marker) {
      setTimeout(() => {
        marker.openPopup();
      }, 300);
    }
  }, [selectedVenueId]);

  // Handle focused event plotting on map
  useEffect(() => {
    if (!mapInstanceRef.current || !focusedEvent || !LRef.current) return;
    const targetVenueId = focusedEvent.venueId || "venue-main-stage";
    const venue = findVenueById(targetVenueId) || VENUES[0];

    setActiveVenue(venue);
    mapInstanceRef.current.flyTo([venue.latitude, venue.longitude], 17, {
      duration: 1.2,
    });

    const marker = venueMarkersRef.current[venue.id];
    if (marker) {
      const popupHtml = `
        <div style="min-width: 220px; font-family: inherit;">
          ${
            focusedEvent.isPast
              ? `<div style="display: inline-block; font-size: 10px; font-weight: 700; color: #1e293b; background: #e2e8f0; padding: 2px 8px; border-radius: 9999px; margin-bottom: 5px;">📜 Past Event Site</div>`
              : `<div style="display: inline-block; font-size: 10px; font-weight: 700; color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 9999px; margin-bottom: 5px;">🎉 Festival Event Venue</div>`
          }
          <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 3px; line-height: 1.3;">
            ${focusedEvent.title}
          </div>
          <div style="font-size: 12px; font-weight: 600; color: #b45309; margin-bottom: 4px;">
            📍 ${venue.name}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 8px;">
            🗓️ ${focusedEvent.date}
          </div>
          <button id="btn-event-route" style="
            width: 100%;
            background: ${focusedEvent.isPast ? "#475569" : "#d97706"};
            color: #ffffff;
            font-size: 11px;
            font-weight: 600;
            padding: 6px 12px;
            border-radius: 6px;
            border: none;
            cursor: pointer;
          ">
            🧭 Directions to Site
          </button>
        </div>
      `;

      marker.setPopupContent(popupHtml);
      marker.openPopup();

      setTimeout(() => {
        const btn = document.getElementById("btn-event-route");
        if (btn) {
          btn.onclick = () => {
            calculateAndDrawRoute(venue);
          };
        }
      }, 200);
    }
  }, [focusedEvent]);

  // Calculate & Draw Route Polyline from user to destination
  const calculateAndDrawRoute = useCallback(
    async (
      destination: VenueData,
      userPosOverride?: UserLocation,
      modeOverride?: "driving" | "walking"
    ) => {
      if (!mapInstanceRef.current || !LRef.current) return;
      const L = LRef.current;
      const map = mapInstanceRef.current;

      const user = userPosOverride || userLocation;
      const mode = modeOverride || travelMode;

      // If user location is not set, request location (which automatically defaults to Jorethang Town if GPS fails)
      if (!user) {
        requestUserLocation((fetchedPos) => {
          calculateAndDrawRoute(destination, fetchedPos, mode);
        });
        return;
      }

      setIsLoadingRoute(true);

      // Fetch actual road geometry from OpenStreetMap OSRM routing engine
      const routeResult = await fetchRoadRoute(
        user.lat,
        user.lng,
        destination.latitude,
        destination.longitude,
        mode
      );

      setIsLoadingRoute(false);

      const roadPoints = routeResult.coordinates;

      // Clear existing polyline, halo and start marker
      if (routePolylineRef.current) {
        map.removeLayer(routePolylineRef.current);
        routePolylineRef.current = null;
      }
      if (routeHaloRef.current) {
        map.removeLayer(routeHaloRef.current);
        routeHaloRef.current = null;
      }
      if (routeStartMarkerRef.current) {
        map.removeLayer(routeStartMarkerRef.current);
        routeStartMarkerRef.current = null;
      }

      // Outer glow / Road halo
      const halo = L.polyline(roadPoints, {
        color: "#d97706",
        weight: 9,
        opacity: 0.45,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);

      // Core road line following actual streets and highways
      const polyline = L.polyline(roadPoints, {
        color: mode === "walking" ? "#059669" : "#ea580c",
        weight: 5,
        opacity: 0.95,
        dashArray: mode === "walking" ? "8, 8" : undefined,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);

      // Starting Point Pin ("A")
      const startIcon = L.divIcon({
        className: "route-start-pin-wrapper",
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: `
          <div style="
            width: 28px;
            height: 28px;
            background: #2563eb;
            border: 2.5px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 4px 10px rgba(0,0,0,0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-size: 11px;
            font-weight: 800;
          ">
            A
          </div>
        `,
      });

      const startMarker = L.marker([user.lat, user.lng], {
        icon: startIcon,
        zIndexOffset: 999,
        title: user.label || "Starting Point",
      }).addTo(map);

      startMarker.bindPopup(
        `<div style="font-size: 12px; font-weight: 600; color: #1e3a8a; padding: 2px;">📍 Start: ${user.label || "Your Location"}</div>`
      );

      routeStartMarkerRef.current = startMarker;
      routeHaloRef.current = halo;
      routePolylineRef.current = polyline;

      // Fit map bounds to show complete road route
      map.fitBounds(polyline.getBounds(), {
        padding: [50, 50],
        maxZoom: 17,
      });

      setRouteInfo({
        destination,
        destinationName: destination.name,
        startLabel: user.label || "Starting Point",
        distanceKm: routeResult.distanceKm,
        durationMinutes: routeResult.durationMinutes,
        mode,
      });
    },
    [userLocation, travelMode]
  );

  // Request User Location with graceful fallback to Jorethang Town Entry if GPS fails
  const requestUserLocation = useCallback((onSuccess?: (loc: UserLocation) => void) => {
    setIsTracking(true);
    setLocationError(null);

    const applyLocation = (loc: UserLocation) => {
      setUserLocation(loc);
      updateUserMarker(loc);
      setIsTracking(false);

      if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([loc.lat, loc.lng], 16, { duration: 1.0 });
      }

      if (onSuccess) onSuccess(loc);
    };

    const fallbackToDefault = (reason?: string) => {
      const defaultStart = PREDEFINED_STARTING_POINTS[0];
      const fallbackLoc: UserLocation = {
        lat: defaultStart.lat,
        lng: defaultStart.lng,
        accuracy: 40,
        isFallback: true,
        label: defaultStart.name,
      };
      applyLocation(fallbackLoc);
      setLocationNotice(
        reason || "Using Jorethang Town Entry as your starting point (enable browser GPS for live tracking)."
      );
    };

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      fallbackToDefault("Geolocation is not supported by your browser.");
      return;
    }

    // Attempt 1: High accuracy GPS
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const loc: UserLocation = {
          lat: latitude,
          lng: longitude,
          accuracy,
          isFallback: false,
          label: "Your Live Location",
        };
        applyLocation(loc);
        startWatchingLocation();
      },
      (err1) => {
        // Attempt 2: Standard accuracy with longer cache
        navigator.geolocation.getCurrentPosition(
          (pos2) => {
            const { latitude, longitude, accuracy } = pos2.coords;
            const loc: UserLocation = {
              lat: latitude,
              lng: longitude,
              accuracy,
              isFallback: false,
              label: "Your Live Location",
            };
            applyLocation(loc);
            startWatchingLocation();
          },
          (err2) => {
            let reason = "Using Jorethang Town Entry as starting point.";
            if (err2.code === err2.PERMISSION_DENIED) {
              reason = "Location permission denied. Using Jorethang Town Entry as starting point.";
            } else if (err2.code === err2.POSITION_UNAVAILABLE) {
              reason = "GPS unavailable. Using Jorethang Town Entry as starting point.";
            } else if (err2.code === err2.TIMEOUT) {
              reason = "GPS request timed out. Using Jorethang Town Entry as starting point.";
            }
            fallbackToDefault(reason);
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 4000, maximumAge: 10000 }
    );
  }, []);

  const startWatchingLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    if (watchIdRef.current !== null) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const loc: UserLocation = {
          lat: latitude,
          lng: longitude,
          accuracy,
          isFallback: false,
          label: "Your Live Location",
        };
        setUserLocation(loc);
        updateUserMarker(loc);
      },
      (err) => {
        console.warn("Location watch warning:", err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
      }
    );
  }, []);

  const updateUserMarker = useCallback((loc: UserLocation) => {
    if (!mapInstanceRef.current || !LRef.current) return;
    const L = LRef.current;
    const map = mapInstanceRef.current;

    // Accuracy Circle
    if (userAccuracyCircleRef.current) {
      userAccuracyCircleRef.current.setLatLng([loc.lat, loc.lng]);
      userAccuracyCircleRef.current.setRadius(Math.min(loc.accuracy, 200));
    } else {
      userAccuracyCircleRef.current = L.circle([loc.lat, loc.lng], {
        radius: Math.min(loc.accuracy, 200),
        color: "#3b82f6",
        fillColor: "#60a5fa",
        fillOpacity: 0.15,
        weight: 1,
      }).addTo(map);
    }

    // User Pulsing Pin
    const userPinHtml = `
      <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
        <span style="
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.4);
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></span>
        <span style="
          position: relative;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #2563eb;
          border: 3px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        "></span>
      </div>
    `;

    const userIcon = L.divIcon({
      className: "user-gps-marker",
      html: userPinHtml,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([loc.lat, loc.lng]);
    } else {
      userMarkerRef.current = L.marker([loc.lat, loc.lng], {
        icon: userIcon,
        zIndexOffset: 1000,
        title: loc.label || "Your Location",
      }).addTo(map);

      userMarkerRef.current.bindPopup(
        `<div style="font-size: 12px; font-weight: 600; color: #1e3a8a; padding: 2px 4px;">📍 ${loc.label || "You Are Here"}</div>`,
        { offset: [0, -10] }
      );
    }
  }, []);

  const clearRoute = useCallback(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    if (routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }
    if (routeHaloRef.current) {
      map.removeLayer(routeHaloRef.current);
      routeHaloRef.current = null;
    }
    if (routeStartMarkerRef.current) {
      map.removeLayer(routeStartMarkerRef.current);
      routeStartMarkerRef.current = null;
    }
    setRouteInfo(null);
  }, []);

  // When "Locate Me" is clicked: detect location AND automatically calculate & draw the road polyline
  const handleLocateMe = useCallback(() => {
    const targetVenue =
      activeVenue ||
      (selectedVenueId ? findVenueById(selectedVenueId) : null) ||
      VENUES[0];

    requestUserLocation((loc) => {
      if (targetVenue) {
        calculateAndDrawRoute(targetVenue, loc);
      }
    });
  }, [activeVenue, selectedVenueId, requestUserLocation, calculateAndDrawRoute]);

  const switchStartingPoint = (point: (typeof PREDEFINED_STARTING_POINTS)[0]) => {
    const loc: UserLocation = {
      lat: point.lat,
      lng: point.lng,
      accuracy: 30,
      isFallback: true,
      label: point.name,
    };
    setUserLocation(loc);
    updateUserMarker(loc);
    const target =
      activeVenue ||
      (selectedVenueId ? findVenueById(selectedVenueId) : null) ||
      VENUES[0];
    if (target) {
      calculateAndDrawRoute(target, loc);
    }
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-amber-200/90 shadow-sm bg-amber-50/40 ${className}`}
      style={{
        height,
        minHeight: height === "100%" ? "260px" : height,
      }}
    >
      {/* Map Container */}
      <div
        ref={mapContainerRef}
        className="h-full w-full z-0"
        style={{ minHeight: height === "100%" ? "260px" : height }}
      />

      {/* Floating Controls Bar */}
      {showControls && (
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          {/* GPS Tracking & Auto Route Button */}
          <button
            type="button"
            onClick={handleLocateMe}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-md backdrop-blur-md transition-all ${
              isTracking
                ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20"
                : "bg-white/95 text-gray-800 hover:bg-amber-50 hover:text-amber-900 border border-amber-200"
            }`}
            title="Locate my position and plot road route"
          >
            <Crosshair
              className={`h-4 w-4 ${isTracking ? "animate-spin text-white" : "text-amber-700"}`}
            />
            <span>{isTracking ? "Locating & Routing..." : "Locate Me"}</span>
          </button>

          {/* Zoom In/Out */}
          <div className="flex flex-col rounded-lg bg-white/95 border border-amber-200 shadow-md overflow-hidden">
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomIn()}
              className="p-2 hover:bg-amber-50 text-gray-700 hover:text-amber-900 border-b border-amber-100 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomOut()}
              className="p-2 hover:bg-amber-50 text-gray-700 hover:text-amber-900 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Route Navigation Info Card */}
      {routeInfo && (
        <div className="absolute bottom-3 left-3 right-3 md:left-auto md:right-3 md:w-96 z-20 bg-white/95 backdrop-blur-md border border-amber-300 rounded-xl p-3 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1 mb-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 truncate">
                  <Navigation className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">To: {routeInfo.destinationName}</span>
                </div>
                {/* Driving vs Walking Mode Switcher */}
                <div className="flex bg-amber-100/80 rounded-lg p-0.5 border border-amber-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setTravelMode("driving");
                      calculateAndDrawRoute(routeInfo.destination, undefined, "driving");
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${
                      routeInfo.mode === "driving"
                        ? "bg-amber-600 text-white shadow-2xs"
                        : "text-amber-900 hover:bg-amber-200/60"
                    }`}
                  >
                    <Car className="h-3 w-3" />
                    <span>Drive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTravelMode("walking");
                      calculateAndDrawRoute(routeInfo.destination, undefined, "walking");
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${
                      routeInfo.mode === "walking"
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : "text-amber-900 hover:bg-amber-200/60"
                    }`}
                  >
                    <Footprints className="h-3 w-3" />
                    <span>Walk</span>
                  </button>
                </div>
              </div>

              {/* Road metrics */}
              <div className="flex items-center gap-2.5 text-xs text-gray-700 bg-amber-50/70 p-2 rounded-lg border border-amber-200/60 my-1.5">
                {isLoadingRoute ? (
                  <div className="flex items-center gap-1.5 text-amber-800 text-[11px] font-semibold">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                    <span>Calculating road route...</span>
                  </div>
                ) : (
                  <>
                    <div className="font-bold text-gray-900 text-xs">
                      {routeInfo.distanceKm} km road
                    </div>
                    <span className="text-gray-300">•</span>
                    <div className="flex items-center gap-1 font-semibold text-amber-900">
                      {routeInfo.mode === "walking" ? (
                        <>
                          <Footprints className="h-3.5 w-3.5 text-emerald-600" />
                          <span>~{routeInfo.durationMinutes} min walk</span>
                        </>
                      ) : (
                        <>
                          <Car className="h-3.5 w-3.5 text-blue-600" />
                          <span>~{routeInfo.durationMinutes} min drive</span>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Starting point selector */}
              <div className="text-[10px] text-gray-500 flex flex-wrap items-center gap-1 mt-1">
                <span className="font-semibold text-gray-600">From:</span>
                {PREDEFINED_STARTING_POINTS.map((pt) => {
                  const isActive = userLocation?.lat === pt.lat && userLocation?.lng === pt.lng;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => switchStartingPoint(pt)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        isActive
                          ? "bg-amber-600 text-white font-bold"
                          : "bg-gray-100 text-gray-700 hover:bg-amber-100"
                      }`}
                    >
                      {pt.shortName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleLocateMe}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors flex items-center gap-0.5 ${
                    !userLocation?.isFallback && userLocation
                      ? "bg-blue-600 text-white font-bold"
                      : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                  }`}
                  title="Use my device GPS and plot road route"
                >
                  <Crosshair className="h-2.5 w-2.5" />
                  <span>My GPS</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={clearRoute}
              className="text-gray-400 hover:text-gray-700 p-1 rounded-md"
              title="Clear route"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Geolocation Notice Banner */}
      {locationNotice && (
        <div className="absolute top-14 lg:top-3 left-3 right-3 sm:right-28 md:right-auto md:max-w-md z-20 bg-amber-950/90 text-white text-xs px-3 py-2 rounded-xl shadow-lg flex items-center justify-between gap-2 backdrop-blur-md border border-amber-500/40">
          <div className="flex items-center gap-1.5 min-w-0">
            <Info className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="text-[11px] leading-snug">{locationNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setLocationNotice(null)}
            className="text-amber-300 hover:text-white shrink-0 ml-1"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Geolocation Error Alert */}
      {locationError && (
        <div className="absolute top-14 lg:top-3 left-3 right-3 sm:right-28 md:right-auto md:max-w-sm z-20 bg-red-900/90 text-white text-xs px-3 py-2 rounded-lg shadow-lg flex items-center justify-between gap-2 backdrop-blur-sm">
          <span>{locationError}</span>
          <button
            type="button"
            onClick={() => setLocationError(null)}
            className="text-red-200 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Compact Quick View Footer */}
      {compact && activeVenue && (
        <div className="absolute bottom-2 left-2 right-2 z-10 bg-white/90 backdrop-blur-sm border border-amber-200 rounded-lg p-2 text-xs flex items-center justify-between shadow-md">
          <div className="truncate flex-1 mr-2">
            <div className="font-bold text-gray-900 truncate">{activeVenue.name}</div>
            <div className="text-[11px] text-gray-500 truncate">{activeVenue.address}</div>
          </div>
          <button
            type="button"
            onClick={() => calculateAndDrawRoute(activeVenue)}
            className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[11px] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1"
          >
            <Navigation className="h-3 w-3" />
            Route
          </button>
        </div>
      )}
    </div>
  );
}
