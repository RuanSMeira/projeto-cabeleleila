package com.leila.cabeleila.controller;

import com.leila.cabeleila.dtos.AgendamentoAdminDTO;
import com.leila.cabeleila.dtos.AlterarStatusDTO;
import com.leila.cabeleila.service.AgendamentoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@RequestMapping("/api/admin/agendamentos")
@RequiredArgsConstructor
public class AdminAgendamentoController {
    private final AgendamentoService agendamentoService;

    @GetMapping
    public List<AgendamentoAdminDTO> listar() { return agendamentoService.listarAdmin(); }

    @GetMapping("/{id}")
    public AgendamentoAdminDTO buscar(@PathVariable Long id) { return agendamentoService.buscarAdmin(id); }

    @PatchMapping("/{id}/status")
    public AgendamentoAdminDTO alterarStatus(@PathVariable Long id, @Valid @RequestBody AlterarStatusDTO dto) {
        return agendamentoService.alterarStatus(id, dto.status());
    }
}
