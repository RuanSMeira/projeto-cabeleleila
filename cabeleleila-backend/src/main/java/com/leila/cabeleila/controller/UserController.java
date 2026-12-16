package com.leila.cabeleila.controller;

import com.leila.cabeleila.dtos.CadastroUsuarioDTO;
import com.leila.cabeleila.dtos.LoginDTO;
import com.leila.cabeleila.dtos.UsuarioRespostaDTO;
import com.leila.cabeleila.model.User;
import com.leila.cabeleila.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioRespostaDTO cadastrar(@Valid @RequestBody CadastroUsuarioDTO dados) {
        User user = new User();
        user.setNome(dados.nome());
        user.setEmail(dados.email());
        user.setSenha(dados.senha());
        user.setTelefone(dados.telefone());

        return UsuarioRespostaDTO.from(userService.cadastrarUsuario(user));
    }

    @PostMapping("/login")
    public UsuarioRespostaDTO autenticar(@Valid @RequestBody LoginDTO dados, HttpServletRequest request, HttpServletResponse response) {
        User user = userService.autenticarUser(dados.getEmail(), dados.getPassword());
        criarSessao(request, response, user);
        return UsuarioRespostaDTO.from(user);
    }

    @PostMapping("/admin/login")
    public UsuarioRespostaDTO autenticarAdmin(@Valid @RequestBody LoginDTO dados, HttpServletRequest request, HttpServletResponse response) {
        User user = userService.autenticarAdmin(dados.getEmail(), dados.getPassword());
        criarSessao(request, response, user);
        return UsuarioRespostaDTO.from(user);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        var session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    @GetMapping
    public List<UsuarioRespostaDTO> listar() {
        return userService.listarUsuarios().stream()
                .map(UsuarioRespostaDTO::from)
                .toList();
    }

    private void criarSessao(HttpServletRequest request, HttpServletResponse response, User user) {
        request.getSession(true);
        request.changeSessionId();
        var authentication = new UsernamePasswordAuthenticationToken(user.getId().toString(), null,
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        new HttpSessionSecurityContextRepository().saveContext(context, request, response);
    }
}
