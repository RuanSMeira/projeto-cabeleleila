package com.leila.cabeleila.config;
import com.leila.cabeleila.enums.Role;
import com.leila.cabeleila.model.User;
import com.leila.cabeleila.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@RequiredArgsConstructor
@Component
public class AdminInitializer implements CommandLineRunner {
    private final UserRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (!usuarioRepository.existsByRole(Role.ADMIN)) {
            User admin = new User();
            admin.setNome("Administrador");
            admin.setEmail(adminEmail);
            admin.setSenha(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            usuarioRepository.save(admin);
        }

    }

}
