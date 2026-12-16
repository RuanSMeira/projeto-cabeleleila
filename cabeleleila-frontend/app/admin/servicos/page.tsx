"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ServicoDados } from "@/components/ServicoForm";

import { getApiUrl } from "@/services/api";

export default function ServicosPage() {
    const [servicos, setServicos] = useState<ServicoDados[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;

        async function carregarServicos() {
            try {
                const response = await fetch(`${getApiUrl()}/api/servicos`);
                if (!response.ok) {
                    throw new Error(`Não foi possível carregar os serviços (HTTP ${response.status}).`);
                }
                const dados: ServicoDados[] = await response.json();
                if (ativo) setServicos(dados);
            } catch (error) {
                if (ativo) setErro(error instanceof Error ? error.message : "Erro ao conectar com o servidor.");
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        void carregarServicos();
        return () => { ativo = false; };
    }, []);

    async function excluirServico(servico: ServicoDados) {
        if (!servico.id || !window.confirm(`Excluir o serviço “${servico.nome}”?`)) return;

        setErro("");
        try {
            const response = await fetch(`${getApiUrl()}/api/servicos/${servico.id}`, { method: "DELETE", credentials: "include" });
            if (!response.ok) {
                throw new Error(`Não foi possível excluir o serviço (HTTP ${response.status}).`);
            }
            setServicos((atuais) => atuais.filter((item) => item.id !== servico.id));
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Erro ao conectar com o servidor.");
        }
    }

    return (
        <main className="min-h-screen bg-[#FAF7F2] px-4 py-8 text-[#2C2420]">
            <div className="mx-auto max-w-5xl">
                <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link href="/admin" className="text-sm text-[#7A716B] underline">Voltar ao painel</Link>
                        <h1 className="mt-2 text-3xl font-bold">Serviços</h1>
                        <p className="mt-1 text-[#7A716B]">Cadastre, edite ou exclua os serviços do salão.</p>
                    </div>
                    <Link href="/admin/servicos/gerenciar" className="rounded-xl bg-[#E6D46A] px-5 py-3 font-semibold hover:bg-[#D4C05A]">
                        Cadastrar serviço
                    </Link>
                </header>

                {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">{erro}</p>}
                {carregando ? (
                    <p className="text-[#7A716B]">Carregando serviços...</p>
                ) : servicos.length === 0 ? (
                    <section className="rounded-2xl bg-white p-8 text-center shadow-sm">
                        <p className="text-[#7A716B]">Nenhum serviço cadastrado.</p>
                    </section>
                ) : (
                    <section className="space-y-3" aria-label="Serviços cadastrados">
                        {servicos.map((servico) => (
                            <article key={servico.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
                                <div className="min-w-0">
                                    <h2 className="font-semibold">{servico.nome}</h2>
                                    <p className="mt-1 text-sm text-[#7A716B]">{servico.descricao}</p>
                                    <p className="mt-2 text-sm font-medium">
                                        {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(servico.preco)}
                                        {" · "}{servico.duracao} min
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Link href={`/admin/servicos/gerenciar?id=${servico.id}`} className="rounded-lg border border-[#E5DED8] px-4 py-2 text-sm font-medium hover:bg-[#FAF7F2]">
                                        Editar
                                    </Link>
                                    <button type="button" onClick={() => void excluirServico(servico)} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
                                        Excluir
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </main>
    );
}
