import { z } from "zod";

export const CreateBookingSchema = z.object({
  coachMentorId: z.string().cuid(),
  scheduledAt: z.string().datetime("Geçerli bir tarih-saat girin"),
  durationMinutes: z.number().int().positive().default(50),
  meetingPlatform: z.enum(["GOOGLE_MEET", "ZOOM"]).default("GOOGLE_MEET"),
  packageId: z.string().cuid().optional(),
  notes: z.string().max(500).optional(),
});

export const CancelBookingSchema = z.object({
  bookingId: z.string().cuid(),
  reason: z.string().max(500).optional(),
});

export const RescheduleBookingSchema = z.object({
  bookingId: z.string().cuid(),
  newScheduledAt: z.string().datetime("Geçerli bir tarih-saat girin"),
});

export const CreateReviewSchema = z.object({
  sessionId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export type CreateBookingInput = z.infer<typeof CreateBookingSchema>;
export type CancelBookingInput = z.infer<typeof CancelBookingSchema>;
export type RescheduleBookingInput = z.infer<typeof RescheduleBookingSchema>;
export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;
