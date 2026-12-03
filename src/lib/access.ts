import type { DemoDataset } from "./demo-data";
import type { RoleCode, Worker, EmploymentEvent, Grievance, Factory, Incident } from "./types";
import { can, ForbiddenError } from "./rbac";

export interface Actor { role: RoleCode; factoryId?: string | null; workerId?: string | null; name?: string }

/** Server-side scoping layer. All data reads in the app go through these functions. */
export function visibleWorkers(a: Actor, ds: DemoDataset): Worker[] {
  if (can(a.role, "workers:read:any")) return ds.workers;
  if (can(a.role, "workers:read:factory") && a.factoryId) {
    const ids = new Set(ds.events.filter((e) => e.factoryId === a.factoryId).map((e) => e.workerId));
    const consented = new Set(ds.verifications.filter((v) => v.factoryId === a.factoryId && v.status === "approved" && v.consent).map((v) => v.workerId));
    return ds.workers.filter((w) => ids.has(w.id) || consented.has(w.id) || w.registeredByFactoryId === a.factoryId);
  }
  if (can(a.role, "workers:read:self") && a.workerId) return ds.workers.filter((w) => w.id === a.workerId);
  return [];
}
export function getWorker(a: Actor, ds: DemoDataset, id: string): Worker | null {
  return visibleWorkers(a, ds).find((w) => w.id === id) ?? null;
}
/** Removes restricted fields unless the role may view personal information. */
export function seesFullProfile(a: Actor, w: Worker): boolean {
  const seeAll = can(a.role, "workers:pii:view") || (a.role === "worker" && a.workerId === w.id);
  return seeAll || (can(a.role, "workers:read:factory") && !!a.factoryId && (w.currentFactoryId === a.factoryId || w.registeredByFactoryId === a.factoryId));
}
export function redactWorker(a: Actor, w: Worker): Worker {
  const seeAll = can(a.role, "workers:pii:view") || (a.role === "worker" && a.workerId === w.id);
  const factoryHr = can(a.role, "workers:read:factory");
  // Sensitive extras (NID digits, parents, emergency contact, documents) only for the factory that employs or registered the worker, never for a factory that merely holds a consent-based check.
  const own = factoryHr && !!a.factoryId && (w.currentFactoryId === a.factoryId || w.registeredByFactoryId === a.factoryId);
  const full = seeAll || own;
  return {
    ...w,
    nidHash: undefined,
    nidLast4: full ? w.nidLast4 : undefined, fatherName: full ? w.fatherName : undefined, motherName: full ? w.motherName : undefined,
    permanentAddress: full ? w.permanentAddress : undefined, emergencyName: full ? w.emergencyName : undefined, emergencyRelation: full ? w.emergencyRelation : undefined,
    emergencyPhone: full ? w.emergencyPhone : undefined, wageMethod: full ? w.wageMethod : undefined, bloodGroup: full ? w.bloodGroup : undefined, idCard: full ? w.idCard : undefined, docs: full ? w.docs : undefined,
    address: full ? w.address : "Restricted",
    phone: seeAll || factoryHr ? w.phone : "Restricted",
    dob: seeAll || factoryHr ? w.dob : "Restricted",
    gender: (seeAll ? w.gender : undefined) as Worker["gender"],
  };
}
/** Employment events: own factory only for factory roles; other factories' history only with the worker's consent. */
/** A factory sees another factory's separation only after the worker consented. Its comment is hidden while the worker disputes it. */
function presentEvent(a: Actor, e: EmploymentEvent): EmploymentEvent {
  const foreign = !!a.factoryId && e.factoryId !== a.factoryId && a.role !== "worker";
  if (!foreign) return e;
  return { ...e, note: undefined, factoryComment: e.verification === "disputed" ? undefined : e.factoryComment };
}
export function visibleEvents(a: Actor, ds: DemoDataset, workerId?: string): EmploymentEvent[] {
  let evs = ds.events;
  if (workerId) evs = evs.filter((e) => e.workerId === workerId);
  if (can(a.role, "workers:read:any")) return evs;
  if (a.role === "worker") return evs.filter((e) => e.workerId === a.workerId);
  if (a.factoryId && can(a.role, "employment:read:factory")) {
    const consented = new Set(ds.verifications.filter((v) => v.factoryId === a.factoryId && v.status === "approved" && v.consent).map((v) => v.workerId));
    return evs.filter((e) => e.factoryId === a.factoryId || consented.has(e.workerId)).map((e) => presentEvent(a, e));
  }
  return [];
}
export function visibleGrievances(a: Actor, ds: DemoDataset): Grievance[] {
  if (can(a.role, "grievance:review")) return ds.grievances;
  if (a.role === "worker") return ds.grievances.filter((g) => g.workerId === a.workerId);
  return []; // factories never see grievances (complainant protection)
}
export function visibleFactories(a: Actor, ds: DemoDataset): Factory[] {
  if (!can(a.role, "factories:read")) return [];
  if (a.factoryId && !can(a.role, "workers:read:any") && ["factory_owner", "factory_hr_manager", "factory_hr_executive"].includes(a.role)) return ds.factories.filter((f) => f.id === a.factoryId);
  return ds.factories;
}
export function requireFactoryScope(a: Actor, factoryId: string) {
  if (can(a.role, "workers:read:any")) return;
  if (a.factoryId !== factoryId) throw new ForbiddenError("Cross-factory access denied");
}

/** Incidents: authorised bodies see all; a factory sees only its own. Researchers and workers get none (aggregates only elsewhere). */
export function visibleIncidents(a: Actor, ds: DemoDataset): Incident[] {
  if (can(a.role, "incidents:read:any")) return ds.incidents;
  if (can(a.role, "incidents:read:factory") && a.factoryId) return ds.incidents.filter((i) => i.factoryId === a.factoryId);
  return [];
}
