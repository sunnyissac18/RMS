package com.rms.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Recruiter — recruiter's own jobs
                .requestMatchers(HttpMethod.GET, "/api/jobs/my").hasRole("recruiter")

                // Public — anyone can browse jobs
                .requestMatchers(HttpMethod.GET, "/api/jobs", "/api/jobs/**").permitAll()

                // Recruiter — create / update / delete jobs
                .requestMatchers(HttpMethod.POST, "/api/jobs/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.PUT, "/api/jobs/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.DELETE, "/api/jobs/**").hasRole("recruiter")

                // Companies — recruiter manages
                .requestMatchers(HttpMethod.POST, "/api/companies/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.PUT, "/api/companies/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.DELETE, "/api/companies/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.GET, "/api/companies/**").permitAll()

                // Skills — public read, admin manage
                .requestMatchers(HttpMethod.GET, "/api/skills", "/api/skills/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/skills/**").hasRole("admin")

                // Applications
                .requestMatchers(HttpMethod.POST, "/api/applications").hasRole("candidate")
                .requestMatchers(HttpMethod.GET, "/api/applications/my").hasRole("candidate")
                .requestMatchers(HttpMethod.GET, "/api/applications/job/**").hasRole("recruiter")
                .requestMatchers(HttpMethod.PATCH, "/api/applications/*/status").hasRole("recruiter")

                // Admin
                .requestMatchers("/api/admin/**").hasRole("admin")

                // Profile — any authenticated user
                .requestMatchers("/api/profile/**").authenticated()

                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
            );

        return http.build();
    }

    /**
     * Configures the JWT converter to extract Keycloak realm roles
     * from the {@code realm_access.roles} claim and map them to
     * Spring Security {@code ROLE_*} authorities.
     */
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(new KeycloakRoleConverter());
        return converter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}
