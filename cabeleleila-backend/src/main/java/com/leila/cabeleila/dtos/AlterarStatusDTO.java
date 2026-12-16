package com.leila.cabeleila.dtos;

import com.leila.cabeleila.enums.StatusAgendamento;
import jakarta.validation.constraints.NotNull;

public record AlterarStatusDTO(@NotNull StatusAgendamento status) {}
