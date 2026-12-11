// Firebase Console > Project settings > Your apps > SDK setup and configuration.
// Public web app configuration from Firebase Console.
export const firebaseConfig = {
  apiKey: "AIzaSyA0jrVki9CWHIFDcrFNkOC8H4J731EJVWY",
  authDomain: "shixu-schedule-task.firebaseapp.com",
  projectId: "shixu-schedule-task",
  appId: "1:966838589699:web:a88f95b4fbfef3c5f0f136",
};

// Firebase Console > App Check > Web app > reCAPTCHA Enterprise site key.
// AI requests stay disabled until App Check is configured for the public site.
export const appCheckSiteKey = "6Lcdr0QuAAAAADhPTKCWqjUhQV1lK5Imdufo85cW";

// Google Search and Maps grounding can use billable quota. Keep disabled until
// the project owner explicitly enables the paid grounding features.
export const assistantGroundingEnabled = false;
