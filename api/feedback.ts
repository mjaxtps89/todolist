// Vercel discovers serverless functions from the project-root `api` directory.
// Keep the implementation in apps/api and expose this production entrypoint.
export { default } from '../apps/api/api/feedback.js';
