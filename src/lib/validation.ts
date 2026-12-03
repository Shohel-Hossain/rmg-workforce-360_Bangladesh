import { validateNid } from "./nid";
import { z } from "zod";
import { DISTRICTS } from "./geo";

const phone = z.string().trim().regex(/^(\+?880|0)?1[3-9]\d{8}$/, "Enter a valid Bangladesh mobile number");
export const workerRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameBn: z.string().trim().max(100).optional().or(z.literal("")),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => {
    const age = (Date.now() - new Date(d).getTime()) / 3.15576e10;
    return age >= 18 && age <= 75;
  }, "Worker must be between 18 and 75 years old"),
  gender: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["female", "male"]).optional()),
  phone,
  district: z.enum(DISTRICTS as [string, ...string[]]),
  department: z.string().min(2),
  designation: z.string().min(2),
  experienceYears: z.coerce.number().int().min(0).max(50),
  nid: z.string().trim().optional().refine((v) => !v || validateNid(v) === null, "NID or birth registration number must be 10, 13 or 17 digits"),
  fatherName: z.string().trim().max(100).optional(),
  motherName: z.string().trim().max(100).optional(),
  address: z.string().trim().max(250).optional(),
  upazila: z.string().trim().max(80).optional(),
  permanentAddress: z.string().trim().max(250).optional(),
  education: z.enum(["None recorded", "Primary", "Class 8", "SSC", "HSC", "Diploma", "Degree"]).optional(),
  emergencyName: z.string().trim().max(100).optional(),
  emergencyRelation: z.string().trim().max(40).optional(),
  emergencyPhone: z.preprocess((v) => (v === "" ? undefined : v), phone.optional()),
  wageMethod: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["cash", "bank", "mobile_banking"]).optional()),
  bloodGroup: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional()),
  hasPhoto: z.coerce.boolean().optional(),
  consent: z.literal(true, { message: "Worker consent is required" }),
});
export const workerProfileUpdateSchema = workerRegistrationSchema.pick({ nid: true, fatherName: true, motherName: true, address: true, upazila: true, permanentAddress: true, education: true, emergencyName: true, emergencyRelation: true, emergencyPhone: true, wageMethod: true, bloodGroup: true, hasPhoto: true });
export const idCardSchema = z.object({ workerId: z.string().regex(/^WR-\d{5,}$/), months: z.coerce.number().refine((n) => [6, 12, 24].includes(n), "Choose 6, 12 or 24 months") });
export type WorkerRegistrationInput = z.infer<typeof workerRegistrationSchema>;

export const grievanceSchema = z.object({
  category: z.enum(["incorrect_employment_info", "salary_settlement_issue", "unauthorized_profile_change", "identity_mismatch", "employment_verification_issue", "other"]),
  description: z.string().trim().min(10, "Please describe the issue (at least 10 characters)").max(4000),
});
export const changeRequestSchema = z.object({
  field: z.enum(["name", "name_bn", "contact_number", "district", "education", "designation"]),
  newValue: z.string().trim().min(1).max(200),
});
export const employmentEventSchema = z.object({
  workerId: z.string().regex(/^WR-\d{5,}$/),
  type: z.enum(["new_joining", "probation", "permanent", "department_transfer", "designation_change", "salary_update", "resignation", "termination", "retrenchment", "factory_closure", "contract_expiration", "re_employment"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().max(1000).optional(),
  factoryComment: z.string().trim().max(500, "Keep the comment under 500 characters").optional(),
});
export const eventReplySchema = z.object({ id: z.string().regex(/^EV-\d+$/), reply: z.string().trim().min(3, "Write at least 3 characters").max(500) });

export const ALLOWED_UPLOAD_MIME = ["application/pdf", "image/jpeg", "image/png"] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export function validateUpload(file: { type: string; size: number; name: string }): string | null {
  if (!(ALLOWED_UPLOAD_MIME as readonly string[]).includes(file.type)) return "Only PDF, JPEG or PNG files are allowed";
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) return "File must be between 1 byte and 5 MB";
  if (/[\\/]|\.\./.test(file.name)) return "Invalid file name";
  return null;
}

export const incidentSchema = z.object({
  factoryId: z.string().regex(/^F-\d+$/).optional(),
  kind: z.enum(["fire", "structural", "machinery", "chemical", "electrical", "blocked_exit", "overcrowding", "compliance_violation"]),
  severity: z.enum(["near_miss", "minor", "serious", "critical"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => d <= new Date().toISOString().slice(0, 10), "Date cannot be in the future"),
  floor: z.coerce.number().int().min(0).max(40),
  injuries: z.coerce.number().int().min(0).max(5000).default(0),
  fatalities: z.coerce.number().int().min(0).max(5000).default(0),
  summary: z.string().trim().min(10, "Describe what happened (at least 10 characters)").max(1000),
});
export const replySchema = z.object({ id: z.string().regex(/^INC-\d+$/), reply: z.string().trim().min(5).max(1000) });
