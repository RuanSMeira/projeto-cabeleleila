package com.leila.cabeleila.dtos;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record ResumoAgendamentoDTO(
        Long agendamentoId,
        List<ItemServicoDTO> servicos,
        BigDecimal precoTotal,
        Integer duracaoTotal,
        LocalDate data,
        LocalTime hora,
        String status
) {
    public record ItemServicoDTO(Long id, String nome, BigDecimal preco, Integer duracao) {
    }
}
