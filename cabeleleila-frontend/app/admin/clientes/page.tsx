"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getApiUrl } from "@/services/api";

type StatusAgendamento = "PENDENTE" | "CONFIRMADO" | "CANCELADO" | "CONCLUIDO";
type StatusFiltro = "abertos" | "concluidos";

type Servico = {
    id: number;
    nome: string;
    preco: number;
    duracao: number;
};

type Agendamento = {
    id: number;
    cliente: string;
    email: string;
    telefone: string | null;
    data: string;
    hora: string;
    duracaoMinutos: number;
    precoTotal: number;
    status: StatusAgendamento;
    servicos: Servico[];
};

function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-");
    return dia + "/" + mes + "/" + ano;
}

function atendimentoJaTerminou(agendamento: Agendamento) {
    const inicio = new Date(agendamento.data + "T" + agendamento.hora.slice(0, 5) + ":00");
    return inicio.getTime() + agendamento.duracaoMinutos * 60_000 <= Date.now();
}

function rotuloStatus(status: StatusAgendamento) {
    if (status === "PENDENTE") return "Pendente";
    if (status === "CONFIRMADO") return "Confirmado";
    if (status === "CONCLUIDO") return "Concluído";
    return "Cancelado";
}

function ConteudoClientesAdminPage() {
    const searchParams = useSearchParams();
    const reagendamentoToken = searchParams.get("reagendado");
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
    const [filtro, setFiltro] = useState<StatusFiltro>("abertos");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function carregarAgendamentos() {
            try {
                const resposta = await fetch(getApiUrl() + "/api/admin/agendamentos", {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!resposta.ok) throw new Error("Não foi possível carregar os atendimentos dos clientes.");
                const dados: Agendamento[] = await resposta.json();
                setAgendamentos(dados);
                setErro("");
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar os atendimentos.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregando(false);
            }
        }

        void carregarAgendamentos();
        return () => controller.abort();
    }, [reagendamentoToken]);

    async function alterarStatus(agendamento: Agendamento, status: "CONFIRMADO" | "CONCLUIDO") {
        setErro("");
        setMensagem("");
        try {
            const resposta = await fetch(getApiUrl() + "/api/admin/agendamentos/" + agendamento.id + "/status", {
                method: "PATCH",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (!resposta.ok) {
                const detalhe = await resposta.json().catch(() => null) as { message?: string; detail?: string } | null;
                throw new Error(detalhe?.message ?? detalhe?.detail ?? "Não foi possível atualizar o atendimento.");
            }
            const atualizado: Agendamento = await resposta.json();
            setAgendamentos((atuais) => atuais.map((item) => item.id === atualizado.id ? atualizado : item));
            setMensagem(status === "CONCLUIDO"
                ? "Atendimento marcado como concluído."
                : "Agendamento confirmado.");
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Erro ao atualizar o atendimento.");
        }
    }

    const exibidos = agendamentos.filter((agendamento) => filtro === "abertos"
        ? agendamento.status === "PENDENTE" || agendamento.status === "CONFIRMADO"
        : agendamento.status === "CONCLUIDO");

    return (
        <main className="min-h-screen bg-[#FAF7F2] p-6 text-[#2C2420] sm:p-10">
            <div className="mx-auto max-w-6xl">
                <Link href="/admin" className="text-sm text-[#7A716B] underline">Voltar ao painel</Link>
                <header className="mb-7 mt-5">
                    <p className="text-sm font-medium text-[#857A6D]">PAINEL ADMINISTRATIVO</p>
                    <h1 className="mt-2 text-3xl font-bold">Atendimentos dos clientes</h1>
                    <p className="mt-2 text-[#7A716B]">Consulte, confirme, conclua ou reagende os atendimentos.</p>
                </header>

                {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}
                {mensagem && <p role="status" className="mb-4 rounded-xl bg-[#FBF5D8] p-4 text-sm">{mensagem}</p>}
                {reagendamentoToken && <p role="status" className="mb-4 rounded-xl bg-[#FBF5D8] p-4 text-sm">O horário do cliente foi reagendado.</p>}

                <div className="mb-5 flex gap-2">
                    <button type="button" onClick={() => setFiltro("abertos")} aria-pressed={filtro === "abertos"} className={filtro === "abertos" ? "rounded-full bg-[#DEC859] px-4 py-2 text-sm font-semibold" : "rounded-full bg-white px-4 py-2 text-sm"}>
                        A fazer ({agendamentos.filter((item) => item.status === "PENDENTE" || item.status === "CONFIRMADO").length})
                    </button>
                    <button type="button" onClick={() => setFiltro("concluidos")} aria-pressed={filtro === "concluidos"} className={filtro === "concluidos" ? "rounded-full bg-[#DEC859] px-4 py-2 text-sm font-semibold" : "rounded-full bg-white px-4 py-2 text-sm"}>
                        Concluídos ({agendamentos.filter((item) => item.status === "CONCLUIDO").length})
                    </button>
                </div>

                {carregando ? (
                    <p className="rounded-2xl bg-white p-6 text-sm text-[#7A716B]">Carregando atendimentos...</p>
                ) : exibidos.length === 0 ? (
                    <p className="rounded-2xl bg-white p-6 text-sm text-[#7A716B]">
                        {filtro === "abertos" ? "Não há atendimentos pendentes ou confirmados." : "Ainda não há atendimentos concluídos."}
                    </p>
                ) : (
                    <div className="space-y-4">
                        {exibidos.map((agendamento) => {
                            const terminou = atendimentoJaTerminou(agendamento);
                            return (
                                <article key={agendamento.id} className="rounded-2xl border border-[#E5DED8] bg-white p-5 shadow-sm">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-semibold">{agendamento.cliente}</h2>
                                                <span className={agendamento.status === "PENDENTE" ? "rounded-full bg-[#FFF2D7] px-3 py-1 text-xs font-medium text-[#805B19]" : agendamento.status === "CONFIRMADO" ? "rounded-full bg-[#E8F2FF] px-3 py-1 text-xs font-medium text-[#315C85]" : "rounded-full bg-[#E4F3E8] px-3 py-1 text-xs font-medium text-[#28623A]"}>
                                                    {rotuloStatus(agendamento.status)}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm text-[#7A716B]">{agendamento.email}{agendamento.telefone ? " · " + agendamento.telefone : ""}</p>
                                        </div>
                                        <p className="text-sm font-semibold">{formatarData(agendamento.data)} às {agendamento.hora.slice(0, 5)}</p>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {agendamento.servicos.map((servico) => (
                                            <span key={servico.id} className="rounded-lg bg-[#FAF4D6] px-3 py-1.5 text-sm">
                                                {servico.nome}
                                            </span>
                                        ))}
                                    </div>
                                    <p className="mt-3 text-sm text-[#7A716B]">
                                        Duração: {agendamento.duracaoMinutos} min · Total: {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(agendamento.precoTotal))}
                                    </p>

                                    {filtro === "abertos" && (
                                        <div className="mt-5 flex flex-wrap gap-2">
                                            {agendamento.status === "PENDENTE" && (
                                                <button type="button" onClick={() => void alterarStatus(agendamento, "CONFIRMADO")} className="rounded-lg bg-[#DEC859] px-4 py-2 text-sm font-semibold hover:bg-[#C9B447]">
                                                    Confirmar agendamento
                                                </button>
                                            )}
                                            <button type="button" disabled={!terminou} onClick={() => void alterarStatus(agendamento, "CONCLUIDO")} title={terminou ? "Marcar como concluído" : "Disponível depois do horário do atendimento"} className="rounded-lg border border-[#B8D5BE] px-4 py-2 text-sm font-semibold text-[#28623A] enabled:hover:bg-[#E4F3E8] disabled:cursor-not-allowed disabled:opacity-50">
                                                Marcar como concluído
                                            </button>
                                            <Link href={"/agendamento?reagendar=" + agendamento.id + "&admin=1"} className="rounded-lg border border-[#D8CFC7] px-4 py-2 text-sm font-semibold hover:bg-[#FAF7F2]">
                                                Reagendar
                                            </Link>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}

export default function ClientesAdminPage() {
    return (
        <Suspense fallback={<p className="p-8 text-[#7A716B]">Carregando atendimentos...</p>}>
            <ConteudoClientesAdminPage />
        </Suspense>
    );
}