package com.leila.cabeleila.dtos;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record CriarAgendamentoDTO(
        @NotNull Long usuarioId,
        @NotEmpty List<@NotNull Long> servicosIds,
        @NotNull LocalDate data,
        @NotNull LocalTime hora
) {
}
