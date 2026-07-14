const isLocalHost =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

// Set VITE_API_URL in the deployment environment to use a production API.
// Local development continues to read and write the project's JSON Server.
export const API = import.meta.env.VITE_API_URL ||
  (isLocalHost
    ? 'http://localhost:3000/tasks'
    : 'https://my-json-server.typicode.com/dulutancarlo1975/taskflow/tasks');

export function usesPersistedApi() {
  return isLocalHost || API.includes('localhost') || API.includes('127.0.0.1');
}
