"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getApiUrl } from "@/services/api";

type ServicoAgendado = {
    id: number;
    nome: string;
    preco: number;
    duracao: number;
};

type AgendamentoConcluido = {
    id: number;
    data: string;
    hora: string;
    duracaoMinutos: number;
    precoTotal: number;
    servicos: ServicoAgendado[];
};

function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-");
    return dia + "/" + mes + "/" + ano;
}

export default function HistoricoPage() {
    const [agendamentos, setAgendamentos] = useState<AgendamentoConcluido[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function carregarHistorico() {
            try {
                const resposta = await fetch(getApiUrl() + "/api/agendamentos/historico", {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!resposta.ok) throw new Error("Não foi possível carregar seu histórico.");
                const dados: AgendamentoConcluido[] = await resposta.json();
                setAgendamentos(dados);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar seu histórico.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregando(false);
            }
        }

        void carregarHistorico();
        return () => controller.abort();
    }, []);

    return (
        <section className="mx-auto max-w-4xl p-6 md:p-10">
            <p className="text-xs font-semibold tracking-widest text-[#7A716B]">ÁREA DO CLIENTE</p>
            <h1 className="mt-2 text-3xl font-serif font-bold text-[#2C2420]">Histórico</h1>

            {erro && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}
            {carregando ? (
                <p className="mt-6 text-sm text-[#7A716B]">Carregando seu histórico...</p>
            ) : agendamentos.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-[#E5DED8] bg-white p-6">
                    <p className="text-sm text-[#7A716B]">Seu histórico aparecerá aqui quando houver agendamentos concluídos.</p>
                    <Link href="/servicos" className="mt-4 inline-flex rounded-lg bg-[#E6D46A] px-4 py-2 text-sm font-semibold text-[#2C2420] hover:bg-[#D4C05A]">
                        Escolher serviços
                    </Link>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {agendamentos.map((agendamento) => (
                        <article key={agendamento.id} className="rounded-2xl border border-[#E5DED8] bg-white p-6">
                            <h2 className="text-lg font-semibold text-[#2C2420]">
                                {agendamento.servicos.map((servico) => servico.nome).join(", ")}
                            </h2>
                            <p className="mt-2 text-sm text-[#625A54]">
                                {formatarData(agendamento.data)} às {agendamento.hora.slice(0, 5)}
                            </p>
                            <p className="mt-1 text-sm text-[#7A716B]">
                                Duração: {agendamento.duracaoMinutos} min · Total: {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(agendamento.precoTotal))}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}