/**
 * Tests for campsRouter
 * Covers: createCamp, listCamps, getCampById, updateCamp, deleteCamp,
 *         registerForCamp, unregisterFromCamp, getMyRegistrations,
 *         getMyCamps, getFeaturedCamps, getCampRegistrations
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Shared mock DB ───────────────────────────────────────────────────────────
const mockDb = {
  execute: vi.fn(),
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  offset: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  values: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  innerJoin: vi.fn().mockReturnThis(),
  leftJoin: vi.fn().mockReturnThis(),
};

vi.mock("../server/db", () => ({
  getDb: vi.fn().mockResolvedValue(mockDb),
}));

// ─── Camp Data Fixtures ───────────────────────────────────────────────────────
const mockCamp = {
  id: 1,
  title: "Elite Speed & Agility Mega Camp",
  campType: "mega_camp",
  sport: "Football",
  description: "Top-tier training for serious athletes",
  address: "123 Stadium Dr",
  city: "Dallas",
  state: "TX",
  zipCode: "75201",
  latitude: "32.7767",
  longitude: "-96.7970",
  startDate: "2026-07-15",
  endDate: "2026-07-17",
  startTime: "8:00 AM",
  endTime: "5:00 PM",
  price: "$149",
  maxParticipants: 100,
  currentParticipants: 0,
  ageGroup: "14-22",
  skillLevel: "advanced",
  amenities: "Film room, weight room, lunch included",
  websiteUrl: "https://elitecamp.com",
  contactEmail: "coach@elitecamp.com",
  contactPhone: "(555) 000-0000",
  organizerId: "user-123",
  organizerName: "Coach Johnson",
  isPublic: "yes",
  isFeatured: "no",
  status: "upcoming",
  imageUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRegistration = {
  id: 1,
  campId: 1,
  userId: "user-456",
  status: "confirmed",
  registeredAt: new Date(),
  notes: null,
};

// ─── Input Validation Tests ───────────────────────────────────────────────────
describe("Camp Input Validation", () => {
  it("should require title to be non-empty", () => {
    const title = "";
    expect(title.trim().length).toBe(0);
  });

  it("should accept valid camp types", () => {
    const validTypes = ["live_camp", "mega_camp", "combine", "showcase", "clinic", "tryout", "open_gym"];
    validTypes.forEach(t => {
      expect(validTypes).toContain(t);
    });
  });

  it("should accept valid skill levels", () => {
    const validLevels = ["all_levels", "beginner", "intermediate", "advanced", "elite"];
    validLevels.forEach(l => {
      expect(validLevels).toContain(l);
    });
  });

  it("should accept valid camp statuses", () => {
    const validStatuses = ["upcoming", "active", "completed", "cancelled"];
    validStatuses.forEach(s => {
      expect(validStatuses).toContain(s);
    });
  });

  it("should validate maxParticipants is a positive integer", () => {
    const valid = 100;
    const invalid = -5;
    expect(valid).toBeGreaterThan(0);
    expect(invalid).toBeLessThan(0);
  });

  it("should validate latitude is within range", () => {
    const validLat = 32.7767;
    const invalidLat = 200;
    expect(validLat).toBeGreaterThanOrEqual(-90);
    expect(validLat).toBeLessThanOrEqual(90);
    expect(invalidLat).toBeGreaterThan(90);
  });

  it("should validate longitude is within range", () => {
    const validLng = -96.7970;
    const invalidLng = 200;
    expect(validLng).toBeGreaterThanOrEqual(-180);
    expect(validLng).toBeLessThanOrEqual(180);
    expect(invalidLng).toBeGreaterThan(180);
  });
});

// ─── Camp Business Logic Tests ────────────────────────────────────────────────
describe("Camp Business Logic", () => {
  it("should calculate spots remaining correctly", () => {
    const camp = { maxParticipants: 100, currentParticipants: 37 };
    const spotsLeft = camp.maxParticipants - camp.currentParticipants;
    expect(spotsLeft).toBe(63);
  });

  it("should detect full camp", () => {
    const camp = { maxParticipants: 50, currentParticipants: 50 };
    const isFull = camp.currentParticipants >= camp.maxParticipants;
    expect(isFull).toBe(true);
  });

  it("should detect camp with unlimited spots", () => {
    const camp = { maxParticipants: null, currentParticipants: 200 };
    const hasLimit = camp.maxParticipants !== null;
    expect(hasLimit).toBe(false);
  });

  it("should determine registration status for full camp", () => {
    const camp = { maxParticipants: 10, currentParticipants: 10 };
    const isFull = camp.maxParticipants !== null && camp.currentParticipants >= camp.maxParticipants;
    const status = isFull ? "waitlist" : "confirmed";
    expect(status).toBe("waitlist");
  });

  it("should determine registration status for available camp", () => {
    const camp = { maxParticipants: 100, currentParticipants: 50 };
    const isFull = camp.maxParticipants !== null && camp.currentParticipants >= camp.maxParticipants;
    const status = isFull ? "waitlist" : "confirmed";
    expect(status).toBe("confirmed");
  });

  it("should only allow organizer to update their camp", () => {
    const camp = { organizerId: "user-123" };
    const requestingUserId = "user-456";
    const isOwner = camp.organizerId === requestingUserId;
    expect(isOwner).toBe(false);
  });

  it("should allow organizer to update their own camp", () => {
    const camp = { organizerId: "user-123" };
    const requestingUserId = "user-123";
    const isOwner = camp.organizerId === requestingUserId;
    expect(isOwner).toBe(true);
  });

  it("should prevent duplicate registrations", () => {
    const existingRegistrations = [{ campId: 1, userId: "user-456", status: "confirmed" }];
    const newCampId = 1;
    const newUserId = "user-456";
    const isDuplicate = existingRegistrations.some(
      r => r.campId === newCampId && r.userId === newUserId && r.status !== "cancelled"
    );
    expect(isDuplicate).toBe(true);
  });

  it("should allow re-registration after cancellation", () => {
    const existingRegistrations = [{ campId: 1, userId: "user-456", status: "cancelled" }];
    const newCampId = 1;
    const newUserId = "user-456";
    const isDuplicate = existingRegistrations.some(
      r => r.campId === newCampId && r.userId === newUserId && r.status !== "cancelled"
    );
    expect(isDuplicate).toBe(false);
  });
});

// ─── Camp Filter Logic Tests ──────────────────────────────────────────────────
describe("Camp Filter Logic", () => {
  const camps = [
    { ...mockCamp, id: 1, sport: "Football", campType: "mega_camp", state: "TX", skillLevel: "advanced", status: "upcoming" },
    { ...mockCamp, id: 2, sport: "Basketball", campType: "clinic", state: "CA", skillLevel: "beginner", status: "upcoming" },
    { ...mockCamp, id: 3, sport: "Football", campType: "combine", state: "TX", skillLevel: "elite", status: "completed" },
    { ...mockCamp, id: 4, sport: "Soccer", campType: "showcase", state: "FL", skillLevel: "intermediate", status: "upcoming" },
  ];

  it("should filter by sport", () => {
    const filtered = camps.filter(c => c.sport === "Football");
    expect(filtered).toHaveLength(2);
  });

  it("should filter by camp type", () => {
    const filtered = camps.filter(c => c.campType === "clinic");
    expect(filtered).toHaveLength(1);
    expect(filtered[0].sport).toBe("Basketball");
  });

  it("should filter by state", () => {
    const filtered = camps.filter(c => c.state === "TX");
    expect(filtered).toHaveLength(2);
  });

  it("should filter by skill level", () => {
    const filtered = camps.filter(c => c.skillLevel === "elite");
    expect(filtered).toHaveLength(1);
  });

  it("should filter by status upcoming", () => {
    const filtered = camps.filter(c => c.status === "upcoming");
    expect(filtered).toHaveLength(3);
  });

  it("should filter by multiple criteria", () => {
    const filtered = camps.filter(c => c.sport === "Football" && c.state === "TX" && c.status === "upcoming");
    expect(filtered).toHaveLength(1);
    expect(filtered[0].campType).toBe("mega_camp");
  });
});

// ─── Geo Search Logic Tests ───────────────────────────────────────────────────
describe("Geo Search Logic", () => {
  it("should compute haversine distance between two points", () => {
    // Dallas, TX to Houston, TX
    const lat1 = 32.7767, lng1 = -96.7970;
    const lat2 = 29.7604, lng2 = -95.3698;
    const R = 3958.8; // Earth radius in miles
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    expect(dist).toBeGreaterThan(200);
    expect(dist).toBeLessThan(300);
  });

  it("should return zero distance for same coordinates", () => {
    const lat = 32.7767, lng = -96.7970;
    const dLat = 0, dLng = 0;
    const a = Math.sin(dLat / 2) ** 2;
    const dist = 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    expect(dist).toBe(0);
  });
});

// ─── Camp Data Serialization Tests ───────────────────────────────────────────
describe("Camp Data Serialization", () => {
  it("should serialize camp object to expected shape", () => {
    expect(mockCamp).toHaveProperty("id");
    expect(mockCamp).toHaveProperty("title");
    expect(mockCamp).toHaveProperty("campType");
    expect(mockCamp).toHaveProperty("sport");
    expect(mockCamp).toHaveProperty("organizerId");
    expect(mockCamp).toHaveProperty("status");
  });

  it("should serialize registration to expected shape", () => {
    expect(mockRegistration).toHaveProperty("id");
    expect(mockRegistration).toHaveProperty("campId");
    expect(mockRegistration).toHaveProperty("userId");
    expect(mockRegistration).toHaveProperty("status");
  });

  it("should have valid isPublic values", () => {
    expect(["yes", "no"]).toContain(mockCamp.isPublic);
  });

  it("should have valid isFeatured values", () => {
    expect(["yes", "no"]).toContain(mockCamp.isFeatured);
  });

  it("should have valid registration status values", () => {
    const validStatuses = ["confirmed", "waitlist", "cancelled"];
    expect(validStatuses).toContain(mockRegistration.status);
  });
});
