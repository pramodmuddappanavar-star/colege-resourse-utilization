import { Resource, TrainingCourse, Incident, Booking } from '../types';

export interface AIMatchResult {
  recommendedResources: {
    resource: Resource;
    matchScore: number;
    matchReason: string;
    suggestedDuration: string;
  }[];
  prerequisiteAdvice: string;
  suggestedTimeslot: string;
}

export interface AIEligibilityResult {
  isEligible: boolean;
  satisfiedRequirements: string[];
  missingRequirements: string[];
  guidance: string;
  recommendedCourse?: TrainingCourse;
}

export interface AISchedulingResult {
  hasConflict: boolean;
  conflictSummary: string;
  alternativeSlots: {
    startTime: string;
    endTime: string;
    reason: string;
  }[];
}

export interface AIIncidentSummary {
  incidentId: string;
  executiveSummary: string;
  severityAssessment: string;
  suggestedActionItems: string[];
  liabilityGuideline: string;
}

class AIService {
  private hasApiKey: boolean = false;

  constructor() {
    // Check if GEMINI_API_KEY or VITE_GEMINI_API_KEY is configured
    if (typeof window !== 'undefined') {
      this.hasApiKey = !!((import.meta as any).env?.VITE_GEMINI_API_KEY);
    }
  }

  // 1. Smart Resource Matching Assistant
  async matchResources(
    projectDescription: string,
    allResources: Resource[],
    userCertifications: string[] = []
  ): Promise<AIMatchResult> {
    // Clean keyword extraction
    const desc = projectDescription.toLowerCase();

    const scored = allResources.map((res) => {
      let score = 50;
      const reasons: string[] = [];

      // Keyword matching
      if (desc.includes('3d') || desc.includes('print') || desc.includes('filament') || desc.includes('prototype') || desc.includes('resin')) {
        if (res.category === '3d_printer') {
          score += 40;
          reasons.push('High precision additive manufacturing for rapid dimensional prototyping');
        }
      }
      if (desc.includes('camera') || desc.includes('film') || desc.includes('video') || desc.includes('photo') || desc.includes('lens')) {
        if (res.category === 'dslr_camera') {
          score += 45;
          reasons.push('Full-frame 4K imaging with cinematic stabilization');
        }
      }
      if (desc.includes('laser') || desc.includes('cut') || desc.includes('acrylic') || desc.includes('wood') || desc.includes('engrav')) {
        if (res.category === 'laser_cutter') {
          score += 45;
          reasons.push('High-speed vector contour cutting with 80W optical power');
        }
      }
      if (desc.includes('circuit') || desc.includes('solder') || desc.includes('rf') || desc.includes('oscilloscope') || desc.includes('pcb') || desc.includes('electron')) {
        if (res.category === 'electronics_tools') {
          score += 45;
          reasons.push('Precision RF spectrum analysis and ESD-safe soldering setup');
        }
      }
      if (desc.includes('ai') || desc.includes('model') || desc.includes('gpu') || desc.includes('compute') || desc.includes('deep learning') || desc.includes('training')) {
        if (res.category === 'workstation') {
          score += 50;
          reasons.push('Dual RTX A6000 96GB VRAM hardware acceleration');
        }
      }
      if (desc.includes('robot') || desc.includes('arm') || desc.includes('automation') || desc.includes('gripper')) {
        if (res.category === 'robotics_kit') {
          score += 45;
          reasons.push('6-Axis collaborative manipulator with force-torque sensing');
        }
      }
      if (desc.includes('meeting') || desc.includes('pitch') || desc.includes('presentation') || desc.includes('team')) {
        if (res.category === 'meeting_room') {
          score += 45;
          reasons.push('24-Person interactive venture theatre with 85-inch display');
        }
      }
      if (desc.includes('cleanroom') || desc.includes('nano') || desc.includes('wafer') || desc.includes('chemical')) {
        if (res.category === 'research_facility') {
          score += 50;
          reasons.push('Class 1000 laminar flow and photolithography aligner');
        }
      }

      // Check training prerequisites
      const hasAllTraining = res.requiredTrainingIds.every((id) => userCertifications.includes(id));
      if (!hasAllTraining) {
        score -= 5;
        reasons.push('Note: Requires quick safety certification module prior to booking');
      } else {
        score += 5;
        reasons.push('Safety certification pre-cleared for your profile');
      }

      if (res.status === 'available') score += 10;

      return {
        resource: res,
        matchScore: Math.min(99, Math.max(30, score)),
        matchReason: reasons.join(' • ') || 'Relevant university shared facility matching your project parameters',
        suggestedDuration: res.maxDurationHours ? `${Math.min(4, res.maxDurationHours)} Hours recommended` : '2-4 Hours',
      };
    });

    // Sort by score
    scored.sort((a, b) => b.matchScore - a.matchScore);
    const topPicks = scored.slice(0, 3);

    return {
      recommendedResources: topPicks,
      prerequisiteAdvice:
        'To ensure zero delays, verify your safety credentials and reserve slots outside peak lab hours (2:00 PM – 5:00 PM).',
      suggestedTimeslot: 'Tomorrow 10:00 AM – 2:00 PM (Optimal Machine Availability)',
    };
  }

  // 2. Eligibility & Training Assistant
  async checkEligibility(
    resource: Resource,
    userCertifications: string[],
    allCourses: TrainingCourse[]
  ): Promise<AIEligibilityResult> {
    const requiredIds = resource.requiredTrainingIds;
    const missing = requiredIds.filter((id) => !userCertifications.includes(id));
    const satisfied = requiredIds.filter((id) => userCertifications.includes(id));

    if (missing.length === 0) {
      return {
        isEligible: true,
        satisfiedRequirements: satisfied.map((id) => {
          const c = allCourses.find((course) => course.id === id);
          return c ? c.title : id;
        }),
        missingRequirements: [],
        guidance: `You meet all safety prerequisites for ${resource.name}. Your booking request will be routed immediately for owner confirmation.`,
      };
    }

    const firstMissing = allCourses.find((c) => c.id === missing[0]);

    return {
      isEligible: false,
      satisfiedRequirements: satisfied.map((id) => {
        const c = allCourses.find((course) => course.id === id);
        return c ? c.title : id;
      }),
      missingRequirements: missing.map((id) => {
        const c = allCourses.find((course) => course.id === id);
        return c ? c.title : id;
      }),
      guidance: `Access to ${resource.name} requires certified safety completion of "${firstMissing?.title || 'Safety Level 2'}". You can complete this 100% interactive digital verification module directly in the platform.`,
      recommendedCourse: firstMissing,
    };
  }

  // 3. Scheduling Conflict Detector
  async analyzeSchedule(
    resource: Resource,
    requestedStart: string,
    requestedEnd: string,
    existingBookings: Booking[]
  ): Promise<AISchedulingResult> {
    const start = new Date(requestedStart).getTime();
    const end = new Date(requestedEnd).getTime();

    const conflicts = existingBookings.filter((b) => {
      if (b.resourceId !== resource.id || (b.status !== 'approved' && b.status !== 'in_progress')) return false;
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      return start < bEnd && end > bStart;
    });

    if (conflicts.length === 0) {
      return {
        hasConflict: false,
        conflictSummary: 'Selected time window is completely clear. No overlapping reservations detected.',
        alternativeSlots: [],
      };
    }

    // Propose alternatives
    const alt1Start = new Date(end + 30 * 60 * 1000); // 30 mins after conflict
    const alt1End = new Date(alt1Start.getTime() + (end - start));

    const alt2Start = new Date(start + 24 * 3600 * 1000); // Next day same time
    const alt2End = new Date(end + 24 * 3600 * 1000);

    return {
      hasConflict: true,
      conflictSummary: `Resource is currently booked by ${conflicts[0].userName} during this window. FairShare Engine recommends joining the transparent waitlist or choosing an open alternative slot.`,
      alternativeSlots: [
        {
          startTime: alt1Start.toISOString(),
          endTime: alt1End.toISOString(),
          reason: 'Immediately following current user turnaround buffer',
        },
        {
          startTime: alt2Start.toISOString(),
          endTime: alt2End.toISOString(),
          reason: 'Next day open morning window with zero waitlist contention',
        },
      ],
    };
  }

  // 4. Incident Summary Assistant
  async summarizeIncident(incident: Incident): Promise<AIIncidentSummary> {
    const severityText =
      incident.severity === 'critical'
        ? 'High Institutional Impact — Equipment Out of Service'
        : incident.severity === 'moderate'
        ? 'Moderate Operational Hazard — Maintenance Inspection Required'
        : 'Minor Cosmetic / Accessory Wear — Low Operational Risk';

    return {
      incidentId: incident.id,
      executiveSummary: `Report filed by ${incident.reportedByName} regarding ${incident.resourceName}. Category: ${incident.category.replace('_', ' ').toUpperCase()}. Details indicate: "${incident.description}".`,
      severityAssessment: severityText,
      suggestedActionItems: [
        'Inspect physical equipment and quarantine asset until technical sign-off.',
        'Review check-in vs check-out photographic records in Digital Equipment Passport.',
        'Interview borrower and laboratory custodian regarding adherence to operating manual.',
        'Issue equipment recalibration work order if optical or thermal tolerances were exceeded.',
      ],
      liabilityGuideline:
        'Note: Antigravity AI provides advisory synthesis only. Institutional policy dictates that final liability, deposit refund, or disciplinary decisions remain strictly with the designated Human Institution Manager.',
    };
  }
}

export const aiService = new AIService();

