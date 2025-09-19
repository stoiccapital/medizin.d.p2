/**
 * Main application entry point
 * Handles app initialization, mode switching, and event coordination
 */

import { loadPlan, getDefaultPlan } from './storage.js';
import { initDoctorForm } from './doctorForm.js';
import { initPatientView } from './patientView.js';

let currentMode = 'patient';
let currentPlan = null;

/**
 * Initializes the application
 */
export async function initApp() {
  // Parse URL parameters for mode
  const urlParams = new URLSearchParams(window.location.search);
  const modeParam = urlParams.get('mode');
  
  if (modeParam === 'doctor' || modeParam === 'patient') {
    currentMode = modeParam;
  }
  
  // Load existing plan
  currentPlan = loadPlan();
  
  // Initialize UI
  renderModeToggle();
  renderCurrentMode();
  attachEventListeners();
  
  // Add test data in development (remove in production)
  if (!currentPlan && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    await addTestData();
  }
}

/**
 * Renders the mode toggle button
 */
function renderModeToggle() {
  const container = document.getElementById('mode-toggle');
  if (!container) return;

  container.innerHTML = `
    <div class="mode-toggle" role="tablist" aria-label="Application mode">
      <button 
        type="button" 
        class="mode-btn ${currentMode === 'patient' ? 'active' : ''}" 
        data-mode="patient"
        role="tab"
        aria-selected="${currentMode === 'patient'}"
        aria-controls="patient-view"
      >
        Patient View
      </button>
      <button 
        type="button" 
        class="mode-btn ${currentMode === 'doctor' ? 'active' : ''}" 
        data-mode="doctor"
        role="tab"
        aria-selected="${currentMode === 'doctor'}"
        aria-controls="doctor-form"
      >
        Doctor Mode
      </button>
    </div>
  `;
}

/**
 * Renders the current mode content
 */
function renderCurrentMode() {
  // Hide all mode containers
  const patientView = document.getElementById('patient-view');
  const doctorForm = document.getElementById('doctor-form');
  
  if (patientView) patientView.style.display = 'none';
  if (doctorForm) doctorForm.style.display = 'none';
  
  // Show current mode
  if (currentMode === 'patient') {
    if (patientView) {
      patientView.style.display = 'block';
      initPatientView(currentPlan);
    }
  } else if (currentMode === 'doctor') {
    if (doctorForm) {
      doctorForm.style.display = 'block';
      initDoctorForm(currentPlan || getDefaultPlan());
    }
  }
  
  // Update URL without page reload
  const url = new URL(window.location);
  url.searchParams.set('mode', currentMode);
  window.history.replaceState({}, '', url);
}

/**
 * Attaches event listeners
 */
function attachEventListeners() {
  // Mode toggle buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('mode-btn')) {
      const newMode = e.target.dataset.mode;
      if (newMode && newMode !== currentMode) {
        switchMode(newMode);
      }
    }
  });
  
  // Keyboard navigation for mode toggle
  document.addEventListener('keydown', (e) => {
    if (e.target.classList.contains('mode-btn')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const newMode = e.target.dataset.mode;
        if (newMode && newMode !== currentMode) {
          switchMode(newMode);
        }
      }
    }
  });
}

/**
 * Switches between patient and doctor modes
 * @param {string} newMode - The new mode to switch to
 */
function switchMode(newMode) {
  if (newMode !== 'patient' && newMode !== 'doctor') {
    return;
  }
  
  currentMode = newMode;
  
  // Re-render mode toggle
  renderModeToggle();
  
  // Re-render current mode content
  renderCurrentMode();
  
  // Re-attach event listeners
  attachEventListeners();
}

/**
 * Adds test data for development
 */
async function addTestData() {
  const testPlan = {
    patient: {
      fullName: "Jane Doe",
      dob: "1990-04-12"
    },
    plan: {
      title: "H. pylori Eradication (14 days)",
      startDate: "2025-01-20",
      durationDays: 14,
      notes: "Avoid alcohol; take with food unless stated."
    },
    medications: [
      {
        id: "amoxicillin",
        name: "Amoxicillin",
        dose: "1g",
        route: "PO",
        frequency: "BID",
        timingNotes: "With food",
        sequence: 1,
        startOffsetDays: 0,
        durationDays: 14,
        extraInstructions: "Complete full course."
      },
      {
        id: "clarithromycin",
        name: "Clarithromycin",
        dose: "500mg",
        route: "PO",
        frequency: "BID",
        timingNotes: "With food",
        sequence: 1,
        startOffsetDays: 0,
        durationDays: 14,
        extraInstructions: "May cause metallic taste."
      },
      {
        id: "omeprazole",
        name: "Omeprazole",
        dose: "20mg",
        route: "PO",
        frequency: "BID",
        timingNotes: "Before meals",
        sequence: 1,
        startOffsetDays: 0,
        durationDays: 14,
        extraInstructions: "Take 30 minutes before eating."
      }
    ],
    warnings: [
      "Report rash or breathing difficulties immediately.",
      "Avoid alcohol during treatment.",
      "Take all medications as prescribed to prevent antibiotic resistance."
    ]
  };
  
  // Save test plan
  const { savePlan } = await import('./storage.js');
  const result = savePlan(testPlan);
  
  if (result.success) {
    currentPlan = testPlan;
    console.log('Test data loaded successfully');
    // Re-render the current view with the new data
    renderCurrentMode();
  } else {
    console.error('Failed to load test data:', result.errors);
  }
}

/**
 * Gets the current mode
 */
export function getCurrentMode() {
  return currentMode;
}

/**
 * Gets the current plan
 */
export function getCurrentPlan() {
  return currentPlan;
}

/**
 * Refreshes the current view with updated plan data
 */
export function refreshView() {
  currentPlan = loadPlan();
  renderCurrentMode();
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initApp().catch(error => {
    console.error('Failed to initialize app:', error);
    // Show a fallback message
    document.body.innerHTML = `
      <div style="padding: 2rem; text-align: center; font-family: system-ui;">
        <h1>Medicine Reminder</h1>
        <p>Failed to load the application. Please check the browser console for errors.</p>
        <p>Error: ${error.message}</p>
      </div>
    `;
  });
});
