import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import keycloak from '../keycloak';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  // Guard against React StrictMode double-invoking the effect
  const initStarted = useRef(false);

  useEffect(() => {
    if (initStarted.current) return;   // already running — skip second mount
    initStarted.current = true;

    keycloak
      .init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      })
      .then((auth) => {
        setAuthenticated(auth);
        if (auth) {
          const userRoles = keycloak.tokenParsed?.realm_access?.roles || [];
          setRoles(userRoles);
          setUser({
            id: keycloak.tokenParsed?.sub,
            username: keycloak.tokenParsed?.preferred_username,
            email: keycloak.tokenParsed?.email,
            name: keycloak.tokenParsed?.name || keycloak.tokenParsed?.preferred_username,
          });
        }
        setInitialized(true);
      })
      .catch((err) => {
        console.error('Keycloak init failed', err);
        setInitialized(true);
      });
  }, []);

  const login = (options = {}) => keycloak.login(options);
  const logout = (options = { redirectUri: window.location.origin }) => keycloak.logout(options);
  const register = () => keycloak.register();

  const hasRole = (role) => roles.includes(role);

  if (!initialized) {
    return (
      <div className="spinner-container" style={{ minHeight: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        authenticated,
        user,
        roles,
        hasRole,
        login,
        logout,
        register,
        keycloak,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
