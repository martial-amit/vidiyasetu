// Shared app types. Domain-specific types live alongside their feature.

export type Role = "ADMIN" | "TEACHER" | "PARENT";

export type DemoBookingPayload = {
  name: string;
  schoolName: string;
  phone: string;
  city: string;
};

export type Tier = "starter" | "pro" | "enterprise";
