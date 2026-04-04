import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z
    .string()
    .min(8, "Şifre en az 8 karakter olmalıdır")
    .regex(/[A-Z]/, "En az bir büyük harf içermelidir")
    .regex(/[0-9]/, "En az bir rakam içermelidir"),
  firstName: z.string().min(2, "Ad en az 2 karakter olmalıdır").max(50),
  lastName: z.string().min(2, "Soyad en az 2 karakter olmalıdır").max(50),
  role: z.enum(["USER", "COACH", "MENTOR"]).default("USER"),
});

export const LoginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(1, "Şifre gereklidir"),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
});

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8, "Şifre en az 8 karakter olmalıdır")
      .regex(/[A-Z]/, "En az bir büyük harf içermelidir")
      .regex(/[0-9]/, "En az bir rakam içermelidir"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
  });

export const VerifyOtpSchema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, "Geçerli bir telefon numarası girin"),
  otp: z.string().length(6, "OTP 6 haneli olmalıdır"),
});

export const OnboardingSchema = z.object({
  goals: z.array(z.string()).min(1, "En az bir hedef seçin"),
  coachingType: z.enum(["coach", "mentor", "both"]),
  budget: z.enum(["0-500", "500-1000", "1000-2000", "2000+"]).optional(),
  frequency: z.enum(["weekly", "biweekly", "monthly"]).optional(),
  language: z.enum(["tr", "en"]).default("tr"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;
export type OnboardingInput = z.infer<typeof OnboardingSchema>;
