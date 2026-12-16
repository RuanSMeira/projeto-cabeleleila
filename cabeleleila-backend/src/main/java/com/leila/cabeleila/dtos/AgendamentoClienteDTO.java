package com.leila.cabeleila.dtos;

import com.leila.cabeleila.model.Agendamento;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record AgendamentoClienteDTO(Long id, LocalDate data, LocalTime hora, int duracaoMinutos,
                                    BigDecimal precoTotal, List<ServicoAgendadoDTO> servicos) {
    public static AgendamentoClienteDTO from(Agendamento a) {
        return new AgendamentoClienteDTO(a.getId(), a.getData(), a.getHora(), a.getDuracaoTotal(),
                a.getPrecoTotal(), a.getServicos().stream()
                        .map(s -> new ServicoAgendadoDTO(s.getServico().getId(), s.getServico().getNome(),
                                s.getPrecoContratado(), s.getDuracaoContratada()))
                        .toList());
    }

    public record ServicoAgendadoDTO(Long id, String nome, BigDecimal preco, Integer duracao) {}
}
