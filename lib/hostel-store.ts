/**
 * Hostel store. Tracks rooms, bed allocations, mess attendance, leaves.
 * Off by default in feature flags — only relevant for boarding schools.
 */

export type RoomBlock = "BOYS_A" | "BOYS_B" | "GIRLS_A" | "GIRLS_B";

export interface RoomDTO {
  id: string;
  block: RoomBlock;
  roomNo: string;
  capacity: number; // beds
  occupied: number;
  acType: "AC" | "NON_AC";
  floor: number;
  feePerBedPaise: number;
}

export interface HostelOccupantDTO {
  studentId: string;
  studentName: string;
  className: string;
  avatarUrl?: string;
  bedNo: string;
  roomId: string;
  joinedAt: string;
}

export interface LeaveRequestDTO {
  id: string;
  studentId: string;
  studentName: string;
  reason: string;
  fromDate: string;
  toDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedAt: string;
}

const ROOMS: RoomDTO[] = [
  { id: "rm_1", block: "BOYS_A", roomNo: "B-101", capacity: 4, occupied: 4, acType: "NON_AC", floor: 1, feePerBedPaise: 1500000 },
  { id: "rm_2", block: "BOYS_A", roomNo: "B-102", capacity: 4, occupied: 3, acType: "NON_AC", floor: 1, feePerBedPaise: 1500000 },
  { id: "rm_3", block: "BOYS_A", roomNo: "B-103", capacity: 2, occupied: 2, acType: "AC", floor: 1, feePerBedPaise: 2200000 },
  { id: "rm_4", block: "BOYS_B", roomNo: "B-201", capacity: 4, occupied: 0, acType: "NON_AC", floor: 2, feePerBedPaise: 1500000 },
  { id: "rm_5", block: "BOYS_B", roomNo: "B-202", capacity: 3, occupied: 2, acType: "NON_AC", floor: 2, feePerBedPaise: 1500000 },
  { id: "rm_6", block: "GIRLS_A", roomNo: "G-101", capacity: 4, occupied: 4, acType: "AC", floor: 1, feePerBedPaise: 2200000 },
  { id: "rm_7", block: "GIRLS_A", roomNo: "G-102", capacity: 4, occupied: 3, acType: "AC", floor: 1, feePerBedPaise: 2200000 },
  { id: "rm_8", block: "GIRLS_B", roomNo: "G-201", capacity: 2, occupied: 1, acType: "AC", floor: 2, feePerBedPaise: 2500000 },
];

const OCCUPANTS: HostelOccupantDTO[] = [
  { studentId: "stu_h_1", studentName: "Aarav Sharma", className: "Grade 11-A", bedNo: "1", roomId: "rm_1", joinedAt: "2024-04-01" },
  { studentId: "stu_h_2", studentName: "Vihaan Singh", className: "Grade 11-A", bedNo: "2", roomId: "rm_1", joinedAt: "2024-04-01" },
  { studentId: "stu_h_3", studentName: "Rohan Verma", className: "Grade 10-B", bedNo: "3", roomId: "rm_1", joinedAt: "2024-04-05" },
  { studentId: "stu_h_4", studentName: "Kabir Khan", className: "Grade 12-A", bedNo: "4", roomId: "rm_1", joinedAt: "2023-04-01" },
  { studentId: "stu_h_5", studentName: "Diya Verma", className: "Grade 11-B", bedNo: "1", roomId: "rm_6", joinedAt: "2024-04-01" },
  { studentId: "stu_h_6", studentName: "Aanya Singh", className: "Grade 11-B", bedNo: "2", roomId: "rm_6", joinedAt: "2024-04-01" },
];

const LEAVES: LeaveRequestDTO[] = [
  {
    id: "lv_1",
    studentId: "stu_h_1",
    studentName: "Aarav Sharma",
    reason: "Sister's wedding in Delhi",
    fromDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    toDate: new Date(Date.now() + 8 * 86400000).toISOString(),
    status: "PENDING",
    requestedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "lv_2",
    studentId: "stu_h_5",
    studentName: "Diya Verma",
    reason: "Medical appointment",
    fromDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    toDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    status: "APPROVED",
    requestedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

export function listRooms() {
  return ROOMS;
}

export function listOccupants() {
  return OCCUPANTS;
}

export function listLeaveRequests() {
  return LEAVES;
}

export function getHostelStats() {
  const totalBeds = ROOMS.reduce((s, r) => s + r.capacity, 0);
  const occupiedBeds = ROOMS.reduce((s, r) => s + r.occupied, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const pendingLeaves = LEAVES.filter((l) => l.status === "PENDING").length;
  const monthlyRevenuePaise = ROOMS.reduce((s, r) => s + r.feePerBedPaise * r.occupied, 0);
  return { totalBeds, occupiedBeds, availableBeds, pendingLeaves, monthlyRevenuePaise, totalRooms: ROOMS.length };
}

export const BLOCK_LABELS: Record<RoomBlock, string> = {
  BOYS_A: "Boys Block A",
  BOYS_B: "Boys Block B",
  GIRLS_A: "Girls Block A",
  GIRLS_B: "Girls Block B",
};
