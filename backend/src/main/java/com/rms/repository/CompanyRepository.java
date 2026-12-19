package com.rms.repository;

import com.rms.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    List<Company> findByCreatedBy(String keycloakId);

    boolean existsByCreatedBy(String keycloakId);
}
