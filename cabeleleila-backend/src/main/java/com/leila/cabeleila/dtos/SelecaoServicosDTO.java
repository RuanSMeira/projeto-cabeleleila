package com.leila.cabeleila.dtos;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record SelecaoServicosDTO(@NotEmpty List<@NotNull Long> servicosIds) {
}
