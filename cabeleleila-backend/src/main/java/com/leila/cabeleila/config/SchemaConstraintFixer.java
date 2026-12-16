package com.leila.cabeleila.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SchemaConstraintFixer implements CommandLineRunner {
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        Integer exists = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.check_constraints " +
                        "WHERE constraint_schema = DATABASE() AND constraint_name = ?",
                Integer.class, "agendamento_chk_1");
        if (exists != null && exists > 0) {
            jdbcTemplate.execute("ALTER TABLE agendamento DROP CHECK agendamento_chk_1");
        }
    }
}
