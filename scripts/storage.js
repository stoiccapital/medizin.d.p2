/**
 * Storage operations for medicine plan data
 * Handles localStorage persistence, JSON import/export, and data validation
 */

import { validatePlan, DEFAULT_PLAN } from './schema.js';

const STORAGE_KEY = 'medicinePlan';

/**
 * Saves a plan to localStorage
 * @param {Object} plan - The plan to save
 * @returns {Object} - {success: boolean, errors: string[]}
 */
export function savePlan(plan) {
  const validation = validatePlan(plan);
  
  if (!validation.ok) {
    return {
      success: false,
      errors: validation.errors
    };
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    return {
      success: true,
      errors: []
    };
  } catch (error) {
    return {
      success: false,
      errors: [`Failed to save plan: ${error.message}`]
    };
  }
}

/**
 * Loads a plan from localStorage
 * @returns {Object|null} - The loaded plan or null if not found
 */
export function loadPlan() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    
    const plan = JSON.parse(stored);
    
    // Validate loaded data
    const validation = validatePlan(plan);
    if (!validation.ok) {
      console.warn('Loaded plan has validation errors:', validation.errors);
      // Still return the plan, but log the issues
    }
    
    return plan;
  } catch (error) {
    console.error('Failed to load plan:', error);
    return null;
  }
}

/**
 * Clears the stored plan
 */
export function clearPlan() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear plan:', error);
  }
}

/**
 * Exports the current plan as a JSON file download
 * @param {Object} plan - The plan to export
 * @returns {boolean} - Success status
 */
export function exportPlan(plan) {
  try {
    const validation = validatePlan(plan);
    if (!validation.ok) {
      alert(`Cannot export plan with errors:\n${validation.errors.join('\n')}`);
      return false;
    }

    const dataStr = JSON.stringify(plan, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medicine-plan-${plan.patient?.fullName?.replace(/\s+/g, '-') || 'unknown'}-${new Date().toISOString().split('T')[0]}.json`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Failed to export plan:', error);
    alert(`Failed to export plan: ${error.message}`);
    return false;
  }
}

/**
 * Imports a plan from a JSON file
 * @param {File} file - The JSON file to import
 * @returns {Promise<Object>} - {success: boolean, plan: Object|null, errors: string[]}
 */
export async function importPlan(file) {
  try {
    if (!file) {
      return {
        success: false,
        plan: null,
        errors: ['No file selected']
      };
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      return {
        success: false,
        plan: null,
        errors: ['File must be a JSON file']
      };
    }

    const text = await file.text();
    const plan = JSON.parse(text);
    
    // Validate imported plan
    const validation = validatePlan(plan);
    if (!validation.ok) {
      return {
        success: false,
        plan: null,
        errors: validation.errors
      };
    }

    // Save the imported plan
    const saveResult = savePlan(plan);
    if (!saveResult.success) {
      return {
        success: false,
        plan: null,
        errors: saveResult.errors
      };
    }

    return {
      success: true,
      plan: plan,
      errors: []
    };
  } catch (error) {
    return {
      success: false,
      plan: null,
      errors: [`Failed to import plan: ${error.message}`]
    };
  }
}

/**
 * Gets the default plan structure
 * @returns {Object} - Default plan
 */
export function getDefaultPlan() {
  return JSON.parse(JSON.stringify(DEFAULT_PLAN));
}
