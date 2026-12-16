"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getApiUrl } from "@/services/api";

export interface ServicoDados {
    id?: number;
    nome: string;
    descricao: string;
    preco: number;
    duracao: number;
}

interface ServicoFormProps {
    servicoInicial?: ServicoDados;
}

export default function ServicoForm({ servicoInicial }: ServicoFormProps) {
    const router = useRouter();

    const emEdicao = Boolean(servicoInicial?.id);
    const [enviando, setEnviando] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setEnviando(true);

        const form = new FormData(event.currentTarget);

        const payload = {
            nome: String(form.get("nome")),
            descricao: String(form.get("descricao")),
            preco: Number(form.get("preco")),
            duracao: Number(form.get("duracao")),
        };

        const url = emEdicao
            ? `${getApiUrl()}/api/servicos/${servicoInicial?.id}`
            : `${getApiUrl()}/api/servicos`;

        const method = emEdicao ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                credentials: "include",
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                console.error("Erro ao salvar serviço:", response.status);
                alert("Erro ao salvar serviço.");
                return;
            }

            alert(
                emEdicao
                    ? "Serviço atualizado com sucesso!"
                    : "Serviço cadastrado com sucesso!"
            );

            router.push("/admin/servicos");
            router.refresh();
        } catch (error) {
            console.error(error);
            alert("Erro ao conectar com o servidor.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#2C2420]">
            <div className="max-w-3xl mx-auto px-4 py-8">
                <div className="flex items-center gap-4 mb-8">
                    <Link
                        href="/admin/servicos"
                        className="w-10 h-10 rounded-xl bg-white border border-[#E5DED8] flex items-center justify-center text-[#2C2420] hover:bg-[#FAF4D6] transition"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>

                    <div>
                        <span className="text-xs font-semibold tracking-widest uppercase text-[#7A716B]">
                            Gestão do Salão
                        </span>
                        <h1 className="text-3xl font-serif font-bold text-[#2C2420]">
                            {emEdicao ? "Editar Serviço" : "Cadastrar Novo Serviço"}
                        </h1>
                    </div>
                </div>

                <Card className="p-6 md:p-8 bg-white border border-[#E5DED8] rounded-2xl shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-md bg-[#EFE3A8] flex items-center justify-center text-xs font-bold text-[#2C2420]">
                                01
                            </span>
                            <h2 className="text-lg font-bold text-[#2C2420]">
                                Informações do Serviço
                            </h2>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#5C534E] mb-2">
                                Nome do Serviço *
                            </label>
                            <Input
                                name="nome"
                                required
                                defaultValue={servicoInicial?.nome}
                                placeholder="Ex: Corte feminino"
                                className="border-[#E5DED8] focus-visible:ring-2 focus-visible:ring-[#E6D46A]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#5C534E] mb-2">
                                Descrição *
                            </label>
                            <Textarea
                                name="descricao"
                                required
                                defaultValue={servicoInicial?.descricao}
                                placeholder="Descreva os detalhes do procedimento..."
                                className="border-[#E5DED8] focus-visible:ring-2 focus-visible:ring-[#E6D46A] min-h-[110px]"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#5C534E] mb-2">
                                    Preço (R$) *
                                </label>
                                <Input
                                    name="preco"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    defaultValue={servicoInicial?.preco}
                                    placeholder="Ex: 85.00"
                                    className="border-[#E5DED8] focus-visible:ring-2 focus-visible:ring-[#E6D46A]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#5C534E] mb-2">
                                    Duração (minutos) *
                                </label>
                                <Input
                                    name="duracao"
                                    type="number"
                                    step="5"
                                    min="5"
                                    required
                                    defaultValue={servicoInicial?.duracao}
                                    placeholder="Ex: 45"
                                    className="border-[#E5DED8] focus-visible:ring-2 focus-visible:ring-[#E6D46A]"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push("/admin/servicos")}
                                className="flex-1 border-[#E5DED8] text-[#5C534E] hover:bg-[#FAF7F2] hover:text-[#2C2420] rounded-xl h-11"
                            >
                                Cancelar
                            </Button>

                            <Button
                                type="submit"
                                disabled={enviando}
                                className="flex-1 bg-[#E6D46A] hover:bg-[#D4C05A] text-[#2C2420] font-bold rounded-xl h-11 shadow-sm"
                            >
                                {enviando
                                    ? "Salvando..."
                                    : emEdicao
                                    ? "Salvar Alterações"
                                    : "Cadastrar Serviço"}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
}
