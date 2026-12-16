"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getApiUrl } from "@/services/api";

type StatusAgendamento = "PENDENTE" | "CONFIRMADO" | "CANCELADO" | "CONCLUIDO";

type Agendamento = {
    id: number;
    data: string;
    hora: string;
    duracaoMinutos: number;
    precoTotal: number;
    status: StatusAgendamento;
    servicos: { id: number; nome: string; preco: number; duracao: number }[];
};

function formatarMoeda(valor: number) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
}

function instante(agendamento: Agendamento) {
    return new Date(`${agendamento.data}T${agendamento.hora.slice(0, 5)}:00`).getTime();
}

export default function AdminRelatorioPage() {
    const router = useRouter();
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        async function carregar() {
            try {
                const resposta = await fetch(getApiUrl() + "/api/admin/agendamentos", {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!resposta.ok) throw new Error("Não foi possível carregar os dados do relatório.");
                const dados: Agendamento[] = await resposta.json();
                setAgendamentos(dados);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar o relatório.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregando(false);
            }
        }
        void carregar();
        return () => controller.abort();
    }, []);

    const metricas = useMemo(() => {
        const validos = agendamentos.filter((item) => item.status !== "CANCELADO");
        const contagens = new Map<number, { nome: string; quantidade: number; ultimaData: number; ultimaConcluida: number }>();

        for (const agendamento of validos) {
            const data = instante(agendamento);
            for (const servico of agendamento.servicos) {
                const atual = contagens.get(servico.id) ?? {
                    nome: servico.nome,
                    quantidade: 0,
                    ultimaData: 0,
                    ultimaConcluida: 0,
                };
                atual.quantidade += 1;
                atual.ultimaData = Math.max(atual.ultimaData, data);
                if (agendamento.status === "CONCLUIDO") {
                    atual.ultimaConcluida = Math.max(atual.ultimaConcluida, data);
                }
                contagens.set(servico.id, atual);
            }
        }

        const servicos = [...contagens.values()];
        const maiorQuantidade = servicos.reduce((maior, item) => Math.max(maior, item.quantidade), 0);
        const empatados = servicos.filter((item) => item.quantidade === maiorQuantidade);
        const houveDesempate = empatados.length > 1 && empatados.some((item) => item.ultimaConcluida > 0);
        const servicoMaisAgendado = empatados.sort((a, b) =>
            (houveDesempate ? b.ultimaConcluida - a.ultimaConcluida : b.ultimaData - a.ultimaData)
        )[0];

        return {
            total: validos.length,
            servicoMaisAgendado,
            houveDesempate,
            nomesEmpatados: empatados.map((item) => item.nome),
            arrecadado: agendamentos
                .filter((item) => item.status === "CONCLUIDO")
                .reduce((total, item) => total + Number(item.precoTotal || 0), 0),
        };
    }, [agendamentos]);

    function sair() {
        localStorage.removeItem("usuarioId");
        router.replace("/login");
    }

    return (
        <main className="min-h-screen bg-[#FAF7F2] text-[#2C2420] lg:flex">
            <aside className="bg-white p-5 shadow-sm lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-[#E5DED8] lg:shadow-none">
                <Link href="/admin" className="mb-6 flex items-center gap-3">
                    <img src="/cabeleleila-imagem2.png" alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <span>
                        <span className="block font-semibold">Cabeleleila Leila</span>
                        <span className="text-xs tracking-widest text-[#7A716B]">ADMINISTRAÇÃO</span>
                    </span>
                </Link>
                <nav aria-label="Navegação administrativa" className="flex gap-2 overflow-x-auto lg:flex-col">
                    <Link href="/admin" className="rounded-lg px-3 py-2 text-sm text-[#625A54] hover:bg-[#FAF5F2]">Visão geral</Link>
                    <Link href="/admin/clientes" className="rounded-lg px-3 py-2 text-sm text-[#625A54] hover:bg-[#FAF5F2]">Clientes</Link>
                    <Link href="/admin/servicos" className="rounded-lg px-3 py-2 text-sm text-[#625A54] hover:bg-[#FAF5F2]">Serviços</Link>
                    <button type="button" onClick={sair} className="mt-4 rounded-lg border-t border-[#D4C05A] px-3 py-3 pt-4 text-left text-sm text-[#625A54] hover:bg-[#FAF5F2] lg:mt-4 lg:w-full">Sair</button>
                </nav>
            </aside>

            <div className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
                <header className="mb-8">
                    <p className="mb-1 text-sm font-medium text-[#857A6D]">PAINEL ADMINISTRATIVO</p>
                    <h1 className="text-3xl font-bold">Relatório</h1>
                    <p className="mt-2 text-[#7A716B]">Resumo dos agendamentos e atendimentos realizados.</p>
                </header>

                {erro && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}
                {carregando ? (
                    <p className="rounded-2xl bg-white p-5 text-sm text-[#7A716B]">Carregando relatório...</p>
                ) : !erro && (
                    <section aria-label="Indicadores do relatório" className="grid gap-4 md:grid-cols-3">
                        <article className="rounded-2xl bg-white p-5 shadow-sm">
                            <p className="text-sm text-[#7A716B]">Total de agendamentos</p>
                            <p className="mt-3 text-3xl font-bold">{metricas.total}</p>
                            <p className="mt-2 text-sm text-[#7A716B]">sem incluir os cancelados</p>
                        </article>
                        <article className="rounded-2xl bg-white p-5 shadow-sm">
                            <p className="text-sm text-[#7A716B]">Serviço mais agendado</p>
                            <p className="mt-3 text-2xl font-bold">{metricas.servicoMaisAgendado?.nome ?? "Sem agendamentos"}</p>
                            <p className="mt-2 text-sm text-[#7A716B]">
                                {metricas.servicoMaisAgendado
                                    ? `${metricas.servicoMaisAgendado.quantidade} ${metricas.servicoMaisAgendado.quantidade === 1 ? "agendamento" : "agendamentos"}${metricas.houveDesempate ? " · desempate pelo último atendimento concluído" : ""}`
                                    : "Ainda não há serviços agendados."}
                            </p>
                            {metricas.nomesEmpatados.length > 1 && !metricas.houveDesempate && (
                                <p className="mt-1 text-xs text-[#7A716B]">Empate: {metricas.nomesEmpatados.join(", ")}</p>
                            )}
                        </article>
                        <article className="rounded-2xl bg-white p-5 shadow-sm">
                            <p className="text-sm text-[#7A716B]">Dinheiro arrecadado</p>
                            <p className="mt-3 text-3xl font-bold">{formatarMoeda(metricas.arrecadado)}</p>
                            <p className="mt-2 text-sm text-[#7A716B]">soma dos atendimentos concluídos</p>
                        </article>
                    </section>
                )}
                <footer className="mt-12 flex justify-center pb-4">
                    <Image src="/logo-cabeleleila-leila.svg" alt="Cabeleleila Leila" width={800} height={354} className="h-auto w-150 opacity-90" />
                </footer>
            </div>
        </main>
    );
}