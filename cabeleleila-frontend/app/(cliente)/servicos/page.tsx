"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    Scissors,
    Wind,
    Droplets,
    Sparkles,
    Clock,
    CalendarCheck,
} from "lucide-react";

interface Servico {
    id: number;
    nome: string;
    descricao: string;
    preco: number;
    duracao: number;
}

import { getApiUrl } from "@/services/api";

function formatarDuracao(minutos: number): string {
    if (minutos === 0) return "0 min";
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${m} min`;
}

function obterIconeServico(nome: string) {
    const texto = nome.toLowerCase();
    if (texto.includes("corte")) return <Scissors className="w-5 h-5 text-[#2C2420]" />;
    if (texto.includes("escova")) return <Wind className="w-5 h-5 text-[#2C2420]" />;
    if (texto.includes("hidrata")) return <Droplets className="w-5 h-5 text-[#2C2420]" />;
    return <Sparkles className="w-5 h-5 text-[#2C2420]" />;
}

export default function CatalogoServicosPage() {
    const router = useRouter();

    const [servicos, setServicos] = useState<Servico[]>([]);
    const [selecionadosIds, setSelecionadosIds] = useState<number[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        function limparSelecao() {
            setSelecionadosIds([]);
        }
        window.addEventListener("cabeleleila:logout", limparSelecao);
        return () => window.removeEventListener("cabeleleila:logout", limparSelecao);
    }, []);

    useEffect(() => {
        async function buscarServicos() {
            try {
                const res = await fetch(`${getApiUrl()}/api/servicos`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const dados: Servico[] = await res.json();
                setServicos(dados);
            } catch {
                setErro("Não foi possível carregar os serviços disponíveis.");
            } finally {
                setCarregando(false);
            }
        }
        buscarServicos();
    }, []);

    const servicosSelecionados = useMemo(
        () => servicos.filter((s) => selecionadosIds.includes(s.id)),
        [servicos, selecionadosIds]
    );

    const precoTotal = useMemo(
        () => servicosSelecionados.reduce((acc, s) => acc + Number(s.preco), 0),
        [servicosSelecionados]
    );

    const duracaoTotal = useMemo(
        () => servicosSelecionados.reduce((acc, s) => acc + Number(s.duracao), 0),
        [servicosSelecionados]
    );

    const toggleServico = (id: number) => {
        setSelecionadosIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const irParaAgendamento = () => {
        if (selecionadosIds.length === 0) return;
        const query = selecionadosIds.join(",");
        router.push(`/agendamento?servicos=${query}`);
    };

    return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#2C2420] flex flex-col md:flex-row">

            <div className="flex-1 flex flex-col">
                

                <main className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-10 space-y-8">
                    <section className="bg-[#EFE3A8] rounded-2xl p-6 md:p-8 border border-[#E5DED8] flex items-center justify-between">
                        <div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-[#7A716B]">
                                Catálogo
                            </span>
                            <h1 className="text-3xl md:text-4xl font-serif font-bold mt-1">
                                Escolha seus serviços
                            </h1>
                            <p className="text-sm text-[#5C534E] mt-1.5">
                                Selecione um ou mais serviços e consulte o preço e a duração.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-full bg-[#E6D46A] border border-[#D4C05A] items-center justify-center shrink-0">
                            <CalendarCheck className="w-7 h-7 text-[#2C2420]" />
                        </div>
                    </section>

                    <section>
                        <div className="mb-5">
                            <h2 className="text-xl font-bold">Serviços disponíveis</h2>
                            <p className="text-xs text-[#7A716B] mt-0.5">
                                Os preços e a duração de cada serviço aparecem antes de você agendar.
                            </p>
                        </div>

                        {carregando ? (
                            <p className="text-sm text-[#7A716B] py-8">Carregando serviços...</p>
                        ) : erro ? (
                            <p className="text-sm text-red-600 py-8">{erro}</p>
                        ) : servicos.length === 0 ? (
                            <p className="text-sm text-[#7A716B] py-8">
                                Nenhum serviço cadastrado no momento.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {servicos.map((servico) => {
                                    const selecionado = selecionadosIds.includes(servico.id);
                                    return (
                                        <div
                                            key={servico.id}
                                            className={`bg-white rounded-2xl p-5 border flex flex-col justify-between transition ${
                                                selecionado
                                                    ? "border-[#D4C05A] ring-1 ring-[#D4C05A]"
                                                    : "border-[#E5DED8]"
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="w-10 h-10 rounded-xl bg-[#FAF4D6] flex items-center justify-center">
                                                        {obterIconeServico(servico.nome)}
                                                    </div>

                                                    {selecionado && (
                                                        <span className="text-[11px] font-semibold bg-[#EFE3A8] text-[#2C2420] px-2.5 py-0.5 rounded-full">
                                                            Selecionado
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-base">{servico.nome}</h3>
                                                <p className="text-xs text-[#7A716B] mt-1.5 leading-relaxed min-h-[36px]">
                                                    {servico.descricao}
                                                </p>

                                                <div className="flex items-center justify-between mt-5 pt-3 border-t border-[#F2ECE6]">
                                                    <span className="flex items-center gap-1.5 text-xs text-[#7A716B]">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {servico.duracao} min
                                                    </span>
                                                    <span className="font-bold text-base">
                                                        R$ {Number(servico.preco).toFixed(2).replace(".", ",")}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => toggleServico(servico.id)}
                                                className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                                    selecionado
                                                        ? "bg-white border border-[#E5DED8] text-[#2C2420] hover:bg-[#FAF7F2]"
                                                        : "bg-[#EFE3A8] hover:bg-[#E6D46A] text-[#2C2420]"
                                                }`}
                                            >
                                                {selecionado ? "Remover da seleção" : "Adicionar serviço"}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {servicosSelecionados.length > 0 && (
                        <div className="sticky bottom-4 bg-white rounded-2xl p-4 md:px-6 border border-[#E5DED8] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-bold tracking-widest uppercase text-[#7A716B]">
                                    {servicosSelecionados.length}{" "}
                                    {servicosSelecionados.length === 1
                                        ? "serviço selecionado"
                                        : "serviços selecionados"}
                                </p>
                                <p className="font-bold text-sm mt-0.5">
                                    {servicosSelecionados.map((s) => s.nome).join(" + ")}
                                </p>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-5">
                                <div className="text-left sm:text-right">
                                    <p className="font-bold text-lg leading-tight">
                                        R$ {precoTotal.toFixed(2).replace(".", ",")}
                                    </p>
                                    <p className="text-xs text-[#7A716B]">
                                        {formatarDuracao(duracaoTotal)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={irParaAgendamento}
                                    className="bg-[#E6D46A] hover:bg-[#D4C05A] text-[#2C2420] font-bold text-xs py-3 px-5 rounded-xl transition cursor-pointer shrink-0"
                                >
                                    Escolher data e horário
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
