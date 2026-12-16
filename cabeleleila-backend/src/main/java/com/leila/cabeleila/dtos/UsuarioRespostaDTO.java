package com.leila.cabeleila.dtos;

import com.leila.cabeleila.enums.Role;
import com.leila.cabeleila.model.User;

public record UsuarioRespostaDTO(
        Long id,
        String nome,
        String email,
        String telefone,
        Role role
) {
    public static UsuarioRespostaDTO from(User user) {
        return new UsuarioRespostaDTO(
                user.getId(),
                user.getNome(),
                user.getEmail(),
                user.getTelefone(),
                user.getRole()
        );
    }
}
