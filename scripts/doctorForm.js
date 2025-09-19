/**
 * Doctor form management and validation
 * Handles dynamic form rendering, medication row management, and form validation
 */

import { 
  createEmptyMedication, 
  createEmptyWarning, 
  validatePlan, 
  FREQUENCY_OPTIONS 
} from './schema.js';
import { savePlan } from './storage.js';

let currentPlan = null;
let validationErrors = [];

/**
 * Initializes the doctor form with the given plan
 * @param {Object} plan - The medicine plan to edit
 */
export function initDoctorForm(plan) {
  currentPlan = plan || {
    patient: { fullName: "", dob: "" },
    plan: { title: "", startDate: "", durationDays: 1, notes: "" },
    medications: [],
    warnings: []
  };
  
  renderForm();
  attachEventListeners();
}

/**
 * Renders the complete doctor form
 */
function renderForm() {
  const container = document.getElementById('doctor-form');
  if (!container) return;

  container.innerHTML = `
    <div class="form-section">
      <h2>Patient Information</h2>
      <div class="form-row">
        <label for="patient-name">Full Name *</label>
        <input type="text" id="patient-name" value="${currentPlan.patient.fullName || ''}" required>
        <div class="error-message" id="patient-name-error"></div>
      </div>
      <div class="form-row">
        <label for="patient-dob">Date of Birth *</label>
        <input type="date" id="patient-dob" value="${currentPlan.patient.dob || ''}" required>
        <div class="error-message" id="patient-dob-error"></div>
      </div>
    </div>

    <div class="form-section">
      <h2>Plan Information</h2>
      <div class="form-row">
        <label for="plan-title">Plan Title *</label>
        <input type="text" id="plan-title" value="${currentPlan.plan.title || ''}" required>
        <div class="error-message" id="plan-title-error"></div>
      </div>
      <div class="form-row">
        <label for="plan-start-date">Start Date *</label>
        <input type="date" id="plan-start-date" value="${currentPlan.plan.startDate || ''}" required>
        <div class="error-message" id="plan-start-date-error"></div>
      </div>
      <div class="form-row">
        <label for="plan-duration">Duration (days) *</label>
        <input type="number" id="plan-duration" value="${currentPlan.plan.durationDays || 1}" min="1" required>
        <div class="error-message" id="plan-duration-error"></div>
      </div>
      <div class="form-row">
        <label for="plan-notes">Plan Notes</label>
        <textarea id="plan-notes" rows="3">${currentPlan.plan.notes || ''}</textarea>
        <div class="error-message" id="plan-notes-error"></div>
      </div>
    </div>

    <div class="form-section">
      <h2>Medications</h2>
      <div id="medications-container">
        ${renderMedications()}
      </div>
      <button type="button" id="add-medication" class="btn btn-secondary">
        + Add Medication
      </button>
    </div>

    <div class="form-section">
      <h2>Warnings</h2>
      <div id="warnings-container">
        ${renderWarnings()}
      </div>
      <button type="button" id="add-warning" class="btn btn-secondary">
        + Add Warning
      </button>
    </div>

    <div class="form-actions">
      <button type="button" id="save-plan" class="btn btn-primary">
        Save Plan
      </button>
      <button type="button" id="export-plan" class="btn btn-secondary">
        Export JSON
      </button>
      <button type="button" id="import-plan" class="btn btn-secondary">
        Import JSON
      </button>
      <input type="file" id="import-file" accept=".json" style="display: none;">
    </div>

    <div id="validation-summary" class="validation-summary" style="display: none;"></div>
  `;
}

/**
 * Renders all medication rows
 */
function renderMedications() {
  if (!currentPlan.medications || currentPlan.medications.length === 0) {
    return '<p class="empty-state">No medications added yet. Click "Add Medication" to get started.</p>';
  }

  return currentPlan.medications.map((med, index) => renderMedicationRow(med, index)).join('');
}

/**
 * Renders a single medication row
 */
function renderMedicationRow(med, index) {
  const frequencyOptions = FREQUENCY_OPTIONS.map(opt => 
    `<option value="${opt.value}" ${med.frequency === opt.value ? 'selected' : ''}>${opt.label}</option>`
  ).join('');

  return `
    <div class="medication-row" data-index="${index}">
      <div class="medication-header">
        <h3>Medication ${index + 1}</h3>
        <button type="button" class="btn btn-danger btn-small remove-medication" data-index="${index}">
          Remove
        </button>
      </div>
      
      <div class="form-row">
        <label for="med-name-${index}">Name *</label>
        <input type="text" id="med-name-${index}" value="${med.name || ''}" required>
        <div class="error-message" id="med-name-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-dose-${index}">Dose *</label>
        <input type="text" id="med-dose-${index}" value="${med.dose || ''}" required>
        <div class="error-message" id="med-dose-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-route-${index}">Route</label>
        <input type="text" id="med-route-${index}" value="${med.route || 'PO'}" placeholder="PO, IV, etc.">
        <div class="error-message" id="med-route-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-frequency-${index}">Frequency *</label>
        <select id="med-frequency-${index}" required>
          ${frequencyOptions}
        </select>
        <div class="error-message" id="med-frequency-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-timing-${index}">Timing Notes</label>
        <input type="text" id="med-timing-${index}" value="${med.timingNotes || ''}" placeholder="With food, on empty stomach, etc.">
        <div class="error-message" id="med-timing-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-sequence-${index}">Sequence *</label>
        <input type="number" id="med-sequence-${index}" value="${med.sequence || 1}" min="1" required>
        <div class="error-message" id="med-sequence-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-start-offset-${index}">Start Offset (days)</label>
        <input type="number" id="med-start-offset-${index}" value="${med.startOffsetDays || 0}" min="0">
        <div class="error-message" id="med-start-offset-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-duration-${index}">Duration (days) *</label>
        <input type="number" id="med-duration-${index}" value="${med.durationDays || 1}" min="1" required>
        <div class="error-message" id="med-duration-${index}-error"></div>
      </div>
      
      <div class="form-row">
        <label for="med-instructions-${index}">Extra Instructions</label>
        <textarea id="med-instructions-${index}" rows="2">${med.extraInstructions || ''}</textarea>
        <div class="error-message" id="med-instructions-${index}-error"></div>
      </div>
    </div>
  `;
}

/**
 * Renders all warning rows
 */
function renderWarnings() {
  if (!currentPlan.warnings || currentPlan.warnings.length === 0) {
    return '<p class="empty-state">No warnings added yet. Click "Add Warning" to get started.</p>';
  }

  return currentPlan.warnings.map((warning, index) => renderWarningRow(warning, index)).join('');
}

/**
 * Renders a single warning row
 */
function renderWarningRow(warning, index) {
  return `
    <div class="warning-row" data-index="${index}">
      <div class="form-row">
        <label for="warning-${index}">Warning ${index + 1}</label>
        <div class="warning-input-group">
          <input type="text" id="warning-${index}" value="${warning || ''}" placeholder="Enter warning text...">
          <button type="button" class="btn btn-danger btn-small remove-warning" data-index="${index}">
            Remove
          </button>
        </div>
        <div class="error-message" id="warning-${index}-error"></div>
      </div>
    </div>
  `;
}

/**
 * Attaches event listeners to form elements
 */
function attachEventListeners() {
  // Add medication button
  document.getElementById('add-medication')?.addEventListener('click', addMedication);
  
  // Add warning button
  document.getElementById('add-warning')?.addEventListener('click', addWarning);
  
  // Save plan button
  document.getElementById('save-plan')?.addEventListener('click', savePlanHandler);
  
  // Export plan button
  document.getElementById('export-plan')?.addEventListener('click', exportPlanHandler);
  
  // Import plan button
  document.getElementById('import-plan')?.addEventListener('click', () => {
    document.getElementById('import-file')?.click();
  });
  
  // Import file input
  document.getElementById('import-file')?.addEventListener('change', importPlanHandler);
  
  // Remove medication buttons (delegated)
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-medication')) {
      const index = parseInt(e.target.dataset.index);
      removeMedication(index);
    }
  });
  
  // Remove warning buttons (delegated)
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-warning')) {
      const index = parseInt(e.target.dataset.index);
      removeWarning(index);
    }
  });
}

/**
 * Adds a new medication row
 */
function addMedication() {
  if (!currentPlan.medications) {
    currentPlan.medications = [];
  }
  
  const newMed = createEmptyMedication();
  newMed.sequence = Math.max(...currentPlan.medications.map(m => m.sequence || 0), 0) + 1;
  currentPlan.medications.push(newMed);
  
  renderForm();
  attachEventListeners();
  
  // Focus on the new medication name field
  const newIndex = currentPlan.medications.length - 1;
  document.getElementById(`med-name-${newIndex}`)?.focus();
}

/**
 * Removes a medication row
 */
function removeMedication(index) {
  if (currentPlan.medications && index >= 0 && index < currentPlan.medications.length) {
    currentPlan.medications.splice(index, 1);
    renderForm();
    attachEventListeners();
  }
}

/**
 * Adds a new warning row
 */
function addWarning() {
  if (!currentPlan.warnings) {
    currentPlan.warnings = [];
  }
  
  currentPlan.warnings.push(createEmptyWarning());
  renderForm();
  attachEventListeners();
  
  // Focus on the new warning field
  const newIndex = currentPlan.warnings.length - 1;
  document.getElementById(`warning-${newIndex}`)?.focus();
}

/**
 * Removes a warning row
 */
function removeWarning(index) {
  if (currentPlan.warnings && index >= 0 && index < currentPlan.warnings.length) {
    currentPlan.warnings.splice(index, 1);
    renderForm();
    attachEventListeners();
  }
}

/**
 * Collects form data into the plan object
 */
function collectFormData() {
  // Patient info
  currentPlan.patient.fullName = document.getElementById('patient-name')?.value || '';
  currentPlan.patient.dob = document.getElementById('patient-dob')?.value || '';
  
  // Plan info
  currentPlan.plan.title = document.getElementById('plan-title')?.value || '';
  currentPlan.plan.startDate = document.getElementById('plan-start-date')?.value || '';
  currentPlan.plan.durationDays = parseInt(document.getElementById('plan-duration')?.value || '1');
  currentPlan.plan.notes = document.getElementById('plan-notes')?.value || '';
  
  // Medications
  currentPlan.medications = currentPlan.medications.map((med, index) => ({
    ...med,
    name: document.getElementById(`med-name-${index}`)?.value || '',
    dose: document.getElementById(`med-dose-${index}`)?.value || '',
    route: document.getElementById(`med-route-${index}`)?.value || 'PO',
    frequency: document.getElementById(`med-frequency-${index}`)?.value || 'BID',
    timingNotes: document.getElementById(`med-timing-${index}`)?.value || '',
    sequence: parseInt(document.getElementById(`med-sequence-${index}`)?.value || '1'),
    startOffsetDays: parseInt(document.getElementById(`med-start-offset-${index}`)?.value || '0'),
    durationDays: parseInt(document.getElementById(`med-duration-${index}`)?.value || '1'),
    extraInstructions: document.getElementById(`med-instructions-${index}`)?.value || ''
  }));
  
  // Warnings
  currentPlan.warnings = currentPlan.warnings.map((warning, index) => 
    document.getElementById(`warning-${index}`)?.value || ''
  ).filter(w => w.trim() !== '');
}

/**
 * Handles save plan action
 */
async function savePlanHandler() {
  collectFormData();
  
  const result = savePlan(currentPlan);
  
  if (result.success) {
    showSuccessMessage('Plan saved successfully!');
    clearValidationErrors();
  } else {
    showValidationErrors(result.errors);
  }
}

/**
 * Handles export plan action
 */
function exportPlanHandler() {
  collectFormData();
  
  const { exportPlan } = await import('./storage.js');
  exportPlan(currentPlan);
}

/**
 * Handles import plan action
 */
async function importPlanHandler(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const { importPlan } = await import('./storage.js');
  const result = await importPlan(file);
  
  if (result.success) {
    currentPlan = result.plan;
    renderForm();
    attachEventListeners();
    showSuccessMessage('Plan imported successfully!');
    clearValidationErrors();
  } else {
    showValidationErrors(result.errors);
  }
  
  // Clear the file input
  event.target.value = '';
}

/**
 * Shows validation errors
 */
function showValidationErrors(errors) {
  validationErrors = errors;
  
  const summary = document.getElementById('validation-summary');
  if (summary && errors.length > 0) {
    summary.innerHTML = `
      <h3>Please fix the following errors:</h3>
      <ul>
        ${errors.map(error => `<li>${error}</li>`).join('')}
      </ul>
    `;
    summary.style.display = 'block';
  }
  
  // Scroll to top to show errors
  summary?.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Clears validation errors
 */
function clearValidationErrors() {
  validationErrors = [];
  const summary = document.getElementById('validation-summary');
  if (summary) {
    summary.style.display = 'none';
  }
}

/**
 * Shows success message
 */
function showSuccessMessage(message) {
  // Create a temporary success message
  const successDiv = document.createElement('div');
  successDiv.className = 'success-message';
  successDiv.textContent = message;
  successDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 1000;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  
  document.body.appendChild(successDiv);
  
  setTimeout(() => {
    document.body.removeChild(successDiv);
  }, 3000);
}

/**
 * Gets the current plan data
 */
export function getCurrentPlan() {
  return currentPlan;
}
