/* Yog'm Blocks — configuration.
   Paste your Firebase web config here to turn on unique names and leaderboards
   (see FIREBASE.md). Left as null, the game runs fully offline. */
window.YB = window.YB || {};
window.YB.config = {
  firebase: null,
  /* Example once your project exists:
  firebase: {
    apiKey: "...",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project",
    appId: "..."
  },
  */
  siteUrl: "" /* public address of the game, added to shared scores */
};
