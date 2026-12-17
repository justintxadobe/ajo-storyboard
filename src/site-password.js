// Site password, stored as a SHA-256 hash (never the password itself).
// To set or change it, run this from the project folder and type the new password:
//   npm run set-password
// Changing it signs everyone out, so they'll need the new password.
// This is a light gate to keep out casual visitors, not real security.
export const PASSWORD_HASH = 'f364d46aa757c8c553ba8b9e7ac5f261cdddc265f56a370824ce789a33ff5886';
