export interface Homestay {
  id: number;
  name: string;
  address: string;
  rooms: string;
  contact: string;
  type: "homestay" | "hotel";
  description: string;
  amenities: string[];
  remarks?: string;
}

export const HOMESTAYS: Homestay[] = [
  {
    id: 1,
    name: "Kazi Heritage",
    address: "Chakhung",
    rooms: "3 Cottages",
    contact: "6297066016",
    type: "homestay",
    description:
      "Experience traditional Sikkimese hospitality in our heritage cottages surrounded by pristine nature.",
    amenities: [
      "Traditional Architecture",
      "Garden View",
      "Home-cooked Meals",
      "Cultural Experience",
    ],
  },
  {
    id: 2,
    name: "Bamboo Homestay",
    address: "Chakhung",
    rooms: "2 Rooms",
    contact: "8001747954",
    type: "homestay",
    description:
      "Eco-friendly bamboo construction offering a unique and sustainable stay experience.",
    amenities: [
      "Eco-friendly",
      "Bamboo Architecture",
      "Nature Walks",
      "Organic Garden",
    ],
  },
  {
    id: 3,
    name: "Green Wings Homestay",
    address: "Chakhung",
    rooms: "5 Cottages",
    contact: "9907448830",
    type: "homestay",
    description:
      "Spacious cottages with modern amenities while maintaining the charm of traditional Sikkimese hospitality.",
    amenities: ["Spacious Rooms", "Mountain View", "WiFi", "Parking"],
  },
  {
    id: 4,
    name: "Bhotaygroung Homestay",
    address: "Chakhung",
    rooms: "5 Rooms",
    contact: "8967624390",
    type: "homestay",
    description:
      "Family-run homestay offering authentic local experiences and warm hospitality.",
    amenities: [
      "Family-run",
      "Local Cuisine",
      "Cultural Programs",
      "Trekking Guide",
    ],
  },
  {
    id: 5,
    name: "Pine Valley Homestay",
    address: "Mendogaon, Chakhung",
    rooms: "2 Rooms",
    contact: "9046520776",
    type: "homestay",
    description:
      "Nestled in the pine forests, offering tranquility and breathtaking valley views.",
    amenities: ["Pine Forest", "Valley View", "Peaceful", "Bird Watching"],
  },
  {
    id: 6,
    name: "Rewaz Homestay",
    address: "Chakhung",
    rooms: "8 Rooms",
    contact: "8617640188",
    type: "homestay",
    description:
      "Largest homestay in the area with excellent facilities and traditional Sikkimese architecture.",
    amenities: [
      "Large Property",
      "Multiple Rooms",
      "Traditional Design",
      "Group Friendly",
    ],
  },
  {
    id: 7,
    name: "Rai Homestay",
    address: "Zoom Namrik",
    rooms: "3 Rooms",
    contact: "8170948458",
    type: "homestay",
    description:
      "Peaceful retreat away from the crowds, perfect for a quiet and serene experience.",
    amenities: [
      "Peaceful",
      "Scenic Location",
      "Personal Attention",
      "Local Guide",
    ],
  },
];

export const HOTELS: Homestay[] = [
  {
    id: 8,
    name: "Hotel Heritage",
    address: "3rd Lane, Jorethang",
    rooms: "8 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    remarks: "Only Advance Booking",
    description: "Premium hotel with modern amenities and traditional charm.",
    amenities: ["Premium Service", "Modern Amenities", "Restaurant", "WiFi"],
  },
  {
    id: 9,
    name: "Hotel Doklam",
    address: "Sisney, West Sikkim",
    rooms: "6 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    remarks: "Only Advance Booking",
    description:
      "Comfortable accommodation with beautiful views of the surrounding hills.",
    amenities: [
      "Hill View",
      "Comfortable Rooms",
      "Room Service",
      "Travel Desk",
    ],
  },
  {
    id: 10,
    name: "Hotel Puspanjali",
    address: "3rd Lane, Jorethang",
    rooms: "13 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Well-established hotel offering comfortable stays with modern facilities.",
    amenities: ["Established", "Modern Facilities", "Restaurant", "Parking"],
  },
  {
    id: 11,
    name: "Building Lounge",
    address: "Chakhung, West District",
    rooms: "4 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Boutique accommodation with personalized service and modern comfort.",
    amenities: ["Boutique", "Personalized Service", "Modern Comfort", "WiFi"],
  },
  {
    id: 12,
    name: "Captain Hotel",
    address: "Majhi Gaon, Jorethang",
    rooms: "12 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Centrally located hotel with easy access to local attractions and amenities.",
    amenities: [
      "Central Location",
      "Easy Access",
      "Restaurant",
      "Travel Assistance",
    ],
  },
  {
    id: 13,
    name: "Zoom Amenity Centre",
    address: "Sal Dara, Zoom Busty",
    rooms: "4 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Modern amenity center offering comfortable accommodation and facilities.",
    amenities: ["Modern Amenities", "Facilities", "Clean Rooms", "Service"],
  },
  {
    id: 14,
    name: "Hotel Kohinoor",
    address: "Jorethang",
    rooms: "11 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Popular hotel known for its hospitality and convenient location.",
    amenities: ["Popular", "Good Hospitality", "Convenient", "Restaurant"],
  },
  {
    id: 15,
    name: "Hotel Rock Home",
    address: "Masjid Lane, Jorethang",
    rooms: "13 Rooms",
    contact: "Contact for booking",
    type: "hotel",
    remarks: "Only Advance Booking",
    description:
      "Modern hotel with comfortable accommodations and excellent service.",
    amenities: ["Modern", "Comfortable", "Excellent Service", "WiFi"],
  },
];

export const ALL_ACCOMMODATIONS = [...HOMESTAYS, ...HOTELS];
