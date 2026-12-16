package com.leila.cabeleila.dtos;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;

public record AlterarDataAgendamentoDTO(
        @NotNull LocalDate data,
        @NotNull LocalTime hora
) {}
