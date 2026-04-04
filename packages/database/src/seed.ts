import { PrismaClient, UserRole, ProfileType, IcfLevel, ProfileStatus } from "../generated/client";
import { createHash } from "crypto";

const prisma = new PrismaClient();

// Simple hash for seed passwords (in production use bcrypt/argon2)
function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

async function main() {
  console.log("🌱 Seeding database...");

  // --- Admin user ---
  const admin = await prisma.user.upsert({
    where: { email: "admin@yetkinn.com" },
    update: {},
    create: {
      email: "admin@yetkinn.com",
      firstName: "Platform",
      lastName: "Admin",
      passwordHash: hashPassword("admin123!"),
      role: UserRole.ADMIN,
      emailVerifiedAt: new Date(),
    },
  });
  console.log("✓ Admin user created:", admin.email);

  // --- Coach users ---
  const coach1 = await prisma.user.upsert({
    where: { email: "dr.mehmet@yetkinn.com" },
    update: {},
    create: {
      email: "dr.mehmet@yetkinn.com",
      firstName: "Mehmet",
      lastName: "Yıldız",
      passwordHash: hashPassword("coach123!"),
      role: UserRole.COACH,
      phone: "+905551234567",
      emailVerifiedAt: new Date(),
      avatarUrl: "https://ui-avatars.com/api/?name=Mehmet+Yildiz&background=2563EB&color=fff",
    },
  });

  await prisma.coachMentorProfile.upsert({
    where: { userId: coach1.id },
    update: {},
    create: {
      userId: coach1.id,
      type: ProfileType.COACH,
      bio: "15 yıllık deneyime sahip ICF Profesyonel Sertifikalı Koç (PCC). Kariyer geçişi, liderlik gelişimi ve kurumsal koçluk alanlarında uzmanlaşmış olup 300+ saatlik koçluk pratiğiyle danışanlarına dönüşüm süreçlerinde eşlik ediyorum.",
      specializations: ["career", "leadership", "executive"],
      icfLevel: IcfLevel.PCC,
      icfCertificateVerified: true,
      experienceYears: 15,
      sessionPrice: 800,
      currency: "TRY",
      offersFreefIntro: true,
      totalSessions: 245,
      totalHours: 204.17,
      averageRating: 4.9,
      reviewCount: 87,
      status: ProfileStatus.APPROVED,
      availabilitySchedule: {
        monday: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
        tuesday: ["09:00", "10:00", "11:00", "14:00", "15:00"],
        wednesday: ["09:00", "10:00", "14:00", "15:00", "16:00"],
        thursday: ["10:00", "11:00", "14:00", "15:00", "16:00"],
        friday: ["09:00", "10:00", "11:00"],
      },
    },
  });
  console.log("✓ Coach 1 created:", coach1.email);

  const coach2 = await prisma.user.upsert({
    where: { email: "ayse.mentor@yetkinn.com" },
    update: {},
    create: {
      email: "ayse.mentor@yetkinn.com",
      firstName: "Ayşe",
      lastName: "Kaya",
      passwordHash: hashPassword("mentor123!"),
      role: UserRole.MENTOR,
      emailVerifiedAt: new Date(),
      avatarUrl: "https://ui-avatars.com/api/?name=Ayse+Kaya&background=7C3AED&color=fff",
    },
  });

  await prisma.coachMentorProfile.upsert({
    where: { userId: coach2.id },
    update: {},
    create: {
      userId: coach2.id,
      type: ProfileType.MENTOR,
      bio: "Finans sektöründe 20 yıllık deneyimim var. Kurumsal finansman, yatırım stratejileri ve finansal kariyer gelişimi konularında mentorluk yapıyorum.",
      specializations: ["finance", "business", "career"],
      icfLevel: IcfLevel.NONE,
      icfCertificateVerified: false,
      experienceYears: 20,
      sessionPrice: 600,
      currency: "TRY",
      offersFreefIntro: true,
      totalSessions: 132,
      totalHours: 110,
      averageRating: 4.7,
      reviewCount: 54,
      status: ProfileStatus.APPROVED,
    },
  });
  console.log("✓ Coach 2 (Mentor) created:", coach2.email);

  const coach3 = await prisma.user.upsert({
    where: { email: "zeynep.coach@yetkinn.com" },
    update: {},
    create: {
      email: "zeynep.coach@yetkinn.com",
      firstName: "Zeynep",
      lastName: "Arslan",
      passwordHash: hashPassword("coach123!"),
      role: UserRole.COACH,
      emailVerifiedAt: new Date(),
      avatarUrl: "https://ui-avatars.com/api/?name=Zeynep+Arslan&background=059669&color=fff",
    },
  });

  await prisma.coachMentorProfile.upsert({
    where: { userId: coach3.id },
    update: {},
    create: {
      userId: coach3.id,
      type: ProfileType.BOTH,
      bio: "ACC sertifikalı yaşam koçu ve girişimcilik mentoru. Kişisel dönüşüm, wellness ve startup koçluğu alanlarında çalışıyorum.",
      specializations: ["life", "wellness", "startup"],
      icfLevel: IcfLevel.ACC,
      icfCertificateVerified: true,
      experienceYears: 7,
      sessionPrice: 500,
      currency: "TRY",
      offersFreefIntro: true,
      totalSessions: 89,
      totalHours: 74.17,
      averageRating: 4.8,
      reviewCount: 41,
      status: ProfileStatus.APPROVED,
    },
  });
  console.log("✓ Coach 3 created:", coach3.email);

  // --- Regular user ---
  const user1 = await prisma.user.upsert({
    where: { email: "elif@example.com" },
    update: {},
    create: {
      email: "elif@example.com",
      firstName: "Elif",
      lastName: "Şahin",
      passwordHash: hashPassword("user123!"),
      role: UserRole.USER,
      emailVerifiedAt: new Date(),
      onboardingAnswers: {
        goals: ["career_transition", "leadership"],
        coachingType: "coach",
        budget: "500-1000",
        frequency: "weekly",
        language: "tr",
      },
    },
  });
  console.log("✓ Regular user created:", user1.email);

  console.log("\n✅ Seeding complete!");
  console.log("\n📋 Test Credentials:");
  console.log("  Admin:   admin@yetkinn.com / admin123!");
  console.log("  Coach:   dr.mehmet@yetkinn.com / coach123!");
  console.log("  Mentor:  ayse.mentor@yetkinn.com / mentor123!");
  console.log("  User:    elif@example.com / user123!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
