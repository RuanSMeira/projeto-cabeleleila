package com.leila.cabeleila.service;
import com.leila.cabeleila.enums.Role;
import com.leila.cabeleila.model.User;
import com.leila.cabeleila.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;


    public User cadastrarUsuario(User user) {
        if (usuarioRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Este e-mail já está cadastrado.");
        }

        if (user.getSenha() == null || user.getSenha().length() < 8) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A senha deve ter pelo menos 8 caracteres."
            );
        }

        user.setSenha(passwordEncoder.encode(user.getSenha()));
        user.setRole(Role.USER);
        return usuarioRepository.save(user);
    }

    public List<User> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public User autenticarUser(String email, String senhaDigitada) {
        User usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas."));

        if (!passwordEncoder.matches(senhaDigitada, usuario.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas.");
        }

        return usuario;
    }

    public User atualizarUsuario(User user) {
        return usuarioRepository.save(user);
    }

    public User autenticarAdmin(String email, String senhaDigitada) {
        User usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas."));

        if (!passwordEncoder.matches(senhaDigitada, usuario.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas.");
        }

        if (usuario.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso permitido apenas para administradores.");
        }

        return usuario;
    }

}
