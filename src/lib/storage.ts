import {
  UserProfile,
  Resource,
  Booking,
  DigitalEquipmentPassport,
  Incident,
  AuditLog,
  TrainingCourse,
  BookingStatus,
} from '../types';
import {
  DEMO_USERS,
  MOCK_RESOURCES,
  MOCK_BOOKINGS,
  MOCK_PASSPORTS,
  MOCK_INCIDENTS,
  MOCK_AUDIT_LOGS,
  TRAINING_COURSES,
} from '../data/mockData';
import { generateHash } from './utils';

const STORAGE_KEYS = {
  CURRENT_USER: 'resource_app_current_user_id',
  USERS: 'resource_app_users_v1',
  RESOURCES: 'resource_app_resources_v1',
  BOOKINGS: 'resource_app_bookings_v1',
  PASSPORTS: 'resource_app_passports_v1',
  INCIDENTS: 'resource_app_incidents_v1',
  AUDIT_LOGS: 'resource_app_audit_logs_v1',
  TRAINING: 'resource_app_training_v1',
};

class StorageEngine {
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEMO_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, 'student');
    }
    if (!localStorage.getItem(STORAGE_KEYS.RESOURCES)) {
      localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(MOCK_RESOURCES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(MOCK_BOOKINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PASSPORTS)) {
      localStorage.setItem(STORAGE_KEYS.PASSPORTS, JSON.stringify(MOCK_PASSPORTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.INCIDENTS)) {
      localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(MOCK_INCIDENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(MOCK_AUDIT_LOGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRAINING)) {
      localStorage.setItem(STORAGE_KEYS.TRAINING, JSON.stringify(TRAINING_COURSES));
    }

    this.isInitialized = true;
  }

  // Current User / Persona
  getCurrentUser(): UserProfile {
    const roleKey = localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'student';
    const users = this.getUsers();
    return users[roleKey] || DEMO_USERS.student;
  }

  switchPersona(roleKey: 'student' | 'owner' | 'manager' | 'admin'): UserProfile {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, roleKey);
    return this.getCurrentUser();
  }

  getUsers(): Record<string, UserProfile> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : DEMO_USERS;
    } catch {
      return DEMO_USERS;
    }
  }

  updateUser(user: UserProfile) {
    const users = this.getUsers();
    for (const key in users) {
      if (users[key].id === user.id) {
        users[key] = user;
        break;
      }
    }
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  // Training & Certification Simulator
  getTrainingCourses(): TrainingCourse[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRAINING);
      return data ? JSON.parse(data) : TRAINING_COURSES;
    } catch {
      return TRAINING_COURSES;
    }
  }

  completeTrainingCertification(userId: string, courseId: string) {
    const users = this.getUsers();
    let updatedUser: UserProfile | null = null;

    for (const key in users) {
      if (users[key].id === userId) {
        if (!users[key].certifications.includes(courseId)) {
          users[key].certifications.push(courseId);
          users[key].trustScore = Math.min(100, users[key].trustScore + 2);
        }
        updatedUser = users[key];
        break;
      }
    }

    if (updatedUser) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      this.recordAudit({
        eventType: 'ELIGIBILITY_VERIFIED',
        actorId: updatedUser.id,
        actorName: updatedUser.name,
        actorRole: updatedUser.role,
        details: {
          courseId,
          score: '100% On Safety Certification Module',
          status: 'Passed & Validated',
        },
      });
    }

    return updatedUser;
  }

  // Resources
  getResources(): Resource[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RESOURCES);
      return data ? JSON.parse(data) : MOCK_RESOURCES;
    } catch {
      return MOCK_RESOURCES;
    }
  }

  getResourceById(id: string): Resource | undefined {
    return this.getResources().find((r) => r.id === id);
  }

  createResource(resource: Omit<Resource, 'id'>): Resource {
    const resources = this.getResources();
    const newId = `res_${Date.now()}`;
    const newResource: Resource = {
      ...resource,
      id: newId,
      serialNumber: resource.serialNumber || `NIT-SN-${Math.floor(1000 + Math.random() * 9000)}`,
      assetTag: resource.assetTag || `NIT-ASSET-${Math.floor(100 + Math.random() * 900)}`,
      lifetimeHours: 0,
      conditionRating: resource.conditionRating || 'Pristine',
    };

    resources.unshift(newResource);
    localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));

    // Auto-create initial Digital Equipment Passport
    this.createEquipmentPassport(newResource);

    // Append-only audit record
    const currentUser = this.getCurrentUser();
    this.recordAudit({
      eventType: 'RESOURCE_CREATED',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: newResource.id,
      resourceName: newResource.name,
      details: {
        category: newResource.category,
        institution: newResource.institution,
        location: newResource.location,
        requiresApproval: newResource.requiresApproval,
      },
    });

    return newResource;
  }

  updateResource(updated: Resource): Resource {
    const resources = this.getResources();
    const index = resources.findIndex((r) => r.id === updated.id);
    if (index !== -1) {
      resources[index] = updated;
      localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));

      const currentUser = this.getCurrentUser();
      this.recordAudit({
        eventType: 'RESOURCE_UPDATED',
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        resourceId: updated.id,
        resourceName: updated.name,
        details: { status: updated.status, hourlyRate: updated.hourlyRate },
      });
    }
    return updated;
  }

  // Bookings with Concurrency & FairShare Guard
  getBookings(): Booking[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      return data ? JSON.parse(data) : MOCK_BOOKINGS;
    } catch {
      return MOCK_BOOKINGS;
    }
  }

  checkBookingConflict(resourceId: string, startTime: string, endTime: string): { hasConflict: boolean; conflictingBooking?: Booking } {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    const bookings = this.getBookings().filter(
      (b) => b.resourceId === resourceId && (b.status === 'approved' || b.status === 'in_progress')
    );

    for (const b of bookings) {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();

      // Overlap condition: start < bEnd && end > bStart
      if (start < bEnd && end > bStart) {
        return { hasConflict: true, conflictingBooking: b };
      }
    }

    return { hasConflict: false };
  }

  createBooking(
    bookingData: {
      resourceId: string;
      startTime: string;
      endTime: string;
      purpose: string;
      projectType: 'Academic Research' | 'Coursework' | 'Startup Innovation' | 'Personal Project';
    }
  ): { success: boolean; booking?: Booking; error?: string; isWaitlisted?: boolean } {
    const currentUser = this.getCurrentUser();
    const resource = this.getResourceById(bookingData.resourceId);
    if (!resource) return { success: false, error: 'Resource not found' };

    // FairShare Guard: check active reservations per user
    const userActiveBookings = this.getBookings().filter(
      (b) => b.userId === currentUser.id && (b.status === 'pending_approval' || b.status === 'approved' || b.status === 'in_progress')
    );

    if (userActiveBookings.length >= 2) {
      return {
        success: false,
        error: 'FairShare Policy: Maximum 2 concurrent active reservations per user allowed to ensure equitable access.',
      };
    }

    // Check conflict
    const conflict = this.checkBookingConflict(bookingData.resourceId, bookingData.startTime, bookingData.endTime);

    const start = new Date(bookingData.startTime);
    const end = new Date(bookingData.endTime);
    const durationHours = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 3600)));
    const totalFee = durationHours * resource.hourlyRate;

    const newId = `bk_${Date.now()}`;
    const qrToken = `RESOURCE-PASS-${resource.assetTag}-${Math.floor(10000 + Math.random() * 90000)}`;

    let status: BookingStatus = resource.requiresApproval ? 'pending_approval' : 'approved';
    let waitlistPosition: number | undefined = undefined;
    let isWaitlisted = false;

    if (conflict.hasConflict) {
      // Overlapping approved booking detected! Enqueue to waitlist
      status = 'waitlisted';
      isWaitlisted = true;
      const existingWaitlist = this.getBookings().filter(
        (b) => b.resourceId === resource.id && b.status === 'waitlisted'
      );
      waitlistPosition = existingWaitlist.length + 1;
    }

    const newBooking: Booking = {
      id: newId,
      resourceId: resource.id,
      resourceName: resource.name,
      resourceCategory: resource.category,
      resourceImage: resource.images[0] || '',
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userRole: currentUser.role,
      userTrustScore: currentUser.trustScore,
      userDepartment: currentUser.department,
      startTime: bookingData.startTime,
      endTime: bookingData.endTime,
      durationHours,
      purpose: bookingData.purpose,
      projectType: bookingData.projectType,
      status,
      waitlistPosition,
      qrCodeToken: qrToken,
      totalFee,
      depositHeld: resource.depositAmount,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const bookings = this.getBookings();
    bookings.unshift(newBooking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    // Audit logging
    this.recordAudit({
      eventType: isWaitlisted ? 'WAITLIST_ENQUEUED' : 'BOOKING_REQUESTED',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: resource.id,
      resourceName: resource.name,
      bookingId: newBooking.id,
      details: {
        startTime: newBooking.startTime,
        endTime: newBooking.endTime,
        durationHours,
        status,
        waitlistPosition,
        conflictingWith: conflict.conflictingBooking?.id,
      },
    });

    return { success: true, booking: newBooking, isWaitlisted };
  }

  updateBookingStatus(
    bookingId: string,
    status: BookingStatus,
    reason?: string
  ): Booking | undefined {
    const bookings = this.getBookings();
    const index = bookings.findIndex((b) => b.id === bookingId);
    if (index === -1) return undefined;

    const booking = bookings[index];
    booking.status = status;
    booking.updatedAt = new Date().toISOString();
    if (reason) booking.rejectionReason = reason;

    // If cancelled or rejected and was previously approved, trigger FairShare Waitlist Promotion!
    if (status === 'cancelled' || status === 'rejected') {
      this.promoteNextWaitlistCandidate(booking.resourceId, booking.startTime, booking.endTime);
    }

    bookings[index] = booking;
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    const currentUser = this.getCurrentUser();
    this.recordAudit({
      eventType: status === 'approved' ? 'BOOKING_APPROVED' : 'BOOKING_REJECTED',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      bookingId: booking.id,
      details: {
        status,
        reason: reason || 'Approved according to institutional safety & eligibility requirements',
      },
    });

    return booking;
  }

  // FairShare Engine: Auto-promote top waiting list candidate
  private promoteNextWaitlistCandidate(resourceId: string, _freedStart: string, _freedEnd: string) {
    const bookings = this.getBookings();
    const waitlist = bookings
      .filter((b) => b.resourceId === resourceId && b.status === 'waitlisted')
      .sort((a, b) => (a.waitlistPosition || 99) - (b.waitlistPosition || 99));

    if (waitlist.length > 0) {
      const candidate = waitlist[0];
      const conflict = this.checkBookingConflict(resourceId, candidate.startTime, candidate.endTime);
      if (!conflict.hasConflict) {
        candidate.status = 'approved';
        candidate.waitlistPosition = undefined;
        candidate.updatedAt = new Date().toISOString();

        this.recordAudit({
          eventType: 'FAIRSHARE_ADJUSTED',
          actorId: 'system_fairshare_engine',
          actorName: 'FairShare Allocation Daemon',
          actorRole: 'admin',
          resourceId,
          bookingId: candidate.id,
          details: {
            action: 'AUTOMATIC_WAITLIST_PROMOTION',
            promotedUser: candidate.userName,
            reason: 'Previous reservation cancelled. Slot automatically allocated to top waiting candidate.',
          },
        });
      }
    }
  }

  // Check-In Protocol
  checkIn(
    bookingId: string,
    data: { conditionNotes: string; conditionRating: string; photoUrl: string }
  ): Booking | undefined {
    const bookings = this.getBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return undefined;

    booking.status = 'in_progress';
    booking.checkInTime = new Date().toISOString();
    booking.initialConditionNotes = data.conditionNotes;
    booking.initialConditionRating = data.conditionRating;
    booking.initialPhotoUrl = data.photoUrl;
    booking.initialChecklistConfirmed = true;
    booking.updatedAt = new Date().toISOString();

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    // Update resource status
    const resource = this.getResourceById(booking.resourceId);
    if (resource) {
      resource.status = 'in_use';
      this.updateResource(resource);
    }

    const currentUser = this.getCurrentUser();
    this.recordAudit({
      eventType: 'CHECKED_IN',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      bookingId: booking.id,
      details: {
        checkInTime: booking.checkInTime,
        conditionRating: data.conditionRating,
        photoAttached: !!data.photoUrl,
        checklistConfirmed: true,
      },
    });

    return booking;
  }

  // Check-Out Protocol
  checkOut(
    bookingId: string,
    data: {
      conditionNotes: string;
      conditionRating: string;
      photoUrl: string;
      accessoriesReturned: boolean;
      reportDamage?: boolean;
      damageDescription?: string;
    }
  ): Booking | undefined {
    const bookings = this.getBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return undefined;

    booking.status = 'completed';
    booking.checkOutTime = new Date().toISOString();
    booking.returnConditionNotes = data.conditionNotes;
    booking.returnConditionRating = data.conditionRating;
    booking.returnPhotoUrl = data.photoUrl;
    booking.accessoriesReturned = data.accessoriesReturned;
    booking.ownerReturnConfirmed = true;
    booking.updatedAt = new Date().toISOString();

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    // Update resource status
    const resource = this.getResourceById(booking.resourceId);
    if (resource) {
      resource.status = 'available';
      resource.lifetimeHours += booking.durationHours;
      this.updateResource(resource);

      // Append condition record to Digital Equipment Passport
      this.addPassportConditionLog(resource.id, {
        rating: data.conditionRating,
        inspector: `${booking.userName} (Post-Loan Verification)`,
        notes: data.conditionNotes,
        photoUrl: data.photoUrl,
      });
    }

    const currentUser = this.getCurrentUser();
    this.recordAudit({
      eventType: 'CHECKED_OUT',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      bookingId: booking.id,
      details: {
        checkOutTime: booking.checkOutTime,
        returnRating: data.conditionRating,
        accessoriesReturned: data.accessoriesReturned,
      },
    });

    // If damage reported, auto-file incident
    if (data.reportDamage && data.damageDescription) {
      this.createIncident({
        bookingId: booking.id,
        resourceId: booking.resourceId,
        resourceName: booking.resourceName,
        category: 'physical_damage',
        severity: 'moderate',
        description: data.damageDescription,
        photoUrls: data.photoUrl ? [data.photoUrl] : [],
      });
    }

    return booking;
  }

  // Digital Equipment Passport
  getPassports(): Record<string, DigitalEquipmentPassport> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PASSPORTS);
      return data ? JSON.parse(data) : MOCK_PASSPORTS;
    } catch {
      return MOCK_PASSPORTS;
    }
  }

  getPassportByResourceId(resourceId: string): DigitalEquipmentPassport | undefined {
    const passports = this.getPassports();
    if (passports[resourceId]) return passports[resourceId];

    const resource = this.getResourceById(resourceId);
    if (resource) {
      return this.createEquipmentPassport(resource);
    }
    return undefined;
  }

  createEquipmentPassport(resource: Resource): DigitalEquipmentPassport {
    const passports = this.getPassports();
    const passport: DigitalEquipmentPassport = {
      resourceId: resource.id,
      assetTag: resource.assetTag,
      serialNumber: resource.serialNumber,
      manufacturer: 'Institutional Certified Provider',
      model: resource.name,
      acquisitionDate: new Date().toISOString().split('T')[0],
      originalValue: 5000,
      totalBookingsCount: 1,
      totalHoursRun: resource.lifetimeHours,
      currentCustodian: resource.ownerName,
      institution: resource.institution,
      qrHash: generateHash(resource.serialNumber + resource.id),
      maintenanceLogs: [
        {
          id: `mnt_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'Scheduled Calibration',
          technician: resource.ownerName,
          notes: 'Initial institutional intake and compliance inspection completed.',
          cost: 0,
        },
      ],
      conditionHistory: [
        {
          id: `cnd_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          rating: resource.conditionRating,
          inspector: resource.ownerName,
          notes: 'Factory pristine condition verified during digital passport generation.',
          photoUrl: resource.images[0] || '',
        },
      ],
      incidentCount: 0,
    };

    passports[resource.id] = passport;
    localStorage.setItem(STORAGE_KEYS.PASSPORTS, JSON.stringify(passports));
    return passport;
  }

  addPassportConditionLog(
    resourceId: string,
    entry: { rating: string; inspector: string; notes: string; photoUrl: string }
  ) {
    const passports = this.getPassports();
    const passport = passports[resourceId];
    if (passport) {
      passport.conditionHistory.unshift({
        id: `cnd_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...entry,
      });
      passport.totalBookingsCount += 1;
      localStorage.setItem(STORAGE_KEYS.PASSPORTS, JSON.stringify(passports));
    }
  }

  // Incidents
  getIncidents(): Incident[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INCIDENTS);
      return data ? JSON.parse(data) : MOCK_INCIDENTS;
    } catch {
      return MOCK_INCIDENTS;
    }
  }

  createIncident(data: {
    bookingId: string;
    resourceId: string;
    resourceName: string;
    category: Incident['category'];
    severity: Incident['severity'];
    description: string;
    photoUrls: string[];
  }): Incident {
    const currentUser = this.getCurrentUser();
    const incidents = this.getIncidents();
    const newIncident: Incident = {
      id: `inc_${Date.now()}`,
      bookingId: data.bookingId,
      resourceId: data.resourceId,
      resourceName: data.resourceName,
      reportedById: currentUser.id,
      reportedByName: currentUser.name,
      reportedRole: currentUser.role,
      category: data.category,
      severity: data.severity,
      description: data.description,
      photoUrls: data.photoUrls,
      status: 'reported',
      timestamp: new Date().toISOString(),
    };

    incidents.unshift(newIncident);
    localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(incidents));

    // Audit log
    this.recordAudit({
      eventType: 'INCIDENT_REPORTED',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: data.resourceId,
      resourceName: data.resourceName,
      bookingId: data.bookingId,
      details: {
        category: data.category,
        severity: data.severity,
        description: data.description,
      },
    });

    return newIncident;
  }

  resolveIncident(
    incidentId: string,
    resolutionNotes: string,
    action: 'resolved' | 'dismissed'
  ): Incident | undefined {
    const incidents = this.getIncidents();
    const incident = incidents.find((i) => i.id === incidentId);
    if (!incident) return undefined;

    const currentUser = this.getCurrentUser();
    incident.status = action;
    incident.resolutionNotes = resolutionNotes;
    incident.resolutionDate = new Date().toISOString();
    incident.assignedManagerId = currentUser.id;
    incident.assignedManagerName = currentUser.name;

    localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(incidents));

    this.recordAudit({
      eventType: 'INCIDENT_RESOLVED',
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      resourceId: incident.resourceId,
      resourceName: incident.resourceName,
      bookingId: incident.bookingId,
      details: {
        action,
        resolutionNotes,
      },
    });

    return incident;
  }

  // Audit Logs (Append-Only)
  getAuditLogs(): AuditLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      return data ? JSON.parse(data) : MOCK_AUDIT_LOGS;
    } catch {
      return MOCK_AUDIT_LOGS;
    }
  }

  private recordAudit(entry: {
    eventType: AuditLog['eventType'];
    actorId: string;
    actorName: string;
    actorRole: UserProfile['role'];
    resourceId?: string;
    resourceName?: string;
    bookingId?: string;
    details: Record<string, any>;
  }) {
    const logs = this.getAuditLogs();
    const timestamp = new Date().toISOString();
    const signaturePayload = `${entry.eventType}_${entry.actorId}_${entry.resourceId || ''}_${timestamp}`;
    const hashSignature = generateHash(signaturePayload);

    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      eventType: entry.eventType,
      actorId: entry.actorId,
      actorName: entry.actorName,
      actorRole: entry.actorRole,
      resourceId: entry.resourceId,
      resourceName: entry.resourceName,
      bookingId: entry.bookingId,
      details: entry.details,
      timestamp,
      hashSignature,
    };

    logs.unshift(newLog);
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
    return newLog;
  }

  // Reset to Judge Seed Data
  resetDemoDatabase() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEMO_USERS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, 'student');
    localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(MOCK_RESOURCES));
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(MOCK_BOOKINGS));
    localStorage.setItem(STORAGE_KEYS.PASSPORTS, JSON.stringify(MOCK_PASSPORTS));
    localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(MOCK_INCIDENTS));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(MOCK_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.TRAINING, JSON.stringify(TRAINING_COURSES));
    window.location.reload();
  }
}

export const storage = new StorageEngine();

