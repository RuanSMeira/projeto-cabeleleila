
package com.leila.cabeleila.model;

import com.leila.cabeleila.enums.StatusServico;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "agendamento_servicos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AgendamentoServico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "agendamento_id", nullable = false)
    private Agendamento agendamento;

    @ManyToOne
    @JoinColumn(name = "servico_id", nullable = false)
    private ServicoSalao servico;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precoContratado;

    @Column(nullable = false)
    private Integer duracaoContratada;

    @Enumerated(EnumType.STRING)
    private StatusServico status;
}
