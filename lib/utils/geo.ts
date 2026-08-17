export interface GeoPoint {
  latitude: number;
  longitude: number;
}

/**
 * Calculates distance between two coordinates in meters using the Haversine formula
 */
export function calculateDistanceMeters(
  point1: GeoPoint,
  point2: GeoPoint
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (point1.latitude * Math.PI) / 180;
  const φ2 = (point2.latitude * Math.PI) / 180;
  const Δφ = ((point2.latitude - point1.latitude) * Math.PI) / 180;
  const Δλ = ((point2.longitude - point1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Pre-defined landmarks and zones in Nagpur & Wanadongri for quick selection & fallback
 */
export interface NagpurZone {
  id: string;
  name: string;
  area: string;
  wardNumber: string;
  latitude: number;
  longitude: number;
  landmark: string;
  pincode: string;
}

export const NAGPUR_LOCATIONS: NagpurZone[] = [
  {
    id: "wanadongri-ycce",
    name: "YCCE Campus / Hingna T-Point, Wanadongri",
    area: "Wanadongri",
    wardNumber: "Ward 12 (Wanadongri Nagar Parishad)",
    latitude: 21.0975,
    longitude: 78.9818,
    landmark: "Near YCCE Main Gate & Hingna Road",
    pincode: "441110"
  },
  {
    id: "medical-square",
    name: "GMC & Super Speciality Hospital, Medical Square",
    area: "Medical Square",
    wardNumber: "Ward 28 (NMC Zone 4 - Dhantoli)",
    latitude: 21.1272,
    longitude: 79.0963,
    landmark: "Opposite Government Medical College Main Entrance",
    pincode: "440003"
  },
  {
    id: "sitabuldi-market",
    name: "Sitabuldi Interchange & Main Market",
    area: "Sitabuldi",
    wardNumber: "Ward 17 (NMC Zone 2 - Dharampeth)",
    latitude: 21.1458,
    longitude: 79.0832,
    landmark: "Near Metro Interchange & Variety Square",
    pincode: "440012"
  },
  {
    id: "dharampeth-whc",
    name: "West High Court Road, Dharampeth",
    area: "Dharampeth",
    wardNumber: "Ward 14 (NMC Zone 2)",
    latitude: 21.1416,
    longitude: 79.0628,
    landmark: "Coffee House Square, WHC Road",
    pincode: "440010"
  },
  {
    id: "it-park-gayatri",
    name: "VNIT & IT Park, Gayatri Nagar",
    area: "Gayatri Nagar / IT Park",
    wardNumber: "Ward 31 (NMC Zone 3 - Laxmi Nagar)",
    latitude: 21.1235,
    longitude: 79.0519,
    landmark: "Near VNIT Back Gate & Persistent Systems",
    pincode: "440022"
  },
  {
    id: "sadar-residency",
    name: "Sadar Residency Road & Mount Road",
    area: "Sadar",
    wardNumber: "Ward 09 (NMC Zone 7 - Mangalwari)",
    latitude: 21.1610,
    longitude: 79.0830,
    landmark: "Near Haldiram's & Liberty Cinema",
    pincode: "440001"
  },
  {
    id: "mahal-gandhibagh",
    name: "Mahal & Tilak Putla, Gandhibagh",
    area: "Mahal",
    wardNumber: "Ward 22 (NMC Zone 5 - Gandhibagh)",
    latitude: 21.1442,
    longitude: 79.1126,
    landmark: "Near Shivaji Statue & Town Hall",
    pincode: "440032"
  },
  {
    id: "hingna-midc",
    name: "Hingna MIDC Industrial Area",
    area: "Hingna",
    wardNumber: "Ward 05 (Hingna Industrial Zone)",
    latitude: 21.1082,
    longitude: 78.9645,
    landmark: "Near Electronic Zone & Lata Mangeshkar Hospital",
    pincode: "440028"
  },
  {
    id: "manewada-square",
    name: "Manewada Ring Road Square",
    area: "Manewada",
    wardNumber: "Ward 36 (NMC Zone 9 - Hanuman Nagar)",
    latitude: 21.1058,
    longitude: 79.0984,
    landmark: "Manewada Chowk & Ring Road",
    pincode: "440027"
  },
  {
    id: "khamla-square",
    name: "Khamla Market & Orange City Street",
    area: "Khamla",
    wardNumber: "Ward 33 (NMC Zone 3 - Laxmi Nagar)",
    latitude: 21.1189,
    longitude: 79.0682,
    landmark: "Khamla Main Vegetable Market",
    pincode: "440025"
  }
];

export const NAGPUR_CENTER = {
  latitude: 21.1458,
  longitude: 79.0882,
  zoom: 12,
};
