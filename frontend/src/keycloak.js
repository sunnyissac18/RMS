import Keycloak from 'keycloak-js';

// Keycloak configuration matches docker-compose (port 8180) and realm setup
const keycloakConfig = {
  url: 'http://localhost:8180',
  realm: 'job-portal',
  clientId: 'job-portal-frontend',
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
