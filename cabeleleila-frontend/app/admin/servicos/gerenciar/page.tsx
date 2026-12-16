"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ServicoForm, { ServicoDados } from "@/components/ServicoForm";

import { getApiUrl } from "@/services/api";

function ConteudoGerenciarServico() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const [servico, setServico] = useState<ServicoDados | undefined>(undefined);
    const [idCarregado, setIdCarregado] = useState<string | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        if (!id) return;

        let ativo = true;
        async function buscarServico() {
            try {
                const response = await fetch(`${getApiUrl()}/api/servicos/${id}`);
                if (!response.ok) throw new Error("Serviço não encontrado.");
                const dados: ServicoDados = await response.json();
                if (ativo) {
                    setServico(dados);
                    setErro("");
                    setIdCarregado(id);
                }
            } catch (error) {
                if (ativo) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar os dados do serviço.");
                    setIdCarregado(id);
                }
            }
        }

        void buscarServico();
        return () => { ativo = false; };
    }, [id]);

    if (id && idCarregado !== id) {
        return <p className="p-8 text-[#7A716B]">Carregando dados do serviço...</p>;
    }

    if (erro) {
        return <p className="p-8 text-red-600">{erro}</p>;
    }

    return <ServicoForm servicoInicial={id ? servico : undefined} />;
}

export default function GerenciarServicoPage() {
    return (
        <Suspense fallback={<p className="p-8 text-[#7A716B]">Carregando...</p>}>
            <ConteudoGerenciarServico />
        </Suspense>
    );
}
