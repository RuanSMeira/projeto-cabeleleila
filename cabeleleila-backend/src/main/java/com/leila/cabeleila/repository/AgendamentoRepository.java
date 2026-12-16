package com.leila.cabeleila.repository;

import com.leila.cabeleila.model.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.time.LocalDate;
import java.util.List;
import com.leila.cabeleila.enums.StatusAgendamento;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
    @Override
    Optional<Agendamento> findById(Long id);

    List<Agendamento> findByDataAndStatusIn(LocalDate data, List<StatusAgendamento> status);

    List<Agendamento> findByUsuarioIdOrderByDataAscHoraAsc(Long usuarioId);

    List<Agendamento> findAllByOrderByDataAscHoraAsc();
}
