/**
 * Transport store — buses, drivers, routes (with stops), and student-route
 * mappings. The Pune demo seeds 4 routes covering Aundh, Baner, Hadapsar,
 * Kothrud — realistic for a real Pune school.
 */
import { listStudents } from "./mock-store";

export type BusFitness = "VALID" | "EXPIRING_SOON" | "EXPIRED";

export interface BusDTO {
  id: string;
  number: string; // "MH-12 AB 1234"
  capacity: number;
  registration: string; // RC book number
  insuranceExpiry: string; // ISO
  fitnessExpiry: string; // ISO
  pucExpiry: string; // ISO
  active: boolean;
}

export interface DriverDTO {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  licenseExpiry: string; // ISO
  photo?: string;
  yearsOfService: number;
  active: boolean;
}

export interface RouteStopDTO {
  id: string;
  /** Order along the route (0 = first stop) */
  index: number;
  name: string;
  /** Pickup time HH:MM (24h) */
  pickupTime: string;
  /** Drop time HH:MM */
  dropTime: string;
  /** Stop fee — additional to base route fee */
  pickupFeePaise: number;
  /** Approximate lat/lng for future map integration */
  lat?: number;
  lng?: number;
}

export interface RouteDTO {
  id: string;
  name: string;
  busId: string;
  busNumber: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  attendantName: string | null;
  attendantPhone: string | null;
  stops: RouteStopDTO[];
  startPoint: string;
  endPoint: string;
  /** Base monthly fee in paise */
  monthlyFeePaise: number;
  active: boolean;
}

export interface StudentRouteMappingDTO {
  studentId: string;
  studentName: string;
  className: string | null;
  routeId: string;
  stopId: string;
  pickupOnly: boolean;
}

const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const inrToPaise = (rupees: number) => rupees * 100;

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

// --- Drivers ----------------------------------------------------------------

const DRIVERS: DriverDTO[] = [
  {
    id: "drv_1",
    name: "Suresh Kale",
    phone: "9876700001",
    licenseNo: "MH13/20180000123",
    licenseExpiry: daysFromNow(380),
    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=driver-suresh",
    yearsOfService: 8,
    active: true,
  },
  {
    id: "drv_2",
    name: "Ravi Pawar",
    phone: "9876700002",
    licenseNo: "MH13/20190000456",
    licenseExpiry: daysFromNow(45), // expiring soon
    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=driver-ravi",
    yearsOfService: 5,
    active: true,
  },
  {
    id: "drv_3",
    name: "Manoj Jadhav",
    phone: "9876700003",
    licenseNo: "MH13/20200000789",
    licenseExpiry: daysFromNow(720),
    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=driver-manoj",
    yearsOfService: 3,
    active: true,
  },
  {
    id: "drv_4",
    name: "Vijay Bhonsle",
    phone: "9876700004",
    licenseNo: "MH13/20170000234",
    licenseExpiry: daysFromNow(540),
    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=driver-vijay",
    yearsOfService: 11,
    active: true,
  },
];

// --- Buses ------------------------------------------------------------------

const BUSES: BusDTO[] = [
  {
    id: "bus_1",
    number: "MH-12 AB 1234",
    capacity: 35,
    registration: "RC2018-PUN-1234",
    insuranceExpiry: daysFromNow(120),
    fitnessExpiry: daysFromNow(220),
    pucExpiry: daysFromNow(85),
    active: true,
  },
  {
    id: "bus_2",
    number: "MH-12 AB 5678",
    capacity: 35,
    registration: "RC2019-PUN-5678",
    insuranceExpiry: daysFromNow(35), // expiring soon
    fitnessExpiry: daysFromNow(180),
    pucExpiry: daysFromNow(15), // expiring very soon
    active: true,
  },
  {
    id: "bus_3",
    number: "MH-12 AB 9012",
    capacity: 40,
    registration: "RC2020-PUN-9012",
    insuranceExpiry: daysFromNow(280),
    fitnessExpiry: daysFromNow(310),
    pucExpiry: daysFromNow(150),
    active: true,
  },
  {
    id: "bus_4",
    number: "MH-12 AB 3456",
    capacity: 30,
    registration: "RC2017-PUN-3456",
    insuranceExpiry: daysFromNow(-15), // EXPIRED — alert flag
    fitnessExpiry: daysFromNow(95),
    pucExpiry: daysFromNow(60),
    active: false,
  },
];

// --- Routes -----------------------------------------------------------------

const ROUTES: RouteDTO[] = [
  {
    id: "rte_aundh",
    name: "Route 1 · Aundh-Baner",
    busId: "bus_1",
    busNumber: "MH-12 AB 1234",
    driverId: "drv_1",
    driverName: "Suresh Kale",
    driverPhone: "9876700001",
    attendantName: "Lata Patil",
    attendantPhone: "9876700101",
    startPoint: "Aundh Gaon",
    endPoint: "School",
    monthlyFeePaise: inrToPaise(1200),
    active: true,
    stops: [
      { id: id("stop"), index: 0, name: "Aundh Gaon", pickupTime: "07:15", dropTime: "15:45", pickupFeePaise: 0, lat: 18.5602, lng: 73.8076 },
      { id: id("stop"), index: 1, name: "Westend Mall", pickupTime: "07:22", dropTime: "15:38", pickupFeePaise: 0, lat: 18.5588, lng: 73.7993 },
      { id: id("stop"), index: 2, name: "Baner Gaon", pickupTime: "07:30", dropTime: "15:30", pickupFeePaise: 0, lat: 18.5635, lng: 73.7875 },
      { id: id("stop"), index: 3, name: "Pancard Club", pickupTime: "07:38", dropTime: "15:22", pickupFeePaise: 0, lat: 18.5582, lng: 73.7797 },
      { id: id("stop"), index: 4, name: "School", pickupTime: "07:55", dropTime: "15:00", pickupFeePaise: 0, lat: 18.5670, lng: 73.8077 },
    ],
  },
  {
    id: "rte_hadapsar",
    name: "Route 2 · Hadapsar-Magarpatta",
    busId: "bus_2",
    busNumber: "MH-12 AB 5678",
    driverId: "drv_2",
    driverName: "Ravi Pawar",
    driverPhone: "9876700002",
    attendantName: "Sunita Shinde",
    attendantPhone: "9876700102",
    startPoint: "Magarpatta",
    endPoint: "School",
    monthlyFeePaise: inrToPaise(1500),
    active: true,
    stops: [
      { id: id("stop"), index: 0, name: "Magarpatta City", pickupTime: "07:10", dropTime: "15:50", pickupFeePaise: 0, lat: 18.5160, lng: 73.9265 },
      { id: id("stop"), index: 1, name: "Amanora Park Town", pickupTime: "07:18", dropTime: "15:42", pickupFeePaise: 0, lat: 18.5132, lng: 73.9437 },
      { id: id("stop"), index: 2, name: "Hadapsar Gaon", pickupTime: "07:25", dropTime: "15:35", pickupFeePaise: 0, lat: 18.5089, lng: 73.9259 },
      { id: id("stop"), index: 3, name: "Salunke Vihar", pickupTime: "07:35", dropTime: "15:25", pickupFeePaise: 0, lat: 18.4960, lng: 73.9117 },
      { id: id("stop"), index: 4, name: "School", pickupTime: "07:55", dropTime: "15:00", pickupFeePaise: 0, lat: 18.5670, lng: 73.8077 },
    ],
  },
  {
    id: "rte_kothrud",
    name: "Route 3 · Kothrud-Karve Nagar",
    busId: "bus_3",
    busNumber: "MH-12 AB 9012",
    driverId: "drv_3",
    driverName: "Manoj Jadhav",
    driverPhone: "9876700003",
    attendantName: null,
    attendantPhone: null,
    startPoint: "Kothrud Depot",
    endPoint: "School",
    monthlyFeePaise: inrToPaise(1000),
    active: true,
    stops: [
      { id: id("stop"), index: 0, name: "Kothrud Depot", pickupTime: "07:20", dropTime: "15:40", pickupFeePaise: 0, lat: 18.5074, lng: 73.8077 },
      { id: id("stop"), index: 1, name: "Karve Statue", pickupTime: "07:27", dropTime: "15:33", pickupFeePaise: 0, lat: 18.5036, lng: 73.8186 },
      { id: id("stop"), index: 2, name: "Karve Nagar", pickupTime: "07:34", dropTime: "15:26", pickupFeePaise: 0, lat: 18.4926, lng: 73.8128 },
      { id: id("stop"), index: 3, name: "School", pickupTime: "07:55", dropTime: "15:00", pickupFeePaise: 0, lat: 18.5670, lng: 73.8077 },
    ],
  },
  {
    id: "rte_viman",
    name: "Route 4 · Viman Nagar-Wakad",
    busId: "bus_4",
    busNumber: "MH-12 AB 3456",
    driverId: "drv_4",
    driverName: "Vijay Bhonsle",
    driverPhone: "9876700004",
    attendantName: "Renu Sawant",
    attendantPhone: "9876700104",
    startPoint: "Viman Nagar",
    endPoint: "School",
    monthlyFeePaise: inrToPaise(1800),
    active: false, // bus 4 inactive (insurance expired)
    stops: [
      { id: id("stop"), index: 0, name: "Viman Nagar", pickupTime: "07:00", dropTime: "16:00", pickupFeePaise: 0, lat: 18.5673, lng: 73.9143 },
      { id: id("stop"), index: 1, name: "Phoenix Marketcity", pickupTime: "07:08", dropTime: "15:50", pickupFeePaise: 0, lat: 18.5602, lng: 73.9168 },
      { id: id("stop"), index: 2, name: "Wakad Bridge", pickupTime: "07:25", dropTime: "15:35", pickupFeePaise: 0, lat: 18.5908, lng: 73.7619 },
      { id: id("stop"), index: 3, name: "School", pickupTime: "07:55", dropTime: "15:00", pickupFeePaise: 0, lat: 18.5670, lng: 73.8077 },
    ],
  },
];

// --- Student-route mappings -------------------------------------------------

const MAPPINGS: StudentRouteMappingDTO[] = (() => {
  const out: StudentRouteMappingDTO[] = [];
  const students = listStudents({ pageSize: 5000 }).rows;
  // Map ~60% of students to routes for demo realism
  let i = 0;
  for (const s of students) {
    if (i % 3 === 2) {
      i++;
      continue; // skip every 3rd student (no transport)
    }
    const route = ROUTES[i % ROUTES.length]!;
    if (!route.active && i % 7 !== 0) {
      i++;
      continue;
    }
    const stop = route.stops[i % (route.stops.length - 1)]!; // not the school stop
    out.push({
      studentId: s.id,
      studentName: s.fullName,
      className: s.className,
      routeId: route.id,
      stopId: stop.id,
      pickupOnly: i % 11 === 0,
    });
    i++;
  }
  return out;
})();

// ----- Selectors ------------------------------------------------------------

export function listBuses(): BusDTO[] {
  return BUSES.slice();
}

export function listDrivers(): DriverDTO[] {
  return DRIVERS.slice();
}

export function listRoutes(): RouteDTO[] {
  return ROUTES.slice();
}

export function getRoute(idArg: string): RouteDTO | null {
  return ROUTES.find((r) => r.id === idArg) ?? null;
}

export function getStudentRouteMapping(studentId: string): StudentRouteMappingDTO | null {
  return MAPPINGS.find((m) => m.studentId === studentId) ?? null;
}

export function listMappingsForRoute(routeId: string): StudentRouteMappingDTO[] {
  return MAPPINGS.filter((m) => m.routeId === routeId);
}

export function getBusFitness(bus: BusDTO): BusFitness {
  const minDays = Math.min(
    daysUntil(bus.insuranceExpiry),
    daysUntil(bus.fitnessExpiry),
    daysUntil(bus.pucExpiry)
  );
  if (minDays < 0) return "EXPIRED";
  if (minDays < 60) return "EXPIRING_SOON";
  return "VALID";
}

export function daysUntil(iso: string): number {
  return Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
}

export interface RouteStats {
  totalStudents: number;
  activeRoutes: number;
  totalBuses: number;
  expiringSoon: number;
  expired: number;
}

export function transportStats(): RouteStats {
  let expiringSoon = 0;
  let expired = 0;
  for (const b of BUSES) {
    const f = getBusFitness(b);
    if (f === "EXPIRING_SOON") expiringSoon++;
    else if (f === "EXPIRED") expired++;
  }
  return {
    totalStudents: MAPPINGS.length,
    activeRoutes: ROUTES.filter((r) => r.active).length,
    totalBuses: BUSES.length,
    expiringSoon,
    expired,
  };
}
