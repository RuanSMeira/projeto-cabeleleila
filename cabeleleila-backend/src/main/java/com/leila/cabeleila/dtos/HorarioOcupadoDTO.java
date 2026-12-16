package com.leila.cabeleila.dtos;

import java.time.LocalTime;

public record HorarioOcupadoDTO(LocalTime inicio, LocalTime fim, String disponibilidade) {}
