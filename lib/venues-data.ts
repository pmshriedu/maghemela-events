export interface VenueData {
  id: string;
  name: string;
  description: string;
  category: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  capacity?: number;
  amenities: string[];
  parkingInfo: string;
  entryType: "Free" | "Ticketed" | "Pass";
  imageUrl: string;
}

export const VENUES: VenueData[] = [
  {
    id: "venue-main-stage",
    name: "Main Cultural Stage & Concert Ground",
    description: "The central amphitheater hosting headliner music concerts, evening star performances, dance competitions, and inaugural ceremonies.",
    category: "Main Stage",
    address: "Nayabazar Festival Grounds",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0846,
    longitude: 88.4952,
    capacity: 15000,
    amenities: ["VIP Seating", "First Aid", "Food Stalls", "Restrooms", "Sound & Light Rig"],
    parkingInfo: "Nayabazar Multi-level & Ground Parking (500m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768274622/maghey-sankranti-mela/e9jjm9rvuvpkbhtlcofk.jpg",
  },
  {
    id: "venue-river-confluence",
    name: "Sacred River Confluence (Triveni Ghat)",
    description: "The holy meeting point of Rangeet and Rammam rivers where sacred Makar Sankranti Holy Dip, morning pujas, and evening Sandhya Aarati take place.",
    category: "Spiritual",
    address: "Rangeet-Rammam Confluence Ghat",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0838,
    longitude: 88.4940,
    capacity: 8000,
    amenities: ["Bathing Ghats", "Changing Rooms", "Life Guards", "Prayer Steps", "Lighting"],
    parkingInfo: "Riverside Parking Bay B (300m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768280419/maghey-sankranti-mela/kfouekk8xmoduo2ejhws.jpg",
  },
  {
    id: "venue-football-stadium",
    name: "Jorethang Football Stadium",
    description: "State-of-the-art turf stadium hosting the prestigious 12th All India Chief Minister's Gold Cup Football Tournament (5–22 January 2027) featuring 16 regional, national, and international teams.",
    category: "Sports",
    address: "Stadium Road",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0855,
    longitude: 88.4960,
    capacity: 10000,
    amenities: ["Covered Gallery", "Dressing Rooms", "Medical Bay", "Press Box", "Concessions"],
    parkingInfo: "Stadium East Gate Parking Lot",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768274017/maghey-sankranti-mela/g7rvsdj8dxoxvptszc2o.jpg",
  },
  {
    id: "venue-heritage-pavilion",
    name: "Traditional Culture & Heritage Pavilion",
    description: "Showcase of traditional Himalayan houses, indigenous arts, tribal lifestyle exhibits, folklore performances, and living craft demonstrations.",
    category: "Heritage",
    address: "Upper Festival Ground",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0842,
    longitude: 88.4948,
    capacity: 4000,
    amenities: ["Audio Guides", "Craft Demonstrations", "Restrooms", "Water Stations"],
    parkingInfo: "Heritage Lot 1 (250m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768274300/maghey-sankranti-mela/nvc46ougaqsii7jsgrdh.jpg",
  },
  {
    id: "venue-agri-pavilion",
    name: "Agriculture & Floriculture Exhibition Pavilion",
    description: "Organic Sikkim produce showcase, award-winning floriculture displays with exotic orchids, and modern organic farming demonstrations.",
    category: "Agriculture",
    address: "Green Zone, Nayabazar",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0849,
    longitude: 88.4945,
    capacity: 3500,
    amenities: ["Plant Nursery", "Information Desk", "Rest Area", "Consultation Booths"],
    parkingInfo: "Green Zone Parking (350m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768275020/maghey-sankranti-mela/rqwl7jhjim34a0bjneqy.jpg",
  },
  {
    id: "venue-saras-mela",
    name: "SARAS Mela & Women Empowerment Pavilion",
    description: "National-scale exhibition by Self Help Groups (SHGs) featuring authentic handloom textiles, natural cosmetics, indigenous crafts, and artisan goods.",
    category: "Commerce",
    address: "Exhibition Ground South",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0840,
    longitude: 88.4955,
    capacity: 5000,
    amenities: ["Card/UPI Payments", "Shopping Bags", "Information Desk", "Restrooms"],
    parkingInfo: "South Festival Lot",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768275324/maghey-sankranti-mela/iagsj2sphrkfoevh6ccn.jpg",
  },
  {
    id: "venue-bangey-bazar",
    name: "Bangey Bazar 2.0 Organic Marketplace",
    description: "Vibrant community marketplace spotlighting young Sikkimese entrepreneurs, organic packaged goods, artisanal teas, and local innovations.",
    category: "Marketplace",
    address: "Bangey Bazar Lane",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0845,
    longitude: 88.4942,
    capacity: 4500,
    amenities: ["ATM Booths", "Digital Payments", "Sitting Stalls", "Waste Recycling"],
    parkingInfo: "Bazar Gate Parking (200m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768274472/maghey-sankranti-mela/zokolavutw1nzcl48gls.jpg",
  },
  {
    id: "venue-adventure-zone",
    name: "Adventure & River Tourism Zone",
    description: "Outdoor hub for river rafting down the Rangeet River, paragliding landings, riverside camping setups, and mountain cycling trials.",
    category: "Adventure",
    address: "River Rangeet Banks",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0832,
    longitude: 88.4935,
    capacity: 2500,
    amenities: ["Safety Briefing Area", "Certified Instructors", "Locker Rooms", "First Aid"],
    parkingInfo: "Riverside North Bay",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768275359/maghey-sankranti-mela/rkbsrxpvuuuf4ntwhtac.jpg",
  },
  {
    id: "venue-food-court",
    name: "Himalayan Food & Cuisine Court",
    description: "Diverse culinary pavilion serving traditional Sel Roti, Kinema, Gundruk, Phagshapa, Momos, Thukpa, and organic herbal teas alongside contemporary foods.",
    category: "Culinary",
    address: "Central Concourse",
    city: "Jorethang",
    state: "Sikkim",
    postalCode: "737121",
    latitude: 27.0848,
    longitude: 88.4950,
    capacity: 6000,
    amenities: ["Covered Dining", "Water Coolers", "Hand Washing Stations", "Eco Waste Bins"],
    parkingInfo: "Central Ground Lot (300m)",
    entryType: "Free",
    imageUrl: "https://res.cloudinary.com/dsyos47kf/image/upload/v1768015519/maghey-sankranti-mela/dvqrcbavp7cioye9evuo.jpg",
  },
];

export function findVenueById(id: string): VenueData | undefined {
  return VENUES.find((v) => v.id === id);
}

export function searchVenues(query: string): VenueData[] {
  const q = query.toLowerCase().trim();
  if (!q) return VENUES;
  return VENUES.filter(
    (v) =>
      v.name.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.amenities.some((a) => a.toLowerCase().includes(q))
  );
}

// Haversine distance in KM
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export interface DirectionStep {
  instruction: string;
  distanceKm: number;
  durationMin: number;
}

export function getDirectionsPreview(
  origin: string,
  destinationVenue: VenueData
): {
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMin: number;
  steps: DirectionStep[];
} {
  const destCoords = `${destinationVenue.latitude.toFixed(4)}, ${destinationVenue.longitude.toFixed(4)}`;
  const lowerOrigin = origin.toLowerCase();

  let distanceKm = 85;
  let estimatedDurationMin = 180;
  let steps: DirectionStep[] = [];

  if (lowerOrigin.includes("kathmandu") || lowerOrigin.includes("nepal")) {
    distanceKm = 490;
    estimatedDurationMin = 660;
    steps = [
      { instruction: "Head southeast on BP Highway toward Bardibas", distanceKm: 140, durationMin: 180 },
      { instruction: "Continue on East-West Highway toward Kakarbhitta border", distanceKm: 280, durationMin: 360 },
      { instruction: "Cross Panitanki / Siliguri border, take NH10 toward Melli", distanceKm: 52, durationMin: 75 },
      { instruction: `Turn left at Melli bridge on Nayabazar Rd to ${destinationVenue.name}, Jorethang`, distanceKm: 18, durationMin: 45 },
    ];
  } else if (lowerOrigin.includes("bagdogra") || lowerOrigin.includes("ixb")) {
    distanceKm = 125;
    estimatedDurationMin = 225;
    steps = [
      { instruction: "Exit Bagdogra Airport (IXB) and join NH10 via Sevoke Road", distanceKm: 55, durationMin: 95 },
      { instruction: "Continue along the Teesta valley on NH10 to Melli Checkpost", distanceKm: 52, durationMin: 90 },
      { instruction: `Cross Rangeet bridge at Melli toward Nayabazar to ${destinationVenue.name}`, distanceKm: 18, durationMin: 40 },
    ];
  } else if (lowerOrigin.includes("pakyong") || lowerOrigin.includes("pyg")) {
    distanceKm = 90;
    estimatedDurationMin = 165;
    steps = [
      { instruction: "Depart Pakyong Airport (PYG) toward Ranipool and NH10 via Singtam", distanceKm: 35, durationMin: 65 },
      { instruction: "Head south/west through Namchi – Melli mountain corridor", distanceKm: 37, durationMin: 65 },
      { instruction: `Arrive at ${destinationVenue.name} in Jorethang Nayabazar`, distanceKm: 18, durationMin: 35 },
    ];
  } else if (lowerOrigin.includes("njp") || lowerOrigin.includes("jalpaiguri")) {
    distanceKm = 115;
    estimatedDurationMin = 210;
    steps = [
      { instruction: "Exit NJP Railway Station; take Sevoke Road onto NH10 toward Sikkim", distanceKm: 50, durationMin: 90 },
      { instruction: "Pass Teesta Bazar and arrive at Melli Checkpost", distanceKm: 47, durationMin: 80 },
      { instruction: `Take the Jorethang–Melli road straight to ${destinationVenue.name}`, distanceKm: 18, durationMin: 40 },
    ];
  } else if (lowerOrigin.includes("siliguri")) {
    distanceKm = 83;
    estimatedDurationMin = 165;
    steps = [
      { instruction: "Start from Siliguri / Sevoke Road onto NH10 toward Sikkim", distanceKm: 43, durationMin: 75 },
      { instruction: "Arrive at Melli Checkpost and cross Rangeet bridge", distanceKm: 22, durationMin: 45 },
      { instruction: `Follow Jorethang-Melli Road directly to ${destinationVenue.name}`, distanceKm: 18, durationMin: 45 },
    ];
  } else if (lowerOrigin.includes("darjeeling")) {
    distanceKm = 30;
    estimatedDurationMin = 90;
    steps = [
      { instruction: "Depart Darjeeling via Lebong / Jorethang mountain road", distanceKm: 14, durationMin: 42 },
      { instruction: "Descend past Nayabazar–Manjitar valley towards Rangeet River", distanceKm: 13, durationMin: 38 },
      { instruction: `Cross Jorethang bridge directly to ${destinationVenue.name}`, distanceKm: 3, durationMin: 10 },
    ];
  } else if (lowerOrigin.includes("kalimpong")) {
    distanceKm = 35;
    estimatedDurationMin = 90;
    steps = [
      { instruction: "Head down from Kalimpong town toward Teesta / Melli junction", distanceKm: 17, durationMin: 45 },
      { instruction: `Take the Melli–Jorethang highway directly to ${destinationVenue.name}`, distanceKm: 18, durationMin: 45 },
    ];
  } else if (lowerOrigin.includes("gangtok")) {
    distanceKm = 85;
    estimatedDurationMin = 180;
    steps = [
      { instruction: "Depart Gangtok via NH10 south through Singtam", distanceKm: 32, durationMin: 60 },
      { instruction: "Take Temi Tarku - Damthang road towards Namchi", distanceKm: 33, durationMin: 75 },
      { instruction: `Descend from Namchi to ${destinationVenue.name}, Jorethang`, distanceKm: 20, durationMin: 45 },
    ];
  } else if (lowerOrigin.includes("namchi")) {
    distanceKm = 20;
    estimatedDurationMin = 40;
    steps = [
      { instruction: "Head south from Namchi Central toward Jorethang Road", distanceKm: 5, durationMin: 10 },
      { instruction: "Follow the scenic downhill bypass towards Nayabazar", distanceKm: 12, durationMin: 22 },
      { instruction: `Arrive at ${destinationVenue.name} festival area`, distanceKm: 3, durationMin: 8 },
    ];
  } else {
    // Default from regional transit hub (Melli / Nayabazar gateway)
    distanceKm = 35;
    estimatedDurationMin = 65;
    steps = [
      { instruction: "From Melli junction take the Jorethang highway north", distanceKm: 18, durationMin: 35 },
      { instruction: "Pass the Nayabazar entrance checkpost", distanceKm: 14, durationMin: 22 },
      { instruction: `Proceed to designated parking for ${destinationVenue.name}`, distanceKm: 3, durationMin: 8 },
    ];
  }

  return {
    origin,
    destination: `${destinationVenue.name} (${destCoords})`,
    distanceKm,
    estimatedDurationMin,
    steps,
  };
}

