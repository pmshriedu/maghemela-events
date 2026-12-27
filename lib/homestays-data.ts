export type AccommodationArea =
  | "Chakhung"
  | "Jorethang"
  | "Sisney"
  | "Zoom"
  | "Samatar"
  | "Baiguney";

export interface Homestay {
  id: number;
  dbId?: string;
  slug: string;
  name: string;
  address: string;
  area?: AccommodationArea | string;
  rooms: string;
  roomCount: number;
  contactName?: string;
  contact: string;
  type: "homestay" | "hotel";
  description: string;
  amenities: string[];
  remarks?: string;
  highlights?: string[];
  stayGuidance?: string;
  mainImage?: string | null;
  galleryImages?: string[];
}

export const HOMESTAYS: Homestay[] = [
  {
    id: 1,
    slug: "kazi-heritage",
    name: "Kazi Heritage",
    address: "Chakhung",
    area: "Chakhung",
    rooms: "3 Cottages",
    roomCount: 3,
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
    highlights: [
      "Independent heritage cottages nestled in serene greenery",
      "Authentic Sikkimese home-cooked meals prepared by hosts",
      "Warm cultural immersion ideal for families and small groups",
    ],
    stayGuidance:
      "Contact the host directly by phone to reserve cottages ahead of the Jan 15–22 Maghey Sankranti Mela rush.",
  },
  {
    id: 2,
    slug: "bamboo-homestay",
    name: "Bamboo Homestay",
    address: "Chakhung",
    area: "Chakhung",
    rooms: "2 Rooms",
    roomCount: 2,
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
    highlights: [
      "Handcrafted eco-friendly bamboo interiors and vernacular design",
      "Organic kitchen garden and guided village nature walks",
      "Intimate 2-room stay suited for couples and solo travelers",
    ],
    stayGuidance:
      "With 2 cozy rooms available, calling early is recommended during peak festival dates.",
  },
  {
    id: 3,
    slug: "green-wings-homestay",
    name: "Green Wings Homestay",
    address: "Chakhung",
    area: "Chakhung",
    rooms: "5 Cottages",
    roomCount: 5,
    contact: "9907448830",
    type: "homestay",
    description:
      "Spacious cottages with modern amenities while maintaining the charm of traditional Sikkimese hospitality.",
    amenities: ["Spacious Rooms", "Mountain View", "WiFi", "Parking"],
    highlights: [
      "5 spacious cottages blending hillside views with modern comfort",
      "On-site parking and reliable WiFi connectivity",
      "Great option for families or groups traveling by private vehicle",
    ],
    stayGuidance:
      "Reach the host directly for cottage availability, meal preferences, and parking confirmation.",
  },
  {
    id: 4,
    slug: "bhotaygroung-homestay",
    name: "Bhotaygroung Homestay",
    address: "Chakhung",
    area: "Chakhung",
    rooms: "5 Rooms",
    roomCount: 5,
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
    highlights: [
      "Warm family-hosted stay with local culinary specialties",
      "Access to local trekking routes and Chakhung cultural programs",
      "5 comfortable rooms accommodating festival groups",
    ],
    stayGuidance:
      "Call the host directly to inquire about room availability, local cuisine, and guided trail walks.",
  },
  {
    id: 5,
    slug: "pine-valley-homestay",
    name: "Pine Valley Homestay",
    address: "Mendogaon, Chakhung",
    area: "Chakhung",
    rooms: "2 Rooms",
    roomCount: 2,
    contact: "9046520776",
    type: "homestay",
    description:
      "Nestled in the pine forests, offering tranquility and breathtaking valley views.",
    amenities: ["Pine Forest", "Valley View", "Peaceful", "Bird Watching"],
    highlights: [
      "Set beside quiet pine forests in Mendogaon with scenic valley views",
      "Peaceful retreat for morning bird watching and relaxation after mela events",
      "2 quiet rooms in a serene hillside setting",
    ],
    stayGuidance:
      "Limited to 2 rooms — call the host ahead to arrange directions to Mendogaon and confirm dates.",
  },
  {
    id: 6,
    slug: "rewaz-homestay",
    name: "Rewaz Homestay",
    address: "Chakhung",
    area: "Chakhung",
    rooms: "8 Rooms",
    roomCount: 8,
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
    highlights: [
      "8-room heritage property tailored for larger festival groups and delegations",
      "Traditional Sikkimese architectural styling across spacious grounds",
      "Ideal base for cultural troupes and extended family visits",
    ],
    stayGuidance:
      "Call directly to check multi-room group bookings for Jan 15–22 festival week.",
  },
  {
    id: 7,
    slug: "rai-homestay",
    name: "Rai Homestay",
    address: "Zoom Namrik",
    area: "Zoom",
    rooms: "3 Rooms",
    roomCount: 3,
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
    highlights: [
      "Tranquil village atmosphere in Zoom Namrik away from town bustle",
      "Personalized host hospitality and local sightseeing assistance",
      "3 well-kept rooms surrounded by scenic West Sikkim hills",
    ],
    stayGuidance:
      "Call the host directly for local route details to Zoom Namrik and stay bookings.",
  },
];

export const HOTELS: Homestay[] = [
  {
    id: 8,
    slug: "hotel-ratnagiri",
    name: "Hotel Ratnagiri",
    address: "Behind Nima Departmental Store, Jorethang",
    area: "Jorethang",
    rooms: "3 Rooms",
    roomCount: 3,
    contactName: "Ajay Rai",
    contact: "7908128787",
    type: "hotel",
    description:
      "Cozy central hotel tucked just behind Nima Departmental Store, within easy walking distance of Jorethang market and mela venues.",
    amenities: ["Central Location", "WiFi", "Room Service", "Easy Market Access"],
    highlights: [
      "Quiet lane behind Nima Departmental Store in central Jorethang",
      "Managed directly by owner/contact Ajay Rai for prompt local assistance",
      "Convenient 3-room lodge for solo travelers and small families",
    ],
    stayGuidance:
      "Call Ajay Rai (+91 79081 28787) directly to check room availability during Jan 15–22.",
  },
  {
    id: 9,
    slug: "anaya-regency-above-sbs",
    name: "Anaya Regency (Above SBS)",
    address: "Above SBS, Jorethang",
    area: "Jorethang",
    rooms: "13 Rooms",
    roomCount: 13,
    contactName: "Roshan Agarwal",
    contact: "9563910051/9242156294",
    type: "hotel",
    description:
      "Well-appointed 13-room hotel situated above State Bank of Sikkim (SBS), offering convenient access to Jorethang Bazaar and festival grounds.",
    amenities: ["Central Location", "Modern Rooms", "WiFi", "Group Friendly"],
    highlights: [
      "Prime landmark location right above SBS in Jorethang town",
      "13 comfortable rooms suitable for families and touring groups",
      "Dual booking contact lines handled by Roshan Agarwal",
    ],
    stayGuidance:
      "Call Roshan Agarwal on 9563910051 or 9242156294 to confirm your stay dates.",
  },
  {
    id: 10,
    slug: "anaya-regency-lic-building",
    name: "Anaya Regency (LIC Building)",
    address: "LIC Building, Jorethang",
    area: "Jorethang",
    rooms: "4 Rooms",
    roomCount: 4,
    contactName: "Roshan Agarwal",
    contact: "9563910051/9242156294",
    type: "hotel",
    description:
      "Compact 4-room wing of Anaya Regency located at the LIC Building in Jorethang, ideal for quick town and transport connectivity.",
    amenities: ["Central Location", "Clean Rooms", "WiFi", "Easy Access"],
    highlights: [
      "Accessible downtown setting at the LIC Building, Jorethang",
      "4 comfortable rooms managed by the Anaya Regency hospitality team",
      "Steps away from local eateries, banks, and mela shuttle routes",
    ],
    stayGuidance:
      "Contact Roshan Agarwal on 9563910051 or 9242156294 for LIC Building room availability.",
  },
  {
    id: 11,
    slug: "deep-lodge",
    name: "Deep Lodge",
    address: "Beside Jorethang Stadium, Jorethang",
    area: "Jorethang",
    rooms: "7 Rooms",
    roomCount: 7,
    contactName: "Anil Chettri",
    contact: "8617341067",
    type: "hotel",
    description:
      "Convenient lodge right beside Jorethang Football Stadium, ideal for sports fans, tournament teams, and mela visitors.",
    amenities: ["Stadium Adjacent", "Comfortable Rooms", "Room Service", "Easy Access"],
    highlights: [
      "Located right next to the Renovated Jorethang Football Stadium",
      "Ideal for Gold Cup Football Tournament spectators and visiting teams",
      "7 rooms with direct host support from Anil Chettri",
    ],
    stayGuidance:
      "Call Anil Chettri (+91 86173 41067) early, especially during Chief Minister's Gold Cup match days.",
  },
  {
    id: 12,
    slug: "hotel-pushpanjali",
    name: "Hotel Pushpanjali",
    address: "3rd Lane, near Parking Plaza, Jorethang",
    area: "Jorethang",
    rooms: "13 Rooms",
    roomCount: 13,
    contactName: "Sannak Gurung",
    contact: "8370821555",
    type: "hotel",
    description:
      "Well-established 13-room hotel on 3rd Lane near Parking Plaza offering comfortable stays and modern facilities in town.",
    amenities: ["Near Parking Plaza", "Modern Facilities", "Restaurant", "Central Location"],
    highlights: [
      "Located on 3rd Lane right beside the Jorethang Parking Plaza",
      "13 well-maintained rooms convenient for drivers and families",
      "Quick walking access to Main Cultural Stage and bazaar stalls",
    ],
    stayGuidance:
      "Call Sannak Gurung (+91 83708 21555) directly for Jan 15–22 festival reservations.",
  },
  {
    id: 13,
    slug: "annie-heem",
    name: "Annie Heem",
    address: "Opposite Sunny Mandir, Jorethang",
    area: "Jorethang",
    rooms: "12 Rooms",
    roomCount: 12,
    contactName: "Sushma Subba",
    contact: "9609859956",
    type: "hotel",
    description:
      "Welcoming 12-room hotel situated opposite Sunny Mandir, combining peaceful surroundings with direct access to town.",
    amenities: ["Comfortable Rooms", "Group Friendly", "Family-run", "Room Service"],
    highlights: [
      "Landmark location right opposite Sunny Mandir, Jorethang",
      "12 spacious rooms suited for both families and festival groups",
      "Warm hospitality managed by Sushma Subba",
    ],
    stayGuidance:
      "Reach Sushma Subba directly at +91 96098 59956 to reserve your stay.",
  },
  {
    id: 14,
    slug: "annie-heem-b",
    name: "Annie Heem B",
    address: "Near Sanjeevani Medical Store, Jorethang",
    area: "Jorethang",
    rooms: "7 Rooms",
    roomCount: 7,
    contactName: "Suk Man Subba",
    contact: "9434208225",
    type: "hotel",
    description:
      "Reliable 7-room sister lodge near Sanjeevani Medical Store, offering a comfortable base close to Jorethang amenities.",
    amenities: ["Clean Rooms", "Central Location", "Room Service", "Easy Access"],
    highlights: [
      "Easy-to-locate landmark near Sanjeevani Medical Store in Jorethang",
      "7 neat rooms accommodating families and visiting travelers",
      "Direct contact available with Suk Man Subba",
    ],
    stayGuidance:
      "Call Suk Man Subba (+91 94342 08225) for room availability and check-in timing.",
  },
  {
    id: 15,
    slug: "dzongri-hotel",
    name: "Dzongri Hotel",
    address: "3rd Lane, Jorethang",
    area: "Jorethang",
    rooms: "16 Rooms",
    roomCount: 16,
    contactName: "Adarsh Gurung (Manager)",
    contact: "8918122353",
    type: "hotel",
    description:
      "One of Jorethang's larger town hotels with 16 rooms on 3rd Lane, tailored for festival visitors and larger travel parties.",
    amenities: ["Large Property", "Group Friendly", "Central Location", "WiFi"],
    highlights: [
      "16 rooms centrally positioned on 3rd Lane, Jorethang",
      "Well-suited for large groups, delegates, and performing artists",
      "Managed on-site by Adarsh Gurung (Manager)",
    ],
    stayGuidance:
      "Contact Manager Adarsh Gurung (+91 89181 22353) directly for group or individual bookings.",
  },
  {
    id: 16,
    slug: "hotel-new-view",
    name: "Hotel New View",
    address: "Opposite Mochi Line, Jorethang",
    area: "Jorethang",
    rooms: "10 Rooms",
    roomCount: 10,
    contactName: "Dil Kumari Pradhan",
    contact: "6295006842",
    type: "hotel",
    description:
      "Established 10-room hotel opposite Mochi Line with convenient pedestrian access to central markets and festival events.",
    amenities: ["Central Location", "Comfortable Rooms", "Room Service", "Easy Access"],
    highlights: [
      "Situated opposite Mochi Line in the bustling heart of Jorethang",
      "10 rooms providing straightforward, comfortable festival stays",
      "Direct host coordination via Dil Kumari Pradhan",
    ],
    stayGuidance:
      "Call Dil Kumari Pradhan (+91 62950 06842) ahead of Maghey Sankranti Mela week.",
  },
  {
    id: 17,
    slug: "hotel-aditya",
    name: "Hotel Aditya",
    address: "Opposite Green Park, Jorethang",
    area: "Jorethang",
    rooms: "3 Rooms",
    roomCount: 3,
    contactName: "Uttam Ghosh",
    contact: "9832342274",
    type: "hotel",
    description:
      "Intimate 3-room hotel facing Green Park in Jorethang, offering easy access to transport stands and festival avenues.",
    amenities: ["Park Facing", "Clean Rooms", "Central Location", "Easy Access"],
    highlights: [
      "Facing Green Park in a well-connected part of Jorethang",
      "Quiet 3-room stay hosted by Uttam Ghosh",
      "Walking distance to shops and main mela entrance",
    ],
    stayGuidance:
      "Limited 3-room inventory — call Uttam Ghosh (+91 98323 42274) early to book.",
  },
  {
    id: 18,
    slug: "janta-hotel",
    name: "Janta Hotel",
    address: "Opposite Green Park, Jorethang",
    area: "Jorethang",
    rooms: "4 Rooms",
    roomCount: 4,
    contactName: "K.P. Bhutia",
    contact: "9002241555",
    type: "hotel",
    description:
      "Friendly 4-room lodge opposite Green Park, offering budget-friendly and practical convenience near Jorethang's main thoroughfare.",
    amenities: ["Park Facing", "Budget Friendly", "Central Location", "Easy Access"],
    highlights: [
      "Located right opposite Green Park, Jorethang",
      "4 practical rooms managed by K.P. Bhutia",
      "Quick access to morning market and festival grounds",
    ],
    stayGuidance:
      "Call K.P. Bhutia (+91 90022 41555) directly for rates and room confirmation.",
  },
  {
    id: 19,
    slug: "heritage-lodge",
    name: "Heritage Lodge",
    address: "Near Panchasheel Bhawan, Jorethang",
    area: "Jorethang",
    rooms: "11 Rooms",
    roomCount: 11,
    contactName: "Sanju Rai",
    contact: "7477661888",
    type: "hotel",
    remarks: "Only Advance Booking",
    description:
      "Trusted heritage hospitality near Panchasheel Bhawan (also referenced as Hotel Heritage) offering 11 rooms with modern amenities and traditional charm.",
    amenities: ["Premium Service", "Modern Amenities", "Restaurant", "WiFi"],
    highlights: [
      "Prime Jorethang location near Panchasheel Bhawan & 3rd Lane",
      "11 comfortable rooms suited for families and visiting guests",
      "Advance booking coordination via Sanju Rai",
    ],
    stayGuidance:
      "Only advance bookings preferred during festival week. Call Sanju Rai (+91 74776 61888) ahead of arrival.",
  },
  {
    id: 20,
    slug: "hotel-rochome",
    name: "Hotel Rochome (Rock Home)",
    address: "Near Panchasheel Bhawan / Masjid Lane, Jorethang",
    area: "Jorethang",
    rooms: "10 Rooms",
    roomCount: 10,
    contactName: "Pranita Chettri",
    contact: "7001959794",
    type: "hotel",
    remarks: "Only Advance Booking",
    description:
      "Modern 10-room hotel near Panchasheel Bhawan & Masjid Lane offering comfortable accommodations and attentive service.",
    amenities: ["Modern Comfort", "WiFi", "Central Location", "Room Service"],
    highlights: [
      "10 well-furnished rooms near Panchasheel Bhawan in Jorethang",
      "Close to festival entry gates and public transport hubs",
      "Direct booking desk contact with Pranita Chettri",
    ],
    stayGuidance:
      "Advance bookings recommended — call Pranita Chettri (+91 70019 59794) before travel.",
  },
  {
    id: 21,
    slug: "hotel-kohinoor",
    name: "Hotel Kohinoor",
    address: "Near Panchasheel Bhawan, Jorethang",
    area: "Jorethang",
    rooms: "11 Rooms",
    roomCount: 11,
    contactName: "Jitakchar Silwal",
    contact: "8670579273",
    type: "hotel",
    description:
      "Popular 11-room hotel near Panchasheel Bhawan known for reliable hospitality, dining convenience, and central location.",
    amenities: ["Popular", "Good Hospitality", "Central Location", "Restaurant"],
    highlights: [
      "Trusted 11-room property near Panchasheel Bhawan, Jorethang",
      "Dining convenience and easy market & main stage access",
      "Direct inquiry with Jitakchar Silwal",
    ],
    stayGuidance:
      "Call Jitakchar Silwal (+91 86705 79273) directly for room availability during Jan 15–22.",
  },
  {
    id: 22,
    slug: "hotel-laxmi",
    name: "Hotel Laxmi",
    address: "Near Panchasheel Bhawan, Jorethang",
    area: "Jorethang",
    rooms: "4 Rooms",
    roomCount: 4,
    contactName: "Ninuta Rai",
    contact: "6297088891",
    type: "hotel",
    description:
      "Cozy 4-room town hotel located near Panchasheel Bhawan, ideal for festival attendees seeking quick foot access to Jorethang venues.",
    amenities: ["Central Location", "Clean Rooms", "Family-run", "Easy Access"],
    highlights: [
      "Accessible central location near Panchasheel Bhawan",
      "4 tidy rooms hosted by Ninuta Rai",
      "Convenient base for shopping and evening concerts",
    ],
    stayGuidance:
      "Contact Ninuta Rai (+91 62970 88891) directly to check dates and room rates.",
  },
  {
    id: 23,
    slug: "hotel-selina",
    name: "Hotel Selina",
    address: "Old Taxi Stand, Jorethang",
    area: "Jorethang",
    rooms: "4 Rooms",
    roomCount: 4,
    contactName: "Bikram Rai",
    contact: "7872982640",
    type: "hotel",
    description:
      "Convenient 4-room stay right at the Old Taxi Stand, making arrival from Siliguri, Gangtok, Darjeeling, or Namchi effortless.",
    amenities: ["Transit Hub", "Central Location", "Clean Rooms", "Easy Access"],
    highlights: [
      "Right beside Jorethang Old Taxi Stand for hassle-free arrival",
      "4 rooms suitable for short festival stays and transit guests",
      "Managed by Bikram Rai",
    ],
    stayGuidance:
      "Call Bikram Rai (+91 78729 82640) directly to reserve a room near the taxi hub.",
  },
  {
    id: 24,
    slug: "hotel-roovas",
    name: "Hotel Roovas",
    address: "Beside Garib Utthan Bhawan, Jorethang",
    area: "Jorethang",
    rooms: "11 Rooms",
    roomCount: 11,
    contactName: "Bikram Rai",
    contact: "9733230695",
    type: "hotel",
    description:
      "Spacious 11-room hotel situated beside Garib Utthan Bhawan, offering comfortable town lodging for families and festival groups.",
    amenities: ["Group Friendly", "Spacious Rooms", "Central Location", "Room Service"],
    highlights: [
      "11 rooms right beside Garib Utthan Bhawan in Jorethang",
      "Well-suited for family groups and out-of-state visitors",
      "Direct assistance from Bikram Rai",
    ],
    stayGuidance:
      "Call Bikram Rai (+91 97332 30695) directly for Jan 15–22 reservations.",
  },
  {
    id: 25,
    slug: "melang-lodge",
    name: "Melang Lodge",
    address: "Behind Sabji Mandi, Jorethang",
    area: "Jorethang",
    rooms: "3 Rooms",
    roomCount: 3,
    contactName: "Rudra Gurung",
    contact: "9735055725",
    type: "hotel",
    description:
      "Simple and convenient 3-room lodge behind Sabji Mandi, steps away from local markets and Jorethang town center.",
    amenities: ["Market Adjacent", "Budget Friendly", "Clean Rooms", "Easy Access"],
    highlights: [
      "Convenient central spot behind Jorethang Sabji Mandi",
      "3 quiet rooms managed by Rudra Gurung",
      "Easy pedestrian access to bazaar and riverfront roads",
    ],
    stayGuidance:
      "Call Rudra Gurung (+91 97350 55725) directly to confirm room availability.",
  },
  {
    id: 26,
    slug: "hotel-appolo",
    name: "Hotel Appolo",
    address: "Bagar Road, Jorethang",
    area: "Jorethang",
    rooms: "3 Rooms",
    roomCount: 3,
    contactName: "Chabilal Sharma",
    contact: "8860653102",
    type: "hotel",
    description:
      "Compact 3-room town lodge located along Bagar Road, offering practical proximity to Jorethang's festival corridors.",
    amenities: ["Central Location", "Clean Rooms", "Room Service", "Easy Access"],
    highlights: [
      "Situated on Bagar Road in Jorethang",
      "3 comfortable rooms with direct host support from Chabilal Sharma",
      "Short walk to river ghats and fairground entrances",
    ],
    stayGuidance:
      "Call Chabilal Sharma (+91 88606 53102) directly to book in advance.",
  },
  {
    id: 27,
    slug: "hotel-namgyal",
    name: "Hotel Namgyal",
    address: "Near Akar Bridge, Jorethang",
    area: "Jorethang",
    rooms: "9 Rooms",
    roomCount: 9,
    contactName: "Samir Tamang (Manager)",
    contact: "9749459975",
    type: "hotel",
    description:
      "Well-located 9-room hotel near Akar Bridge spanning the Rangeet River, offering swift entry to both Nayabazar and Kalimpong/Darjeeling approach roads.",
    amenities: ["Riverside Access", "Spacious Rooms", "Group Friendly", "Travel Desk"],
    highlights: [
      "Landmark position near Akar Bridge over the Rangeet River",
      "9 rooms accommodating couples, families, and groups",
      "Managed by Samir Tamang (Manager)",
    ],
    stayGuidance:
      "Contact Manager Samir Tamang (+91 97494 59975) directly for room availability.",
  },
  {
    id: 28,
    slug: "hotel-shilton",
    name: "Hotel Shilton",
    address: "Opposite Green Park, Jorethang",
    area: "Jorethang",
    rooms: "5 Rooms",
    roomCount: 5,
    contactName: "Samir Tamang (Manager)",
    contact: "9749459975",
    type: "hotel",
    description:
      "Neat 5-room hotel opposite Green Park in Jorethang, offering convenient lodging right in the center of town.",
    amenities: ["Park Facing", "Central Location", "WiFi", "Room Service"],
    highlights: [
      "Directly opposite Green Park in central Jorethang",
      "5 clean rooms managed by Samir Tamang (Manager)",
      "Steps away from cafes, pharmacies, and festival grounds",
    ],
    stayGuidance:
      "Reach Manager Samir Tamang at +91 97494 59975 for bookings and check-in timing.",
  },
  {
    id: 29,
    slug: "fire-fusion",
    name: "Fire Fusion",
    address: "Below Capital University, Jorethang",
    area: "Jorethang",
    rooms: "3 Rooms",
    roomCount: 3,
    contactName: "Purnima Subba",
    contact: "8967555395",
    type: "hotel",
    description:
      "Contemporary 3-room stay situated below Capital University, providing a cozy retreat close to town roads.",
    amenities: ["Modern Stay", "Clean Rooms", "Peaceful", "Easy Access"],
    highlights: [
      "Easy landmark below Capital University in Jorethang",
      "3 modern rooms hosted by Purnima Subba",
      "Suited for young travelers and couples attending concerts",
    ],
    stayGuidance:
      "Call Purnima Subba (+91 89675 55395) to check availability for your travel dates.",
  },
  {
    id: 30,
    slug: "hotel-dokhlam",
    name: "Hotel Dokhlam",
    address: "Sisney, beside Petrol Pump, West Sikkim",
    area: "Sisney",
    rooms: "7 Rooms",
    roomCount: 7,
    contactName: "Biswajeet Roy",
    contact: "9641279506",
    type: "hotel",
    remarks: "Only Advance Booking",
    description:
      "Comfortable 7-room hill-view accommodation at Sisney beside the petrol pump, offering scenic calm along the highway just outside Jorethang.",
    amenities: ["Hill View", "Comfortable Rooms", "Room Service", "Parking"],
    highlights: [
      "Scenic hill views at Sisney, easy to spot beside the petrol pump",
      "7 comfortable rooms with room service and highway convenience",
      "Direct contact via Biswajeet Roy for advance confirmation",
    ],
    stayGuidance:
      "Advance booking preferred — call Biswajeet Roy (+91 96412 79506) prior to arrival.",
  },
  {
    id: 31,
    slug: "barn-owl",
    name: "Barn Owl",
    address: "Samatar",
    area: "Samatar",
    rooms: "5 Rooms",
    roomCount: 5,
    contactName: "Rudra Gurung",
    contact: "9735055725",
    type: "hotel",
    description:
      "Quiet hillside stay in Samatar featuring 5 rooms amidst peaceful natural surroundings near Jorethang.",
    amenities: ["Hillside Setting", "Peaceful", "Nature View", "Parking"],
    highlights: [
      "Serene Samatar hillside setting away from evening traffic",
      "5 cozy rooms ideal for relaxing after busy mela days",
      "Hosted by Rudra Gurung",
    ],
    stayGuidance:
      "Call Rudra Gurung (+91 97350 55725) for route guidance to Samatar and reservations.",
  },
  {
    id: 32,
    slug: "simala-retreat",
    name: "Simala Retreat",
    address: "Baiguney",
    area: "Baiguney",
    rooms: "50 Rooms",
    roomCount: 50,
    contactName: "Mr. Faruque (Manager)",
    contact: "8016661272",
    type: "hotel",
    description:
      "Full-scale 50-room retreat in scenic Baiguney along the Rangeet valley, ideal for large delegations, families, and resort-style festival stays.",
    amenities: [
      "Large Property",
      "Resort Comfort",
      "Restaurant",
      "Parking",
    ],
    highlights: [
      "50 rooms at Baiguney — largest listed accommodation property near Jorethang",
      "Spacious grounds ideal for large groups, VIP guests, and family retreats",
      "Managed on-site by Mr. Faruque (Manager)",
    ],
    stayGuidance:
      "Call Manager Mr. Faruque (+91 80166 61272) for individual or group block bookings.",
  },
  {
    id: 33,
    slug: "building-lounge",
    name: "Building Lounge",
    address: "Chakhung, West District",
    area: "Chakhung",
    rooms: "4 Rooms",
    roomCount: 4,
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Boutique accommodation with personalized service and modern comfort.",
    amenities: ["Boutique", "Personalized Service", "Modern Comfort", "WiFi"],
    highlights: [
      "Boutique 4-room lodge offering quiet comfort in Chakhung",
      "WiFi enabled with personalized guest care",
      "Suitable for visitors seeking a calm boutique stay",
    ],
    stayGuidance:
      "For reservations and local directions, reach out via the Festival Helpline (+91 6296 796 429) or email contact@magheymela.in.",
  },
  {
    id: 34,
    slug: "captain-hotel",
    name: "Captain Hotel",
    address: "Majhi Gaon, Jorethang",
    area: "Jorethang",
    rooms: "12 Rooms",
    roomCount: 12,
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
    highlights: [
      "12-room central property at Majhi Gaon, Jorethang",
      "In-house restaurant and local travel assistance for festival guests",
      "Easy connectivity to Triveni confluence and football stadium",
    ],
    stayGuidance:
      "High festival demand in central Jorethang — coordinate advance inquiries via +91 6296 796 429.",
  },
  {
    id: 35,
    slug: "zoom-amenity-centre",
    name: "Zoom Amenity Centre",
    address: "Sal Dara, Zoom Busty",
    area: "Zoom",
    rooms: "4 Rooms",
    roomCount: 4,
    contact: "Contact for booking",
    type: "hotel",
    description:
      "Modern amenity center offering comfortable accommodation and facilities.",
    amenities: ["Modern Amenities", "Facilities", "Clean Rooms", "Service"],
    highlights: [
      "Clean, modern 4-room stay situated at Sal Dara, Zoom Busty",
      "Essential visitor facilities in a scenic hillside locality",
      "Good option when central Jorethang rooms are full",
    ],
    stayGuidance:
      "Reach out to the Festival Helpline (+91 6296 796 429) for booking coordination.",
  },
];

export const ALL_ACCOMMODATIONS: Homestay[] = [...HOMESTAYS, ...HOTELS];
