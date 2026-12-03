export type RoleCode =
  | "super_admin" | "government_admin" | "bgmea_admin" | "bkmea_admin" | "dife_officer"
  | "factory_owner" | "factory_hr_manager" | "factory_hr_executive" | "worker" | "auditor" | "researcher";

export type Verification = "unverified" | "pending" | "verified" | "disputed" | "rejected";
export type EmploymentStatus = "employed" | "available" | "inactive";
export type EventType =
  | "new_joining" | "probation" | "permanent" | "department_transfer" | "designation_change"
  | "salary_update" | "resignation" | "termination" | "retrenchment" | "factory_closure"
  | "contract_expiration" | "re_employment";
export type SeparationCategory =
  | "voluntary_resignation" | "retrenchment" | "termination" | "contract_expiration"
  | "factory_closure" | "mutual_separation" | "other_under_review";
export type GrievanceStatus = "submitted" | "under_review" | "info_required" | "resolved" | "rejected" | "appealed";
export type GrievanceCategory =
  | "incorrect_employment_info" | "salary_settlement_issue" | "unauthorized_profile_change"
  | "identity_mismatch" | "employment_verification_issue" | "other";

export interface Worker {
  id: string; code: string; name: string; nameBn: string; dob: string; gender: "female" | "male";
  phone: string; district: string; division: string; upazila: string; address: string;
  education: string; skills: string[]; jobCategory: string; department: string; designation: string;
  experienceYears: number; status: EmploymentStatus; verification: Verification; registeredAt: string;
  currentFactoryId: string | null; lastFactoryId: string | null;
  /** Added in phase 4. Optional so older records stay valid. Full NID is never kept: only last 4 digits and a salted hash. */
  nidLast4?: string; nidHash?: string; fatherName?: string; motherName?: string; permanentAddress?: string;
  emergencyName?: string; emergencyRelation?: string; emergencyPhone?: string; wageMethod?: "cash" | "bank" | "mobile_banking";
  /** Which documents were provided. In demo mode the files themselves are never stored on the server. */
  registeredByFactoryId?: string;
  /** Optional, printed on the ID card only when entered. Visible to the employing factory, admins and the worker. */
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  /** The current ID card. Issued by one factory, in that factory's name; a later factory issues its own. */
  idCard?: { factoryId: string; serial: string; issuedOn: string; expiresOn: string };
  docs?: { photo: boolean; nidFront: boolean; nidBack: boolean };
}
export interface Factory {
  id: string; code: string; name: string; nameBn: string; membership: "BGMEA" | "BKMEA" | "None";
  membershipVerified: boolean; address: string; district: string; division: string; type: string;
  products: string[]; declaredWorkers: number; hrContact: string; active: boolean;
  verification: Verification; vacancies: number;
  lat: number; lng: number; safety: FactorySafety;
}
/** Self-declared building/safety profile. Never presented as verified unless an inspection source is recorded. */
export interface FactorySafety {
  floors: number; exits: number; fireAlarm: boolean; sprinklers: boolean; lastFireDrill: string | null;
  lastInspection: string | null; structuralCertificate: "valid" | "expired" | "unknown"; verified: boolean;
}
export type IncidentKind = "fire" | "structural" | "machinery" | "chemical" | "electrical" | "blocked_exit" | "overcrowding" | "compliance_violation";
export type IncidentClass = "incident" | "hazard" | "violation";
export type Severity = "near_miss" | "minor" | "serious" | "critical";
export type IncidentStatus = "reported" | "under_review" | "verified" | "closed" | "disputed";
export type IncidentSource = "factory_self_report" | "inspection" | "worker_report";
export interface Incident {
  id: string; factoryId: string; date: string; kind: IncidentKind; severity: Severity; status: IncidentStatus; source: IncidentSource;
  floor: number; injuries: number; fatalities: number; summary: string; cause: string | null;
  remediation: { item: string; due: string; done: boolean }[]; reply: string | null;
  /** ISO timestamp set when the report is entered; seeded records only have `date`. */
  reportedAt?: string;
}
export const INCIDENT_CLASS: Record<IncidentKind, IncidentClass> = {
  fire: "incident", structural: "incident", machinery: "incident", chemical: "incident", electrical: "incident",
  blocked_exit: "hazard", overcrowding: "hazard", compliance_violation: "violation",
};
export interface EmploymentEvent {
  id: string; workerId: string; factoryId: string; type: EventType; date: string;
  submittedBy: string; verification: Verification; notified: boolean; note?: string;
  /** Factual comment from the factory on a separation. Visible to the worker, who may reply and dispute. */
  factoryComment?: string; workerReply?: string;
  separationCategory?: SeparationCategory;
}
export interface Grievance {
  id: string; workerId: string; category: GrievanceCategory; description: string;
  status: GrievanceStatus; createdAt: string; reviewer: string | null; resolution: string | null;
  history: { at: string; actor: string; status: GrievanceStatus; note: string }[];
}
export interface AuditEntry { id: number; at: string; actor: string; role: RoleCode; action: string; entity: string }
export interface Notification { id: string; title: string; body: string; at: string; read: boolean; channel: "in_app" | "email" | "sms"; delivery: "delivered" | "not_configured" }
export interface ChangeRequest { id: string; workerId: string; field: string; oldValue: string; newValue: string; status: "pending" | "approved" | "rejected" }
export interface VerificationRequest { id: string; workerId: string; factoryId: string; consent: boolean; status: "pending" | "approved" | "denied"; at: string }
