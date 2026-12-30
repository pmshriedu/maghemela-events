export interface BriefingPoint {
  lead?: string;
  text: string;
  subPoints?: string[];
}

export interface PoliceChapter {
  number: number;
  title: string;
  points: BriefingPoint[];
}

export const POLICE_COVER_INFO = {
  title: "JORETHANG MAGHEY SANKRANTI MELA – 2027",
  planTitle: "POLICE PREPAREDNESS, DEPLOYMENT & ACTION PLAN",
  subtitles: [
    "Law & Order and Crowd Management",
    "Traffic Management and Parking Arrangements",
  ],
  policeLogo: "/sikkimpolice.png",
  melaLogo: "/assets/logo.png",
  deploymentMap: "/deploymentmap.webp",
};

export const POLICE_KEY_FACTS = [
  { value: 329, label: "Police Personnel" },
  { value: 5, label: "Sectors" },
  { value: 3, label: "Shifts" },
  { value: 12, label: "Assistance Booths" },
  { value: 16, label: "Traffic Points" },
];

export const POLICE_CHAPTERS: PoliceChapter[] = [
  {
    number: 1,
    title: "Comprehensive Police Deployment",
    points: [
      {
        text: "Jorethang town divided into five operational sectors, each headed by a designated Sector Officer.",
      },
      {
        text: "Deployment of 329 police personnel, comprising:",
        subPoints: [
          "105 Civil Police/SA/VG/HG personnel.",
          "187 IRBn personnel.",
          "12 Supervisory Officers (ASP/DySP).",
          "25 Duty Officers (PI/SI/ASI).",
        ],
      },
      {
        text: "Round-the-clock deployment through three shifts: 0900–1700 hrs, 1700–0100 hrs and 0100–0900 hrs.",
      },
      {
        text: "Dedicated police personnel deployed at strategic locations, public gathering points and vulnerable areas.",
      },
    ],
  },
  {
    number: 2,
    title: "Police Assistance and Public Facilitation",
    points: [
      {
        text: "Establishment of 12 Police Assistance Booths across the Mela area.",
      },
      {
        text: "Booths strategically positioned near markets, parking areas, taxi stands, playgrounds and other crowded locations.",
      },
      {
        text: "Dedicated personnel shall be deployed at each booth with IRBn support.",
      },
      {
        text: "Provision of contact and wireless communication facilities for prompt public assistance.",
      },
    ],
  },
  {
    number: 3,
    title: "Special Security at Main Venue",
    points: [
      {
        text: "Additional police deployment at the football ground during major cultural programmes and musical nights.",
      },
      {
        text: "Special security arrangements for VVIPs, VIPs and visiting dignitaries.",
      },
      {
        text: "Roof-top security deployment around the football ground to prevent hostile activities.",
      },
      {
        text: "Anti-Sabotage Checks (ASC) by Special Branch, assisted by the Dog Squad.",
      },
      {
        text: "Intelligence gathering and advance sharing of inputs relating to security and law-and-order concerns.",
      },
    ],
  },
  {
    number: 4,
    title: "Traffic Management and Regulation",
    points: [
      {
        text: "Dedicated Traffic Police deployment under the supervision of PI/Traffic.",
      },
      {
        text: "Deployment at 16 identified traffic points covering major junctions, bridges, entry/exit points and parking locations.",
      },
      {
        text: "One-way traffic movement shall be enforced from SNT Traffic Point towards Akkar Bridge via Mahjigaon.",
      },
      {
        text: "Separate parking arrangements shall be made for VIPs and the general public at PM Shri Sr. Sec. School-Jorethang, Mahjigaon Riverbank, and the Food Godown area.",
      },
      {
        text: "Regulation of vehicular movement to ensure smooth traffic flow and pedestrian safety.",
      },
    ],
  },
  {
    number: 5,
    title: "Highway Patrolling",
    points: [
      {
        text: "Dedicated highway patrolling teams deployed on:",
        subPoints: [
          "Jorethang–Melli Road.",
          "Jorethang–Namchi Road.",
        ],
      },
      {
        text: "Additional deployment at 16th Mile Pump Area and Karfectar.",
      },
      {
        text: "Continuous monitoring and regulation of vehicular movement on approach roads to Jorethang.",
      },
    ],
  },
  {
    number: 6,
    title: "Quick Response and Emergency Preparedness",
    points: [
      {
        text: "Deployment of a dedicated Female Quick Reaction Team (QRT).",
      },
      {
        text: "IRBn striking force available at the Police Station during day, evening and night.",
      },
      {
        text: "Dedicated IRBn Anti-Riot contingent kept ready to respond to any law-and-order situation.",
      },
      {
        text: "Day striking teams and designated duty officers deployed for immediate intervention.",
      },
      {
        text: "Round-the-clock supervision through designated senior officers.",
      },
    ],
  },
  {
    number: 7,
    title: "Surveillance and Intelligence",
    points: [
      {
        text: "Deployment of plain-clothes police personnel for discreet surveillance and crime prevention.",
      },
      {
        text: "Special Branch tasked with intelligence collection and monitoring of potential security threats.",
      },
      {
        text: "Drone/repeater operator deployment incorporated into the security arrangement.",
      },
      {
        text: "Continuous monitoring of sensitive and crowded locations.",
      },
    ],
  },
  {
    number: 8,
    title: "Communication and Command & Control",
    points: [
      {
        text: "Jorethang Police Station designated as the central Control Room.",
      },
      {
        text: "Hand-held wireless sets provided to Sector Officers, Police Assistance Booths and patrolling parties.",
      },
      {
        text: "Dedicated wireless call signs and communication channels established.",
      },
      {
        text: "Communication staff deployed to ensure uninterrupted coordination and prompt response.",
      },
      {
        text: "Direct coordination between the Control Room, field units and supervisory officers.",
      },
    ],
  },
  {
    number: 9,
    title: "Coordination with Civil Administration and Emergency Services",
    points: [
      {
        lead: "Magisterial Support:",
        text: "Magisterial arrangements to be ensured throughout the Mela period.",
      },
      {
        lead: "Fire Safety:",
        text: "Fire & Emergency Services to conduct safety inspections of the main stage, temporary shops and other vulnerable locations.",
      },
      {
        lead: "Medical Assistance:",
        text: "Ambulance with a medical team to remain stationed at the main venue.",
      },
      {
        lead: "Rescue Arrangements:",
        text: "Mela Committee to deploy a trained rescue team round the clock, particularly for riverbank emergencies and drowning incidents.",
      },
      {
        lead: "Emergency Recovery:",
        text: "Mela Committee to arrange a towing/recovery crane for emergency operations.",
      },
      {
        lead: "Food Safety:",
        text: "Food & Civil Supplies Department to deploy competent officials to monitor food hygiene and ensure compliance with food safety standards.",
      },
    ],
  },
];

export const TRAFFIC_POINTS = [
  "1. Old Akkar Bridge",
  "2. Akkar Bridge",
  "3. Below Old SDM Office",
  "4. Green Park Exit Point",
  "5. Near Traffic Booth",
  "6. Ground Entry Point",
  "7. Hospital Fatak",
  "8. Near Jorethang PS",
  "9. Power Gate",
  "10. SNT Traffic Point",
  "11. Near Traffic Office",
  "12. Bagar Parking Point",
  "13. Ground Parking Point",
  "14. Suku Garage",
  "15. Old SKM Party Office",
  "16. Mobile",
];
