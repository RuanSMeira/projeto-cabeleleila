package com.leila.cabeleila.controller;

import com.leila.cabeleila.dtos.CriarAgendamentoDTO;
import com.leila.cabeleila.dtos.ResumoAgendamentoDTO;
import com.leila.cabeleila.dtos.SelecaoServicosDTO;
import com.leila.cabeleila.service.AgendamentoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import com.leila.cabeleila.dtos.HorarioOcupadoDTO;
import com.leila.cabeleila.dtos.AgendamentoClienteDTO;
import com.leila.cabeleila.dtos.AlterarDataAgendamentoDTO;
import com.leila.cabeleila.enums.Role;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/agendamentos")
@RequiredArgsConstructor
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    @PostMapping("/resumo")
    public ResumoAgendamentoDTO resumir(@Valid @RequestBody SelecaoServicosDTO dto) {
        return agendamentoService.resumir(dto.servicosIds());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResumoAgendamentoDTO criar(@Valid @RequestBody CriarAgendamentoDTO dto, Authentication authentication) {
        if (authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_USER"))
                && !authentication.getName().equals(dto.usuarioId().toString())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "Não é permitido criar agendamento para outro cliente.");
        }
        return agendamentoService.criar(dto);
    }

    @GetMapping("/disponibilidade")
    public List<HorarioOcupadoDTO> disponibilidade(@RequestParam LocalDate data,
                                                    @RequestParam(required = false) Long ignorarId) {
        return agendamentoService.disponibilidade(data, ignorarId);
    }

    @GetMapping("/meus")
    public List<AgendamentoClienteDTO> meus(Authentication authentication) {
        return agendamentoService.listarAgendamentosCliente(Long.valueOf(authentication.getName()));
    }

    @GetMapping("/meus/{id}")
    public AgendamentoClienteDTO meu(@PathVariable Long id, Authentication authentication) {
        return agendamentoService.buscarAgendamentoCliente(id, Long.valueOf(authentication.getName()));
    }

    @GetMapping("/historico")
    public List<AgendamentoClienteDTO> historico(Authentication authentication) {
        return agendamentoService.listarHistoricoDoCliente(Long.valueOf(authentication.getName()));
    }

    @PatchMapping("/{id}/data")
    public AgendamentoClienteDTO alterarData(@PathVariable Long id,
                                              @Valid @RequestBody AlterarDataAgendamentoDTO dto,
                                              Authentication authentication) {
        Role role = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN")) ? Role.ADMIN : Role.USER;
        return agendamentoService.alterarData(id, Long.valueOf(authentication.getName()), role, dto);
    }
}
