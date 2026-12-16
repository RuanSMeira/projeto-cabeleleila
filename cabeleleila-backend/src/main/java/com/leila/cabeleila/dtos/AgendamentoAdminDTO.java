package com.leila.cabeleila.dtos;

import com.leila.cabeleila.enums.StatusAgendamento;
import com.leila.cabeleila.model.Agendamento;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record AgendamentoAdminDTO(Long id, String cliente, String email, String telefone, LocalDate data,
                                  LocalTime hora, int duracaoMinutos, BigDecimal precoTotal,
                                  StatusAgendamento status, List<ServicoAdminDTO> servicos) {
    public static AgendamentoAdminDTO from(Agendamento a) {
        return new AgendamentoAdminDTO(a.getId(), a.getUsuario().getNome(), a.getUsuario().getEmail(),
                a.getUsuario().getTelefone(), a.getData(), a.getHora(), a.getDuracaoTotal(), a.getPrecoTotal(),
                a.getStatus(), a.getServicos().stream()
                        .map(s -> new ServicoAdminDTO(s.getServico().getId(), s.getServico().getNome(),
                                s.getPrecoContratado(), s.getDuracaoContratada()))
                        .toList());
    }

    public record ServicoAdminDTO(Long id, String nome, BigDecimal preco, Integer duracao) {}
}
