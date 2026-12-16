package com.leila.cabeleila.controller;

import com.leila.cabeleila.model.ServicoSalao;
import com.leila.cabeleila.service.ServicoSalaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicos")
@RequiredArgsConstructor
public class ServicoSalaoController {

    private final ServicoSalaoService servicoSalaoService;

    @GetMapping
    public List<ServicoSalao> listar() {
        return servicoSalaoService.listarServicosSalao();
    }

    @GetMapping("/{id}")
    public ServicoSalao buscarPorId(@PathVariable Long id) {
        return servicoSalaoService.buscarPorId(id);
    }


    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServicoSalao criar(@RequestBody ServicoSalao servico) {
        return servicoSalaoService.criarServico(servico);
    }

    @PutMapping("/{id}")
    public ServicoSalao atualizar(@PathVariable Long id, @RequestBody ServicoSalao servico) {
        return servicoSalaoService.atualizarServico(id, servico);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        servicoSalaoService.excluirServico(id);
    }
}
