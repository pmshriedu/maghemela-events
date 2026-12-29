export type ShiftKey = "1st" | "2nd" | "3rd";

export interface DutyOfficerContact {
  role?: string;
  name: string;
  phone?: string;
  note?: string;
}

export interface ShiftAssignment {
  shiftKey: ShiftKey;
  shiftLabel: string;
  timing: string;
  personnel: DutyOfficerContact[];
  irbnNote?: string;
}

export interface DutyBooth {
  id: string;
  boothNumber?: string;
  title: string;
  location: string;
  shifts: ShiftAssignment[];
  footerNote?: string;
}

export interface SectorDeployment {
  id: string;
  sectorCode: string;
  title: string;
  area: string;
  officers: DutyOfficerContact[];
  additionalDeployment?: string;
  booths: DutyBooth[];
}

export interface PatrollingUnit {
  id: string;
  number: string;
  title: string;
  inChargeName: string;
  inChargePhone: string;
  teamNote?: string;
  deployment: string;
}

export interface DutyRosterGroup {
  id: string;
  number?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  personnel: DutyOfficerContact[];
}

export const SHIFT_META: Record<
  ShiftKey,
  { label: string; shortLabel: string; timing: string }
> = {
  "1st": {
    label: "1st PARA",
    shortLabel: "1st Shift",
    timing: "0900Hrs–1700Hrs",
  },
  "2nd": {
    label: "2nd PARA",
    shortLabel: "2nd Shift",
    timing: "1700Hrs–0100Hrs",
  },
  "3rd": {
    label: "3rd PARA",
    shortLabel: "3rd Shift",
    timing: "0100Hrs–0900Hrs",
  },
};

export const DUTY_BOOTH_SECTORS: SectorDeployment[] = [
  {
    id: "sector-1",
    sectorCode: "SECTOR-I",
    title: "Sector I",
    area: "Old Soreng Stand Area including Jorethang Namchi Road",
    officers: [
      {
        role: "Sector Officer",
        name: "ASI Sanjay Kumar Rai",
        phone: "8348816334",
      },
    ],
    booths: [
      {
        id: "booth-01",
        boothNumber: "01",
        title: "Booth No. 01",
        location: "In front of Kohinoor Hotel",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: LNK Neera Devi Sharma", phone: "8768038747" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: WCT Ranju Dhamala", phone: "7076949808" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: LNK Karma Pintso Bhutia", phone: "8116413430" }],
          },
        ],
      },
      {
        id: "booth-02",
        boothNumber: "02",
        title: "Booth No. 02",
        location: "Above New Public Toilet",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: HC Devi Rai", phone: "9733060503" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: WCT Sita Gurung", phone: "7679337543" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: LNK Diwas Manger", phone: "7908164192" }],
          },
        ],
      },
      {
        id: "booth-03",
        boothNumber: "03",
        title: "Booth No. 03 Akar Booth",
        location: "Existing Booth",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: WLNK Ratna Kumari Rai", phone: "9733255627" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: NK Dilip Rai", phone: "9832073898" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: SA Yogesh Manger", phone: "8918334626" }],
          },
        ],
      },
    ],
  },
  {
    id: "sector-2",
    sectorCode: "SECTOR-II",
    title: "Sector II – Main Venue",
    area: "Jorethang Play Ground / Bangay Bazar",
    officers: [
      {
        role: "Sector Officer",
        name: "PI Rinzing D Lepcha",
        phone: "8509664995",
      },
      {
        role: "Sub Sector Officer",
        name: "ASI Arjun Kumar Pradhan",
        phone: "9647783289",
      },
    ],
    additionalDeployment: "01 Platoon IRBn from Manglay.",
    booths: [
      {
        id: "main-venue-post",
        title: "Main Venue Ground Deployment",
        location: "Jorethang Play Ground / Bangay Bazar",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            irbnNote: "Additional deployment: 01 Platoon IRBn from Pipal ay.",
            personnel: [
              { name: "ASI Tenzing G. Bhutia", phone: "8967491787" },
              { name: "HC Pratap Singh Tamang", phone: "7063287965" },
              { name: "WCT Uden Bhutia", phone: "9339790252" },
            ],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            irbnNote: "Additional deployment: 01 Platoon IRBn from Pipal ay.",
            personnel: [
              { name: "HC Chavin Majhi", phone: "8918514269" },
              { name: "WLNK Pabitra Darnal", phone: "9382747368" },
              { name: "SA Ramala Pradhan", phone: "8932925876" },
            ],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            irbnNote: "Additional deployment: 01 Platoon IRBn from Pipal ay.",
            personnel: [
              { name: "NK Narendra Gurung", phone: "7430848418" },
              { name: "LNK Arjun Chettri", phone: "9733368215" },
              { name: "WCT Puja Tamang", phone: "8653458808" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "sector-3",
    sectorCode: "SECTOR-III",
    title: "Sector III",
    area: "Bazar Lane / Galli No. 1 & 2 covering Fountain Corner & MG Marg",
    officers: [
      {
        role: "Sector Officer",
        name: "ASI Bhim Prasad Nepal",
        phone: "9647851784",
      },
    ],
    booths: [
      {
        id: "booth-04",
        boothNumber: "04",
        title: "Booth No. 04",
        location: "In Front of Jai Enterprise",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: HC Sonam Sherpa", phone: "9775910060" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: NK Deo Prakash Pradhan", phone: "8370855323" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: LNK Manjay Thapa", phone: "9775155028" }],
          },
        ],
      },
      {
        id: "booth-05",
        boothNumber: "05",
        title: "Booth No. 05",
        location: "In Front of Suraj Hotel",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "WCT Sangay Doma Tamang", phone: "9734296464" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "WCT Dawa Gurung", phone: "8372976419" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "WCT Dawa Lhamu Lepcha", phone: "8927677224" }],
          },
        ],
      },
      {
        id: "booth-06",
        boothNumber: "06",
        title: "Booth No. 06 (Aama Suvidha Ghar)",
        location: "Below Parking Plaza",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [
              { name: "HC Aruna Gurung", phone: "9734910969" },
              { name: "SA Juna Lepcha", phone: "8436515818" },
            ],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [
              { name: "WCT Sabitra Limboo", phone: "7478492087" },
              { name: "SA Dewmit Lepcha", phone: "7550811529" },
            ],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [
              { name: "WLNK Babita Mager", phone: "7319444132" },
              { name: "WCT Bandana Rai", phone: "9593134320" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "sector-4",
    sectorCode: "SECTOR-IV",
    title: "Sector IV",
    area: "Bazar Lane No. 3, Nima Pan Shop area, Pvt. Taxi Stand & Housing Colony till BSNL Office",
    officers: [
      {
        role: "Sector Officer",
        name: "SI Harka Bdr Rai",
        phone: "9647782922",
      },
      {
        role: "Sub Sector Officer",
        name: "ASI Krishna Maya Ramudamu",
        phone: "9641761823",
      },
    ],
    booths: [
      {
        id: "booth-07",
        boothNumber: "07",
        title: "Booth No. 07",
        location: "Private Taxi Stand Existing Booth",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: ASI Surendra Tamang", phone: "8116940810" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: LNK Ravi Subba", phone: "8360530421" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: NK Deepak Chettri", phone: "9971083013" }],
          },
        ],
      },
      {
        id: "booth-08",
        boothNumber: "08",
        title: "Booth No. 08",
        location: "Housing Colony Existing Booth",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [
              {
                name: "CP: WCT Sarala Tamang",
                note: "See note below (Contact via Sector IV Desk)",
              },
            ],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: WCT Karuna Chettri", phone: "9749296675" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: NK Santosh Chettri", phone: "9641470558" }],
          },
        ],
      },
      {
        id: "booth-09",
        boothNumber: "09",
        title: "Booth No. 09",
        location: "Jorethang Sr Sec School Playground",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: ASI Dharma Raj Chettri", phone: "9647876582" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: NK Prakash Rai", phone: "8016472928" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: SA Prakash Sharma", phone: "8116474794" }],
          },
        ],
      },
    ],
  },
  {
    id: "sector-5",
    sectorCode: "SECTOR-V",
    title: "Sector V",
    area: "SNT Complex & Majhigaon area",
    officers: [
      {
        role: "Sector Officer",
        name: "SI Passang Namgyal Lepcha",
        phone: "8101112141",
      },
    ],
    booths: [
      {
        id: "booth-10",
        boothNumber: "10",
        title: "Booth No. 10",
        location: "Above Bus Terminal",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: ASI Lal Bdr Rai", phone: "9593605176" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: HC Bimal Rai", phone: "8768366118" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: SA Ajay Pradhan", phone: "8509020277" }],
          },
        ],
      },
      {
        id: "booth-11",
        boothNumber: "11",
        title: "Booth No. 11",
        location: "Majhigoan Bagar Ground Entrance",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: ASI Dal Bdr Basnett", phone: "9647876582" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: SA Parasuram Pradhan", phone: "9064278598" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: CT Balaram Chettri", phone: "8509089439" }],
          },
        ],
      },
      {
        id: "booth-12",
        boothNumber: "12",
        title: "Booth No. 12",
        location: "Majhigoan Riverside Parking",
        footerNote: "All three shifts: With 02 IRBn.",
        shifts: [
          {
            shiftKey: "1st",
            shiftLabel: "1st PARA",
            timing: "0900Hrs–1700Hrs",
            personnel: [{ name: "CP: ASI Lakpa Tsh Lepcha", phone: "7602906450" }],
          },
          {
            shiftKey: "2nd",
            shiftLabel: "2nd PARA",
            timing: "1700Hrs–0100Hrs",
            personnel: [{ name: "CP: SA Khem Bdr Rai", phone: "7076653031" }],
          },
          {
            shiftKey: "3rd",
            shiftLabel: "3rd PARA",
            timing: "0100Hrs–0900Hrs",
            personnel: [{ name: "CP: Sushil Bhujel", phone: "7602215730" }],
          },
        ],
      },
    ],
  },
];

export const FEMALE_QRT: DutyRosterGroup = {
  id: "female-qrt",
  title: "Female QRT",
  subtitle: "Quick Response Team — Women's Safety & Crowd Support",
  badge: "Rapid Response",
  personnel: [
    { name: "ASI Rongmit Lepcha", phone: "7679987198" },
    { name: "WCT Malati Limboo", phone: "7872501167" },
    { name: "WLNK Kala Mishra", phone: "8001817573" },
    { name: "WCT Sasita Thapa", phone: "7679546113" },
    { name: "WCT Mon Kumari Tamang", phone: "8116221961" },
  ],
};

export const PATROLLING_UNITS: PatrollingUnit[] = [
  {
    id: "patrol-16-mile",
    number: "6",
    title: "16th Mile Pump Area Patrolling Towards Melli Road",
    inChargeName: "ASI Lakpa Sangay Sherpa",
    inChargePhone: "7076068688",
    teamNote: "With Majhitar OP team",
    deployment: "03 IRBn × 3 shifts = 09",
  },
  {
    id: "patrol-karfectar",
    number: "7",
    title: "Karfectar Area Patrolling Towards Namchi Road",
    inChargeName: "HC Tulshi Dahal",
    inChargePhone: "9609903833",
    deployment: "04 IRBn × 3 shifts = 12",
  },
];

export const STATION_DUTY_GROUPS: DutyRosterGroup[] = [
  {
    id: "day-striking",
    number: "8",
    title: "Day Striking at Police Station",
    subtitle: "Standby rapid reserve team stationed at Jorethang Police Station",
    badge: "Reserve Force",
    personnel: [
      { name: "ASI Damber Bdr Khatiwada", phone: "9734980064" },
      { name: "ASI Dawchey Bhutia", phone: "6296498100" },
      { name: "HC Chandra Kumar Manger", phone: "7029326959" },
      { name: "WCT Geeta Gurung", phone: "9339407844" },
      { name: "WCT Chandrakala Chettri", phone: "8436211182" },
      { name: "VG Mani Raj Rai", phone: "9735287667" },
    ],
  },
  {
    id: "night-day-duty-officer",
    number: "9",
    title: "Night / Day Duty Officer",
    subtitle: "Station duty officers, night ladies duty, village guards & driver",
    badge: "24×7 Thana Control",
    personnel: [
      { role: "Duty Officer", name: "SI Bhakta Bdr Lohar", phone: "9775179755" },
      { role: "Night Ladies Duty", name: "WCT Pabitra Chettri", phone: "9382241016" },
      { role: "Night Ladies Duty", name: "SA Bandana Chettri", phone: "8637059112" },
      { role: "1700hrs to 0100hrs", name: "HC Gay Tsh Sherpa", phone: "9832098648" },
      { role: "Duty Personnel", name: "VG Phuchung Tamang", phone: "6296836150" },
      { role: "0100hrs to 0900hrs", name: "NK Naina Kumar Chettri", phone: "7908854109" },
      { role: "Duty Personnel", name: "VG Ma Tsh Tamang", phone: "8972236718" },
      { role: "CT / Driver", name: "Lalit Rai", phone: "9647781413" },
    ],
  },
  {
    id: "record-cctns",
    number: "11",
    title: "Record / CCTNS",
    subtitle: "Crime & Criminal Tracking Network System & SHO coordination",
    badge: "Records & Desk",
    personnel: [
      { name: "ASI Chatur Singh Subba", phone: "8918851442" },
      { name: "NK Tika Ram Gurung", phone: "7908940178" },
      { name: "WCT Rina Bhujel", phone: "6296862977" },
      { role: "SHO Runner", name: "VG Purna Bdr. Rai", phone: "9883156539" },
    ],
  },
  {
    id: "plain-cloth",
    number: "12",
    title: "Plain Cloth",
    subtitle: "Civil surveillance & crowd intelligence personnel",
    badge: "Surveillance",
    personnel: [
      { name: "NK Biren Kumar Gurung", phone: "9811432264" },
      { name: "LNK Navin Chettri", phone: "7872992055" },
    ],
  },
];

export const IRBN_THANA_STRIKING = {
  number: "10",
  title: "IRBn Thana Striking Duty (Day/Evening & Night)",
  shifts: [
    {
      shiftKey: "1st" as ShiftKey,
      label: "1st PARA",
      timing: "0900Hrs–1700Hrs",
      strength: "01 Section IRBn",
    },
    {
      shiftKey: "2nd" as ShiftKey,
      label: "2nd PARA",
      timing: "1700Hrs–0100Hrs",
      strength: "01 Section IRBn",
    },
    {
      shiftKey: "3rd" as ShiftKey,
      label: "3rd PARA",
      timing: "0100Hrs–0900Hrs",
      strength: "01 Section IRBn",
    },
  ],
};
