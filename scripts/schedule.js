/**
 * Date calculations and medication scheduling logic
 * Handles date math, medication timing, and schedule generation
 */

import { timesForFrequency } from './schema.js';

/**
 * Computes the end date based on start date and duration
 * @param {string} startDate - Start date in YYYY-MM-DD format
 * @param {number} durationDays - Duration in days
 * @returns {string} - End date in YYYY-MM-DD format
 */
export function computeEndDate(startDate, durationDays) {
  const start = new Date(startDate);
  const end = new Date(start);
  end.setDate(start.getDate() + durationDays - 1);
  return end.toISOString().split('T')[0];
}

/**
 * Checks if a medication is active on a given date
 * @param {Object} med - The medication
 * @param {string} planStartDate - Plan start date in YYYY-MM-DD format
 * @param {string} date - Date to check in YYYY-MM-DD format
 * @returns {boolean} - Whether the medication is active
 */
export function isActiveOnDate(med, planStartDate, date) {
  const planStart = new Date(planStartDate);
  const checkDate = new Date(date);
  const medStart = new Date(planStart);
  medStart.setDate(planStart.getDate() + (med.startOffsetDays || 0));
  
  const medEnd = new Date(medStart);
  medEnd.setDate(medStart.getDate() + (med.durationDays || 1) - 1);
  
  return checkDate >= medStart && checkDate <= medEnd;
}

/**
 * Gets the start date for a specific medication
 * @param {Object} med - The medication
 * @param {string} planStartDate - Plan start date in YYYY-MM-DD format
 * @returns {string} - Medication start date in YYYY-MM-DD format
 */
export function getMedicationStartDate(med, planStartDate) {
  const planStart = new Date(planStartDate);
  const medStart = new Date(planStart);
  medStart.setDate(planStart.getDate() + (med.startOffsetDays || 0));
  return medStart.toISOString().split('T')[0];
}

/**
 * Gets the end date for a specific medication
 * @param {Object} med - The medication
 * @param {string} planStartDate - Plan start date in YYYY-MM-DD format
 * @returns {string} - Medication end date in YYYY-MM-DD format
 */
export function getMedicationEndDate(med, planStartDate) {
  const medStart = getMedicationStartDate(med, planStartDate);
  return computeEndDate(medStart, med.durationDays || 1);
}

/**
 * Builds today's schedule for a given plan
 * @param {Object} plan - The medicine plan
 * @param {string} todayDate - Today's date in YYYY-MM-DD format (optional, defaults to today)
 * @returns {Array} - Array of scheduled items for today
 */
export function buildTodaySchedule(plan, todayDate = null) {
  const today = todayDate || new Date().toISOString().split('T')[0];
  const schedule = [];

  if (!plan || !plan.medications || !plan.plan) {
    return schedule;
  }

  plan.medications.forEach(med => {
    if (isActiveOnDate(med, plan.plan.startDate, today)) {
      const times = timesForFrequency(med.frequency);
      
      if (times.length === 0) {
        // PRN medications - show once without specific time
        schedule.push({
          time: null,
          name: med.name,
          dose: med.dose,
          route: med.route,
          frequency: med.frequency,
          timingNotes: med.timingNotes,
          extraInstructions: med.extraInstructions,
          isPRN: true
        });
      } else {
        // Scheduled medications - show for each time
        times.forEach(time => {
          schedule.push({
            time: time,
            name: med.name,
            dose: med.dose,
            route: med.route,
            frequency: med.frequency,
            timingNotes: med.timingNotes,
            extraInstructions: med.extraInstructions,
            isPRN: false
          });
        });
      }
    }
  });

  // Sort by time (PRN medications at the end)
  schedule.sort((a, b) => {
    if (a.isPRN && !b.isPRN) return 1;
    if (!a.isPRN && b.isPRN) return -1;
    if (a.isPRN && b.isPRN) return 0;
    return a.time.localeCompare(b.time);
  });

  return schedule;
}

/**
 * Formats a time string for display
 * @param {string} time - Time in HH:MM format
 * @returns {string} - Formatted time (e.g., "8:00 AM")
 */
export function formatTime(time) {
  if (!time) return '';
  
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  
  return `${displayHour}:${minutes} ${ampm}`;
}

/**
 * Gets the current date in YYYY-MM-DD format
 * @returns {string} - Current date
 */
export function getCurrentDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Formats a date for display
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {string} - Formatted date (e.g., "September 20, 2025")
 */
export function formatDate(date) {
  if (!date) return '';
  
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
