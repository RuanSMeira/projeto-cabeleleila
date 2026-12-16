package com.leila.cabeleila.service;

import com.leila.cabeleila.dtos.CriarAgendamentoDTO;
import com.leila.cabeleila.dtos.ResumoAgendamentoDTO;
import com.leila.cabeleila.dtos.HorarioOcupadoDTO;
import com.leila.cabeleila.dtos.AgendamentoAdminDTO;
import com.leila.cabeleila.dtos.AgendamentoClienteDTO;
import com.leila.cabeleila.dtos.AlterarDataAgendamentoDTO;
import com.leila.cabeleila.enums.Role;
import com.leila.cabeleila.enums.StatusAgendamento;
import com.leila.cabeleila.enums.StatusServico;
import com.leila.cabeleila.model.Agendamento;
import com.leila.cabeleila.model.AgendamentoServico;
import com.leila.cabeleila.model.ServicoSalao;
import com.leila.cabeleila.model.User;
import com.leila.cabeleila.repository.AgendamentoRepository;
import com.leila.cabeleila.repository.ServicoSalaoRepository;
import com.leila.cabeleila.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.time.LocalDate;
import java.time.LocalTime;

@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final ServicoSalaoRepository servicoRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ResumoAgendamentoDTO resumir(List<Long> servicosIds) {
        List<ServicoSalao> servicos = buscarServicos(servicosIds);
        return montarResumo(null, servicos.stream().map(this::paraItem).toList(),
                calcularPreco(servicos), calcularDuracao(servicos), null, null, null);
    }

    @Transactional
    public synchronized ResumoAgendamentoDTO criar(CriarAgendamentoDTO dto) {
        if (LocalDateTime.of(dto.data(), dto.hora()).isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A data do agendamento não pode estar no passado.");
        }

        User usuario = userRepository.findById(dto.usuarioId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
        List<ServicoSalao> servicos = buscarServicos(dto.servicosIds());
        BigDecimal precoTotal = calcularPreco(servicos);
        int duracaoTotal = calcularDuracao(servicos);
        validarHorario(dto.data(), dto.hora(), duracaoTotal);
        validarDisponibilidade(dto.data(), dto.hora(), duracaoTotal, null);

        Agendamento agendamento = new Agendamento();
        agendamento.setUsuario(usuario);

        agendamento.setData(dto.data());
        agendamento.setHora(dto.hora());
        agendamento.setStatus(StatusAgendamento.PENDENTE);
        agendamento.setPrecoTotal(precoTotal);
        agendamento.setDuracaoTotal(duracaoTotal);

        List<AgendamentoServico> linhas = servicos.stream().map(servico -> {
            AgendamentoServico linha = new AgendamentoServico();
            linha.setAgendamento(agendamento);
            linha.setServico(servico);
            linha.setPrecoContratado(servico.getPreco());
            linha.setDuracaoContratada(servico.getDuracao());
            linha.setStatus(StatusServico.PENDENTE);
            return linha;
        }).toList();
        agendamento.setServicos(new ArrayList<>(linhas));

        Agendamento salvo = agendamentoRepository.save(agendamento);
        List<ResumoAgendamentoDTO.ItemServicoDTO> itens = linhas.stream()
                .map(linha -> new ResumoAgendamentoDTO.ItemServicoDTO(
                        linha.getServico().getId(), linha.getServico().getNome(),
                        linha.getPrecoContratado(), linha.getDuracaoContratada()))
                .toList();
        return montarResumo(salvo.getId(), itens, salvo.getPrecoTotal(), salvo.getDuracaoTotal(),
                salvo.getData(), salvo.getHora(), salvo.getStatus().name());
    }

    @Transactional(readOnly = true)
    public List<HorarioOcupadoDTO> disponibilidade(LocalDate data, Long ignorarId) {
        return agendamentoRepository.findByDataAndStatusIn(data,
                List.of(StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO)).stream()
                .filter(a -> ignorarId == null || !a.getId().equals(ignorarId))
                .map(a -> new HorarioOcupadoDTO(a.getHora(), a.getHora().plusMinutes(a.getDuracaoTotal()), "OCUPADO"))
                .toList();
    }

    @Transactional(readOnly = true)
    public AgendamentoClienteDTO buscarAgendamentoCliente(Long id, Long usuarioId) {
        Agendamento a = agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado."));
        if (!a.getUsuario().getId().equals(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não pode acessar o agendamento de outra pessoa.");
        }
        if (a.getStatus() != StatusAgendamento.PENDENTE && a.getStatus() != StatusAgendamento.CONFIRMADO) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado.");
        }
        return AgendamentoClienteDTO.from(a);
    }

    @Transactional(readOnly = true)
    public List<AgendamentoClienteDTO> listarAgendamentosCliente(Long usuarioId) {
        return agendamentoRepository.findByUsuarioIdOrderByDataAscHoraAsc(usuarioId).stream()
                .filter(a -> a.getStatus() == StatusAgendamento.PENDENTE ||
                        a.getStatus() == StatusAgendamento.CONFIRMADO)
                .map(AgendamentoClienteDTO::from).toList();
    }

    @Transactional(readOnly = true)
    public List<AgendamentoClienteDTO> listarHistoricoDoCliente(Long usuarioId) {
        return agendamentoRepository.findByUsuarioIdOrderByDataAscHoraAsc(usuarioId).stream()
                .filter(a -> a.getStatus() == StatusAgendamento.CONCLUIDO)
                .map(AgendamentoClienteDTO::from).toList();
    }

    @Transactional
    public synchronized AgendamentoClienteDTO alterarData(Long id, Long usuarioId, Role role,
                                                           AlterarDataAgendamentoDTO dto) {
        Agendamento agendamento = agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado."));

        if (role == Role.USER && !agendamento.getUsuario().getId().equals(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não pode alterar o agendamento de outra pessoa.");
        }
        if (agendamento.getStatus() == StatusAgendamento.CANCELADO ||
                agendamento.getStatus() == StatusAgendamento.CONCLUIDO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Este agendamento não pode mais ser alterado.");
        }

        LocalDateTime dataHoraAtual = LocalDateTime.of(agendamento.getData(), agendamento.getHora());
        if (role == Role.USER && dataHoraAtual.isBefore(LocalDateTime.now().plusHours(48))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Alterações pelo site só são permitidas com 48h de antecedência.");
        }
        if (LocalDateTime.of(dto.data(), dto.hora()).isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A nova data não pode estar no passado.");
        }

        validarHorario(dto.data(), dto.hora(), agendamento.getDuracaoTotal());
        validarDisponibilidade(dto.data(), dto.hora(), agendamento.getDuracaoTotal(), id);
        agendamento.setData(dto.data());
        agendamento.setHora(dto.hora());
        return AgendamentoClienteDTO.from(agendamentoRepository.save(agendamento));
    }

    @Transactional(readOnly = true)
    public List<AgendamentoAdminDTO> listarAdmin() {
        return agendamentoRepository.findAllByOrderByDataAscHoraAsc().stream().map(AgendamentoAdminDTO::from).toList();
    }

    @Transactional(readOnly = true)
    public AgendamentoAdminDTO buscarAdmin(Long id) {
        Agendamento a = agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado."));
        return AgendamentoAdminDTO.from(a);
    }

    @Transactional
    public AgendamentoAdminDTO alterarStatus(Long id, StatusAgendamento status) {
        Agendamento a = agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado."));
        if (status == StatusAgendamento.CONCLUIDO) {
            LocalDateTime fim = LocalDateTime.of(a.getData(), a.getHora()).plusMinutes(a.getDuracaoTotal());
            if (fim.isAfter(LocalDateTime.now())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "O atendimento só pode ser concluído depois do horário marcado.");
            }
        }
        a.setStatus(status);
        return AgendamentoAdminDTO.from(agendamentoRepository.save(a));
    }

    private void validarDisponibilidade(LocalDate data, LocalTime hora, int duracao, Long ignorarId) {
        LocalTime fim = hora.plusMinutes(duracao);
        boolean conflito = agendamentoRepository.findByDataAndStatusIn(data,
                List.of(StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO)).stream()
                .filter(a -> ignorarId == null || !a.getId().equals(ignorarId))
                .anyMatch(a -> hora.isBefore(a.getHora().plusMinutes(a.getDuracaoTotal())) &&
                        fim.isAfter(a.getHora()));
        if (conflito) throw new ResponseStatusException(HttpStatus.CONFLICT, "Este horário já está ocupado.");
    }

    private void validarHorario(java.time.LocalDate data, java.time.LocalTime hora, int duracaoMinutos) {
        if (data.getDayOfWeek() == java.time.DayOfWeek.SUNDAY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O salao nao atende aos domingos.");
        }
        java.time.LocalTime abertura = java.time.LocalTime.of(9, 0);
        java.time.LocalTime fechamento = java.time.LocalTime.of(18, 0);
        if (hora.isBefore(abertura) || hora.plusMinutes(duracaoMinutos).isAfter(fechamento)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O horario deve estar entre 9h e 18h, considerando a duracao dos servicos.");
        }
    }

    private List<ServicoSalao> buscarServicos(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione ao menos um serviço.");
        }
        if (ids.stream().distinct().count() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A lista contém serviços repetidos.");
        }
        Map<Long, ServicoSalao> encontrados = servicoRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(ServicoSalao::getId, Function.identity()));
        if (encontrados.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Um ou mais serviços não foram encontrados.");
        }
        return ids.stream().map(encontrados::get).toList();
    }

    private BigDecimal calcularPreco(List<ServicoSalao> servicos) {
        return servicos.stream().map(ServicoSalao::getPreco).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private int calcularDuracao(List<ServicoSalao> servicos) {
        return servicos.stream().mapToInt(ServicoSalao::getDuracao).sum();
    }

    private ResumoAgendamentoDTO.ItemServicoDTO paraItem(ServicoSalao servico) {
        return new ResumoAgendamentoDTO.ItemServicoDTO(
                servico.getId(), servico.getNome(), servico.getPreco(), servico.getDuracao());
    }

    private ResumoAgendamentoDTO montarResumo(Long id, List<ResumoAgendamentoDTO.ItemServicoDTO> itens,
                                               BigDecimal preco, Integer duracao,
                                               java.time.LocalDate data, java.time.LocalTime hora, String status) {
        return new ResumoAgendamentoDTO(id, itens, preco, duracao, data, hora, status);
    }

}
