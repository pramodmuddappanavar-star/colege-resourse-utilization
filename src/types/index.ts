export type UserRole = 'user' | 'owner' | 'manager' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institution: string;
  department: string;
  avatar: string;
  trustScore: number;
  completedBookingsCount: number;
  certifications: string[]; // IDs of passed training modules
  activeReservationsCount: number;
  isVerified: boolean;
  phone?: string;
  studentOrStaffId?: string;
}

export type ResourceCategory =
  | '3d_printer'
  | 'dslr_camera'
  | 'workstation'
  | 'electronics_tools'
  | 'fabrication'
  | 'laser_cutter'
  | 'meeting_room'
  | 'classroom'
  | 'research_facility'
  | 'robotics_kit'
  | 'testing_device';

export type ResourceStatus = 'available' | 'in_use' | 'maintenance' | 'reserved';

export interface ResourceRequirement {
  id: string;
  title: string;
  description: string;
  mandatory: boolean;
}

export interface Resource {
  id: string;
  name: string;
  category: ResourceCategory;
  categoryLabel: string;
  description: string;
  institution: string;
  location: string;
  room: string;
  ownerId: string;
  ownerName: string;
  ownerContact: string;
  status: ResourceStatus;
  images: string[];
  specifications: Record<string, string>;
  hourlyRate: number; // 0 for free
  depositAmount: number;
  maxDurationHours: number;
  requiresApproval: boolean;
  requiredTrainingIds: string[];
  trainingName?: string;
  safetyInstructions: string[];
  cancellationPolicy: string;
  serialNumber: string;
  assetTag: string;
  lifetimeHours: number;
  conditionRating: 'Pristine' | 'Excellent' | 'Good' | 'Fair';
  accessories: string[];
  featured?: boolean;
}

export type BookingStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'overdue'
  | 'waitlisted';

export interface Booking {
  id: string;
  resourceId: string;
  resourceName: string;
  resourceCategory: ResourceCategory;
  resourceImage: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  userTrustScore: number;
  userDepartment: string;
  startTime: string; // ISO String
  endTime: string;   // ISO String
  durationHours: number;
  purpose: string;
  projectType: 'Academic Research' | 'Coursework' | 'Startup Innovation' | 'Personal Project';
  status: BookingStatus;
  waitlistPosition?: number;
  rejectionReason?: string;
  checkInTime?: string;
  checkOutTime?: string;
  qrCodeToken: string;
  totalFee: number;
  depositHeld: number;
  // Initial check-in condition
  initialConditionNotes?: string;
  initialConditionRating?: string;
  initialPhotoUrl?: string;
  initialChecklistConfirmed?: boolean;
  // Return check-out condition
  returnConditionNotes?: string;
  returnConditionRating?: string;
  returnPhotoUrl?: string;
  accessoriesReturned?: boolean;
  ownerReturnConfirmed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentMaintenanceLog {
  id: string;
  date: string;
  type: 'Scheduled Calibration' | 'Firmware Update' | 'Deep Cleaning' | 'Component Replacement';
  technician: string;
  notes: string;
  cost: number;
}

export interface EquipmentConditionRecord {
  id: string;
  date: string;
  rating: string;
  inspector: string;
  notes: string;
  photoUrl: string;
}

export interface DigitalEquipmentPassport {
  resourceId: string;
  assetTag: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  acquisitionDate: string;
  originalValue: number;
  totalBookingsCount: number;
  totalHoursRun: number;
  currentCustodian: string;
  institution: string;
  maintenanceLogs: EquipmentMaintenanceLog[];
  conditionHistory: EquipmentConditionRecord[];
  incidentCount: number;
  qrHash: string;
}

export type IncidentCategory =
  | 'physical_damage'
  | 'missing_accessories'
  | 'late_return'
  | 'safety_violation'
  | 'scheduling_conflict';

export type IncidentSeverity = 'minor' | 'moderate' | 'critical';
export type IncidentStatus = 'reported' | 'investigating' | 'resolved' | 'dismissed';

export interface Incident {
  id: string;
  bookingId: string;
  resourceId: string;
  resourceName: string;
  reportedById: string;
  reportedByName: string;
  reportedRole: UserRole;
  category: IncidentCategory;
  severity: IncidentSeverity;
  description: string;
  photoUrls: string[];
  status: IncidentStatus;
  assignedManagerId?: string;
  assignedManagerName?: string;
  resolutionNotes?: string;
  resolutionDate?: string;
  timestamp: string;
}

export type AuditEventType =
  | 'RESOURCE_CREATED'
  | 'RESOURCE_UPDATED'
  | 'BOOKING_REQUESTED'
  | 'ELIGIBILITY_VERIFIED'
  | 'BOOKING_APPROVED'
  | 'BOOKING_REJECTED'
  | 'WAITLIST_ENQUEUED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'INCIDENT_REPORTED'
  | 'INCIDENT_RESOLVED'
  | 'MAINTENANCE_LOGGED'
  | 'FAIRSHARE_ADJUSTED';

export interface AuditLog {
  id: string;
  eventType: AuditEventType;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  resourceId?: string;
  resourceName?: string;
  bookingId?: string;
  details: Record<string, any>;
  timestamp: string;
  hashSignature: string; // Append-only cryptographic validation stamp
}

export interface TrainingCourse {
  id: string;
  title: string;
  category: ResourceCategory;
  institution: string;
  durationMinutes: number;
  description: string;
  safetyLevel: 'Standard' | 'Elevated' | 'High Hazard';
  modules: { title: string; summary: string }[];
}

export interface FairShareMetric {
  maxConcurrentBookings: number;
  currentActive: number;
  weeklyHoursCap: number;
  weeklyHoursUsed: number;
  priorityScore: number;
  allocationTier: 'Standard' | 'Priority Research' | 'Undergraduate Capstone';
}

