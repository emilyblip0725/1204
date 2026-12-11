// Production content is loaded from the authenticated user's Firestore document.
// Older browser data is migrated once by TripStore after the first successful sign-in.
window.TripSeed = { user: null, trips: [] };
