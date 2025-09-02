import { z } from "zod";

export const customerSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone_number: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  email: z.string().email().optional().or(z.literal("")),
  account_type: z.enum(["standard", "premium"]).optional()
});

export const addressSchema = z.object({
  customer_id: z.number().int().positive(),
  address_details: z.string().min(3),
  city: z.string().min(1),
  state: z.string().min(1),
  pin_code: z.string().regex(/^\d{6}$/, "PIN must be 6 digits"),
  is_active: z.boolean().optional()
});

export function validate(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const details = parsed.error.issues.map(i => (i.path.join(".") || "field")+": "+i.message);
    const error = new Error("Validation failed");
    error.status = 400;
    error.details = details;
    throw error;
  }
  return parsed.data;
}
