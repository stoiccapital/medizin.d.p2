/**
 * Schema definition, validation, and helper functions for medicine plan data
 * Handles data model structure, validation rules, and frequency-to-time mapping
 */

// Default empty plan structure
export const DEFAULT_PLAN = {
  patient: {
    fullName: "",
    dob: ""
  },
  plan: {
    title: "",
    startDate: "",
    durationDays: 1,
    notes: ""
  },
  medications: [],
  warnings: []
};

// Frequency enum mapping to times of day
export const FREQUENCY_TIMES = {
  QD: ['08:00'],           // Once daily
  BID: ['08:00', '20:00'], // Twice daily
  TID: ['08:00', '14:00', '20:00'], // Three times daily
  QID: ['08:00', '12:00', '16:00', '20:00'], // Four times daily
  PRN: [] // As needed - no specific times
};

// Frequency options for form dropdown
export const FREQUENCY_OPTIONS = [
  { value: 'QD', label: 'Once Daily (QD)' },
  { value: 'BID', label: 'Twice Daily (BID)' },
  { value: 'TID', label: 'Three Times Daily (TID)' },
  { value: 'QID', label: 'Four Times Daily (QID)' },
  { value: 'PRN', label: 'As Needed (PRN)' }
];

/**
 * Validates a complete medicine plan
 * @param {Object} plan - The plan to validate
 * @returns {Object} - {ok: boolean, errors: string[]}
 */
export function validatePlan(plan) {
  const errors = [];

  // Validate patient info
  if (!plan.patient) {
    errors.push("Patient information is required");
  } else {
    if (!plan.patient.fullName?.trim()) {
      errors.push("Patient full name is required");
    }
    if (!plan.patient.dob?.trim()) {
      errors.push("Patient date of birth is required");
    }
  }

  // Validate plan info
  if (!plan.plan) {
    errors.push("Plan information is required");
  } else {
    if (!plan.plan.title?.trim()) {
      errors.push("Plan title is required");
    }
    if (!plan.plan.startDate?.trim()) {
      errors.push("Plan start date is required");
    }
    if (!plan.plan.durationDays || plan.plan.durationDays < 1) {
      errors.push("Plan duration must be at least 1 day");
    }
  }

  // Validate medications
  if (!Array.isArray(plan.medications)) {
    errors.push("Medications must be an array");
  } else {
    plan.medications.forEach((med, index) => {
      const medErrors = validateMedication(med, index);
      errors.push(...medErrors);
    });
  }

  // Validate warnings (optional but should be array if present)
  if (plan.warnings && !Array.isArray(plan.warnings)) {
    errors.push("Warnings must be an array");
  }

  return {
    ok: errors.length === 0,
    errors
  };
}

/**
 * Validates a single medication
 * @param {Object} med - The medication to validate
 * @param {number} index - Index for error reporting
 * @returns {string[]} - Array of error messages
 */
export function validateMedication(med, index) {
  const errors = [];
  const prefix = `Medication ${index + 1}:`;

  if (!med.name?.trim()) {
    errors.push(`${prefix} Name is required`);
  }
  if (!med.dose?.trim()) {
    errors.push(`${prefix} Dose is required`);
  }
  if (!med.frequency?.trim()) {
    errors.push(`${prefix} Frequency is required`);
  }
  if (!med.durationDays || med.durationDays < 1) {
    errors.push(`${prefix} Duration must be at least 1 day`);
  }
  if (med.startOffsetDays < 0) {
    errors.push(`${prefix} Start offset cannot be negative`);
  }
  if (med.sequence < 1) {
    errors.push(`${prefix} Sequence must be at least 1`);
  }

  return errors;
}

/**
 * Gets times for a given frequency
 * @param {string} frequency - The frequency code (QD, BID, TID, QID, PRN)
 * @returns {string[]} - Array of time strings
 */
export function timesForFrequency(frequency) {
  return FREQUENCY_TIMES[frequency] || [];
}

/**
 * Creates a new empty medication object
 * @returns {Object} - New medication with default values
 */
export function createEmptyMedication() {
  return {
    id: `med_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: "",
    dose: "",
    route: "PO",
    frequency: "BID",
    timingNotes: "",
    sequence: 1,
    startOffsetDays: 0,
    durationDays: 1,
    extraInstructions: ""
  };
}

/**
 * Creates a new empty warning
 * @returns {string} - Empty string for new warning
 */
export function createEmptyWarning() {
  return "";
}
