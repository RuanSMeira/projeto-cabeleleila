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

type Agendamento = {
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

export default function MeusAgendamentosPage() {
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function carregarAgendamentos() {
            try {
                const resposta = await fetch(getApiUrl() + "/api/agendamentos/meus", {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!resposta.ok) throw new Error("Não foi possível carregar seus agendamentos.");
                const dados: Agendamento[] = await resposta.json();
                setAgendamentos(dados);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar seus agendamentos.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregando(false);
            }
        }

        void carregarAgendamentos();
        return () => controller.abort();
    }, []);

    return (
        <section className="mx-auto max-w-4xl p-6 md:p-10">
            <p className="text-xs font-semibold tracking-widest text-[#7A716B]">ÁREA DO CLIENTE</p>
            <h1 className="mt-2 text-3xl font-serif font-bold text-[#2C2420]">Meus agendamentos</h1>

            {erro && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}
            {mensagem && <p role="status" className="mt-5 rounded-xl bg-[#FBF5D8] p-4 text-sm">{mensagem}</p>}

            {carregando ? (
                <p className="mt-6 text-sm text-[#7A716B]">Carregando seus agendamentos...</p>
            ) : agendamentos.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-[#E5DED8] bg-white p-6">
                    <p className="text-sm text-[#7A716B]">Você não tem agendamentos futuros.</p>
                    <Link href="/servicos" className="mt-4 inline-flex rounded-lg bg-[#E6D46A] px-4 py-2 text-sm font-semibold text-[#2C2420] hover:bg-[#D4C05A]">
                        Novo agendamento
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
                            <Link
                                href={"/agendamento?reagendar=" + agendamento.id}
                                className="mt-4 inline-flex rounded-lg border border-[#D8CFC7] px-4 py-2 text-sm font-medium hover:bg-[#FAF7F2]"
                            >
                                Reagendar
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}