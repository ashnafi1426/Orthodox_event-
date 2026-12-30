import { z } from "zod";

export const adminRoleSchema = z.enum([
  "SUPER_ADMIN",
  "CONTENT_ADMIN",
  "PORTFOLIO_MANAGER",
  "INQUIRY_MANAGER",
]);

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  totpCode: z.string().trim().optional(),
});

export const strongPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters long.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/[0-9]/, "Password must contain at least one number.");

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .string()
    .trim()
    .email()
    .transform((v) => v.toLowerCase()),
  role: adminRoleSchema,
  temporaryPassword: z.union([strongPasswordSchema, z.literal("")]).optional(),
});

export const updateAdminUserRoleSchema = z.object({
  userId: z.string().min(1),
  role: adminRoleSchema,
});

export const toggleAdminUserStatusSchema = z.object({
  userId: z.string().min(1),
  isActive: z.boolean(),
});

export const requestPasswordResetSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((v) => v.toLowerCase()),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(32),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
