package com.leila.cabeleila.repository;

import com.leila.cabeleila.enums.Role;
import com.leila.cabeleila.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByRole(Role role);
    boolean existsByEmail(String email);
}
