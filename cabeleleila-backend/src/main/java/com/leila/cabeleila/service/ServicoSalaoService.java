package com.leila.cabeleila.service;

import com.leila.cabeleila.model.ServicoSalao;
import com.leila.cabeleila.repository.ServicoSalaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServicoSalaoService {

    private final ServicoSalaoRepository servicoSalaoRepository;

    public List<ServicoSalao> listarServicosSalao() {
        return servicoSalaoRepository.findAll();
    }

    public ServicoSalao buscarPorId(Long id) {
        return servicoSalaoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Serviço não encontrado: " + id));
    }

    @Transactional
    public ServicoSalao criarServico(ServicoSalao servicoSalao) {
        validar(servicoSalao);
        servicoSalao.setId(null);
        return servicoSalaoRepository.save(servicoSalao);
    }

    @Transactional
    public ServicoSalao atualizarServico(Long id, ServicoSalao dados) {
        validar(dados);
        ServicoSalao existente = buscarPorId(id);
        existente.setNome(dados.getNome().trim());
        existente.setDescricao(dados.getDescricao());
        existente.setPreco(dados.getPreco());
        existente.setDuracao(dados.getDuracao());
        return servicoSalaoRepository.save(existente);
    }

    @Transactional
    public void excluirServico(Long id) {
        ServicoSalao existente = buscarPorId(id);
        servicoSalaoRepository.delete(existente);
    }

    private void validar(ServicoSalao servico) {
        if (servico == null) {
            throw new IllegalArgumentException("Os dados do serviço são obrigatórios.");
        }
        if (servico.getNome() == null || servico.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do serviço é obrigatório.");
        }
        if (servico.getPreco() == null || servico.getPreco().signum() < 0) {
            throw new IllegalArgumentException("O preço deve ser um valor válido e não negativo.");
        }
        if (servico.getDuracao() <= 0) {
            throw new IllegalArgumentException("A duração deve ser maior que zero.");
        }
    }

}
