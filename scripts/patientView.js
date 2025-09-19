/**
 * Patient view rendering and display logic
 * Handles read-only display of medication plans, today's schedule, and step-by-step instructions
 */

import { 
  buildTodaySchedule, 
  formatTime, 
  formatDate, 
  getCurrentDate,
  computeEndDate,
  getMedicationStartDate,
  getMedicationEndDate
} from './schedule.js';

/**
 * Initializes the patient view with the given plan
 * @param {Object} plan - The medicine plan to display
 */
export function initPatientView(plan) {
  renderPatientView(plan);
}

/**
 * Renders the complete patient view
 * @param {Object} plan - The medicine plan to display
 */
function renderPatientView(plan) {
  const container = document.getElementById('patient-view');
  if (!container) return;

  if (!plan || !plan.patient?.fullName) {
    renderEmptyState(container);
    return;
  }

  const today = getCurrentDate();
  const todaySchedule = buildTodaySchedule(plan, today);
  const planEndDate = computeEndDate(plan.plan.startDate, plan.plan.durationDays);

  container.innerHTML = `
    <div class="patient-header">
      <h1>Medicine Plan</h1>
      <div class="patient-info">
        <h2>${plan.patient.fullName}</h2>
        <p class="patient-dob">Date of Birth: ${formatDate(plan.patient.dob)}</p>
      </div>
    </div>

    <div class="plan-overview">
      <h2>${plan.plan.title}</h2>
      <div class="plan-dates">
        <p><strong>Start Date:</strong> ${formatDate(plan.plan.startDate)}</p>
        <p><strong>End Date:</strong> ${formatDate(planEndDate)}</p>
        <p><strong>Duration:</strong> ${plan.plan.durationDays} day${plan.plan.durationDays !== 1 ? 's' : ''}</p>
      </div>
      ${plan.plan.notes ? `<div class="plan-notes"><p><strong>Notes:</strong> ${plan.plan.notes}</p></div>` : ''}
    </div>

    <div class="today-schedule">
      <h2>Today at a Glance</h2>
      <p class="schedule-date">${formatDate(today)}</p>
      ${renderTodaySchedule(todaySchedule)}
    </div>

    <div class="full-regimen">
      <h2>Full Regimen</h2>
      ${renderFullRegimen(plan)}
    </div>

    ${plan.warnings && plan.warnings.length > 0 ? renderWarnings(plan.warnings) : ''}
  `;
}

/**
 * Renders the empty state when no plan is available
 * @param {HTMLElement} container - The container element
 */
function renderEmptyState(container) {
  container.innerHTML = `
    <div class="empty-state">
      <h1>No Medicine Plan</h1>
      <p>No plan saved yet. Ask your doctor to set it up.</p>
      <div class="empty-state-icon">💊</div>
    </div>
  `;
}

/**
 * Renders today's schedule
 * @param {Array} schedule - Today's medication schedule
 * @returns {string} - HTML string for today's schedule
 */
function renderTodaySchedule(schedule) {
  if (schedule.length === 0) {
    return `
      <div class="no-medications-today">
        <p>No medications scheduled for today.</p>
      </div>
    `;
  }

  const scheduledMeds = schedule.filter(item => !item.isPRN);
  const prnMeds = schedule.filter(item => item.isPRN);

  let html = '';

  if (scheduledMeds.length > 0) {
    html += `
      <div class="scheduled-medications">
        <h3>Scheduled Medications</h3>
        <div class="schedule-list">
          ${scheduledMeds.map(item => `
            <div class="schedule-item">
              <div class="schedule-time">${formatTime(item.time)}</div>
              <div class="schedule-details">
                <div class="med-name">${item.name}</div>
                <div class="med-dose">${item.dose} ${item.route}</div>
                ${item.timingNotes ? `<div class="timing-notes">${item.timingNotes}</div>` : ''}
                ${item.extraInstructions ? `<div class="extra-instructions">${item.extraInstructions}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (prnMeds.length > 0) {
    html += `
      <div class="prn-medications">
        <h3>As Needed (PRN)</h3>
        <div class="prn-list">
          ${prnMeds.map(item => `
            <div class="prn-item">
              <div class="med-name">${item.name}</div>
              <div class="med-dose">${item.dose} ${item.route}</div>
              ${item.timingNotes ? `<div class="timing-notes">${item.timingNotes}</div>` : ''}
              ${item.extraInstructions ? `<div class="extra-instructions">${item.extraInstructions}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return html;
}

/**
 * Renders the full regimen organized by sequence
 * @param {Object} plan - The medicine plan
 * @returns {string} - HTML string for the full regimen
 */
function renderFullRegimen(plan) {
  if (!plan.medications || plan.medications.length === 0) {
    return '<p class="no-medications">No medications in this plan.</p>';
  }

  // Group medications by sequence
  const sequenceGroups = {};
  plan.medications.forEach(med => {
    const seq = med.sequence || 1;
    if (!sequenceGroups[seq]) {
      sequenceGroups[seq] = [];
    }
    sequenceGroups[seq].push(med);
  });

  // Sort sequences
  const sortedSequences = Object.keys(sequenceGroups).sort((a, b) => parseInt(a) - parseInt(b));

  return `
    <div class="regimen-steps">
      ${sortedSequences.map(seq => {
        const meds = sequenceGroups[seq];
        return `
          <div class="regimen-step">
            <h3>Step ${seq}</h3>
            <div class="step-medications">
              ${meds.map(med => renderMedicationCard(med, plan.plan.startDate)).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/**
 * Renders a medication card for the full regimen
 * @param {Object} med - The medication
 * @param {string} planStartDate - The plan start date
 * @returns {string} - HTML string for the medication card
 */
function renderMedicationCard(med, planStartDate) {
  const startDate = getMedicationStartDate(med, planStartDate);
  const endDate = getMedicationEndDate(med, planStartDate);
  const frequency = med.frequency || 'BID';

  return `
    <div class="medication-card">
      <div class="med-header">
        <h4>${med.name}</h4>
        <span class="med-frequency">${frequency}</span>
      </div>
      
      <div class="med-details">
        <div class="med-dose">${med.dose} ${med.route}</div>
        
        <div class="med-dates">
          <div class="date-range">
            <span class="date-label">Start:</span> ${formatDate(startDate)}
          </div>
          <div class="date-range">
            <span class="date-label">End:</span> ${formatDate(endDate)}
          </div>
          <div class="duration">
            <span class="date-label">Duration:</span> ${med.durationDays} day${med.durationDays !== 1 ? 's' : ''}
          </div>
        </div>
        
        ${med.timingNotes ? `
          <div class="timing-notes">
            <span class="label">Timing:</span> ${med.timingNotes}
          </div>
        ` : ''}
        
        ${med.extraInstructions ? `
          <div class="extra-instructions">
            <span class="label">Instructions:</span> ${med.extraInstructions}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * Renders the warnings section
 * @param {Array} warnings - Array of warning strings
 * @returns {string} - HTML string for warnings
 */
function renderWarnings(warnings) {
  if (!warnings || warnings.length === 0) {
    return '';
  }

  return `
    <div class="warnings-section" role="alert" aria-live="polite">
      <h2>⚠️ Important Warnings</h2>
      <div class="warnings-list">
        ${warnings.map(warning => `
          <div class="warning-item">
            <div class="warning-icon">⚠️</div>
            <div class="warning-text">${warning}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
