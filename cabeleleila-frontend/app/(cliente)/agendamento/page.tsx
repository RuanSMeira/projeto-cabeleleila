"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar as DatePicker } from "@/components/ui/calendar";
import { format, isSameDay, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, Clock } from "lucide-react";
import { getApiUrl } from "@/services/api";

interface Servico {
    id: number;
    nome: string;
    duracao: number;
    preco: number;
}

interface ResumoAgendamento {
    servicos: Servico[];
    duracaoTotal: number;
    precoTotal: number;
}

interface HorarioOcupado {
    inicio: string;
    fim: string;
}

interface AgendamentoExistente {
    id: number;
    data: string;
    hora: string;
    duracaoMinutos: number;
    precoTotal: number;
    servicos: Servico[];
}

function minutosDoHorario(horario: string) {
    const [hora, minuto] = horario.split(":").map(Number);
    return hora * 60 + minuto;
}

function horarioEstaOcupado(hora: string, duracao: number, ocupados: HorarioOcupado[]) {
    if (!hora || duracao <= 0) return false;
    const inicio = minutosDoHorario(hora);
    const fim = inicio + duracao;
    return ocupados.some((intervalo) =>
        inicio < minutosDoHorario(intervalo.fim) && fim > minutosDoHorario(intervalo.inicio)
    );
}

function dataLocal(data: string) {
    const [ano, mes, dia] = data.split("-").map(Number);
    return new Date(ano, mes - 1, dia);
}

function formatarDuracao(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const restante = minutos % 60;
    if (!horas) return restante + " min";
    return restante ? horas + " h " + restante + " min" : horas + " h";
}

function ConteudoAgendamentoPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const servicosParam = searchParams.get("servicos") ?? "";
    const reagendarParam = searchParams.get("reagendar");
    const reagendamentoSolicitado = reagendarParam !== null;
    const reagendamentoAdmin = searchParams.get("admin") === "1";
    const reagendarId = reagendarParam && Number.isInteger(Number(reagendarParam)) && Number(reagendarParam) > 0
        ? Number(reagendarParam)
        : null;
    const servicosIds = useMemo(
        () => servicosParam.split(",").map(Number).filter((id) => Number.isInteger(id) && id > 0),
        [servicosParam]
    );
    const hoje = useMemo(() => startOfToday(), []);
    const primeiraDataAtendimento = useMemo(() => {
        const data = new Date(hoje);
        if (data.getDay() === 0) data.setDate(data.getDate() + 1);
        return data;
    }, [hoje]);
    const [dataSelecionada, setDataSelecionada] = useState<Date | undefined>(primeiraDataAtendimento);
    const [horaSelecionada, setHoraSelecionada] = useState("");
    const [resumo, setResumo] = useState<ResumoAgendamento | null>(null);
    const [carregandoResumo, setCarregandoResumo] = useState(false);
    const [carregandoReagendamento, setCarregandoReagendamento] = useState(Boolean(reagendamentoSolicitado && reagendarId));
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");
    const [horariosOcupados, setHorariosOcupados] = useState<HorarioOcupado[]>([]);
    const [erroDisponibilidade, setErroDisponibilidade] = useState("");
    const [carregandoDisponibilidade, setCarregandoDisponibilidade] = useState(true);
    const resumoVisivel = resumo;
    const erroTela = erro || (reagendamentoSolicitado && !reagendarId ? "O agendamento selecionado é inválido." : "");
    const duracaoTotal = resumoVisivel?.duracaoTotal ?? 0;

    useEffect(() => {
        if (!reagendarId) return;

        const controller = new AbortController();

        async function carregarAgendamentoExistente() {
            setCarregandoReagendamento(true);
            setErro("");
            try {
                const resposta = await fetch(getApiUrl() + (reagendamentoAdmin ? "/api/admin/agendamentos/" : "/api/agendamentos/meus/") + reagendarId, {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!resposta.ok) {
                    const detalhe = await resposta.json().catch(() => null) as { message?: string; detail?: string } | null;
                    throw new Error(detalhe?.message ?? detalhe?.detail ?? "Não foi possível carregar este agendamento.");
                }
                const dados: AgendamentoExistente = await resposta.json();
                setResumo({
                    servicos: dados.servicos,
                    duracaoTotal: dados.duracaoMinutos,
                    precoTotal: Number(dados.precoTotal),
                });
                setDataSelecionada(dataLocal(dados.data));
                setHoraSelecionada(dados.hora.slice(0, 5));
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao carregar o agendamento.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregandoReagendamento(false);
            }
        }

        void carregarAgendamentoExistente();
        return () => controller.abort();
    }, [reagendamentoSolicitado, reagendamentoAdmin, reagendarId]);

    useEffect(() => {
        if (reagendamentoSolicitado || servicosIds.length === 0) return;

        const controller = new AbortController();
        async function buscarResumo() {
            setCarregandoResumo(true);
            setErro("");
            try {
                const response = await fetch(getApiUrl() + "/api/agendamentos/resumo", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ servicosIds }),
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error("Não foi possível carregar os serviços selecionados.");
                const dados = await response.json();
                setResumo({
                    servicos: dados.servicos ?? [],
                    duracaoTotal: dados.duracaoTotal ?? 0,
                    precoTotal: Number(dados.precoTotal ?? 0),
                });
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error ? error.message : "Erro ao consultar os serviços.");
                }
            } finally {
                if (!controller.signal.aborted) setCarregandoResumo(false);
            }
        }

        void buscarResumo();
        return () => controller.abort();
    }, [reagendamentoSolicitado, servicosParam, servicosIds]);

    useEffect(() => {
        if (!dataSelecionada) return;

        const controller = new AbortController();
        async function buscarDisponibilidade() {
            setCarregandoDisponibilidade(true);
            setErroDisponibilidade("");
            const parametros = new URLSearchParams({ data: format(dataSelecionada!, "yyyy-MM-dd") });
            if (reagendarId) parametros.set("ignorarId", String(reagendarId));
            try {
                const response = await fetch(getApiUrl() + "/api/agendamentos/disponibilidade?" + parametros.toString(), {
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error("Não foi possível consultar os horários.");
                const dados: HorarioOcupado[] = await response.json();
                setHorariosOcupados(dados);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setErroDisponibilidade(error instanceof Error ? error.message : "Erro ao consultar horários.");
                    setHorariosOcupados([]);
                }
            }
            if (!controller.signal.aborted) setCarregandoDisponibilidade(false);
        }

        void buscarDisponibilidade();
        return () => controller.abort();
    }, [dataSelecionada, reagendarId]);

    const horarios = useMemo(() => {
        if (duracaoTotal <= 0 || erroDisponibilidade || carregandoDisponibilidade) return [];
        const ultimoInicio = 18 * 60 - duracaoTotal;
        const agora = new Date();
        return Array.from({ length: Math.max(0, Math.floor((ultimoInicio - 9 * 60) / 30) + 1) }, (_, index) => {
            const minutos = 9 * 60 + index * 30;
            return String(Math.floor(minutos / 60)).padStart(2, "0") + ":" + String(minutos % 60).padStart(2, "0");
        }).filter((hora) => {
            if (!dataSelecionada || !isSameDay(dataSelecionada, agora)) return true;
            const [horas, minutos] = hora.split(":").map(Number);
            return horas * 60 + minutos > agora.getHours() * 60 + agora.getMinutes();
        });
    }, [dataSelecionada, duracaoTotal, erroDisponibilidade, carregandoDisponibilidade]);

    const horariosManha = horarios.filter((hora) => Number(hora.slice(0, 2)) < 12);
    const horariosTarde = horarios.filter((hora) => Number(hora.slice(0, 2)) >= 12);
    const carregando = carregandoResumo || carregandoReagendamento;

    async function handleConfirmar() {
        if (!dataSelecionada || !horaSelecionada || !resumoVisivel?.servicos.length || horarioEstaOcupado(horaSelecionada, duracaoTotal, horariosOcupados)) {
            setErro("Escolha uma data e um horário disponível.");
            return;
        }

        const usuarioId = Number(localStorage.getItem("usuarioId"));
        if (!reagendamentoSolicitado && (!Number.isInteger(usuarioId) || usuarioId <= 0)) {
            setErro("Faça login novamente para confirmar o agendamento.");
            return;
        }

        setEnviando(true);
        setErro("");
        try {
            const reagendarUrl = getApiUrl() + "/api/agendamentos/" + reagendarId + "/data";
            const criarUrl = getApiUrl() + "/api/agendamentos";
            const response = await fetch(reagendamentoSolicitado ? reagendarUrl : criarUrl, {
                method: reagendamentoSolicitado ? "PATCH" : "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(reagendamentoSolicitado
                    ? { data: format(dataSelecionada, "yyyy-MM-dd"), hora: horaSelecionada }
                    : {
                        usuarioId,
                        data: format(dataSelecionada, "yyyy-MM-dd"),
                        hora: horaSelecionada,
                        servicosIds,
                    }),
            });
            if (!response.ok) {
                const body = await response.json().catch(() => null);
                throw new Error(body?.message ?? body?.detail ?? "Não foi possível concluir a solicitação.");
            }
            if (reagendamentoSolicitado) {
                router.push(reagendamentoAdmin ? "/admin/clientes?reagendado=" + Date.now() : "/meus-agendamentos?reagendado=" + Date.now());
            } else {
                router.push("/meus-agendamentos");
            }
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Erro ao conectar com o servidor.");
        } finally {
            setEnviando(false);
        }
    }

    const podeConfirmar = !enviando && !carregando && Boolean(resumoVisivel?.servicos.length) &&
        Boolean(dataSelecionada) && Boolean(horaSelecionada) && !erroDisponibilidade && !carregandoDisponibilidade && !horarioEstaOcupado(horaSelecionada, duracaoTotal, horariosOcupados);

    return (
        <div className="min-h-screen bg-[#FAF7F2] p-4 text-[#2C2420] md:p-8">
            <div className="mx-auto max-w-5xl space-y-6">
                <header className="rounded-2xl border border-[#E5DED8] bg-[#EFE3A8] p-6 md:p-8">
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#7A716B]">Agenda online</span>
                    <h1 className="mt-1 font-serif text-3xl font-bold">
                        {reagendamentoSolicitado ? "Reagende o seu horário" : "Agende seu horário"}
                    </h1>
                    <p className="mt-1 text-sm text-[#5C534E]">
                        {reagendamentoSolicitado
                            ? "Escolha uma nova data e um horário para os serviços já reservados."
                            : "Escolha a data e informe o horário desejado para os seus serviços."}
                    </p>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <section className="rounded-2xl border border-[#E5DED8] bg-white p-5 md:p-6">
                        <h2 className="text-lg font-bold">Escolha uma data</h2>
                        <p className="mt-1 text-sm text-[#7A716B]">As datas anteriores a hoje não podem ser selecionadas.</p>
                        <div className="mt-4 flex justify-center overflow-x-auto rounded-xl border border-[#F0EAE3]">
                            <DatePicker
                                mode="single"
                                locale={ptBR}
                                selected={dataSelecionada}
                                onSelect={(date) => { setDataSelecionada(date); setHoraSelecionada(""); setHorariosOcupados([]); setErro(""); }}
                                disabled={[{ before: hoje }, { dayOfWeek: [0] }]}
                                className="[--cell-size:2.5rem]"
                            />
                        </div>
                        {erroDisponibilidade && <p role="alert" className="mt-3 text-sm text-red-600">{erroDisponibilidade}</p>}
                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#625A54]" aria-label="Legenda dos horários">
                            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm border border-[#E5DED8] bg-white" />Disponível</span>
                            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm border border-[#E5B9B2] bg-[#FBE9E6]" />Ocupado</span>
                        </div>
                        <div className="mt-6 space-y-5">
                            <div>
                                <h3 className="text-sm font-semibold">Horários da manhã</h3>
                                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                                    {horariosManha.map((hora) => (
                                        <button key={hora} type="button" disabled={carregandoDisponibilidade || Boolean(erroDisponibilidade) || horarioEstaOcupado(hora, duracaoTotal, horariosOcupados)} onClick={() => { if (!horarioEstaOcupado(hora, duracaoTotal, horariosOcupados)) setHoraSelecionada(hora); }} aria-pressed={horaSelecionada === hora} className={horarioEstaOcupado(hora, duracaoTotal, horariosOcupados) ? "flex flex-col items-center rounded-lg border border-[#E5B9B2] bg-[#FBE9E6] px-3 py-2 text-sm text-[#9A4F46] cursor-not-allowed" : horaSelecionada === hora ? "rounded-lg border border-[#B49E32] bg-[#E6D46A] px-3 py-2 text-sm font-semibold" : "rounded-lg border border-[#E5DED8] px-3 py-2 text-sm transition hover:border-[#D4C05A] hover:bg-[#FAF4D6]"}>
                                            <span>{hora}</span>
                                            {horarioEstaOcupado(hora, duracaoTotal, horariosOcupados) && <span className="text-[10px] font-bold uppercase tracking-wide">Ocupado</span>}
                                        </button>
                                    ))}
                                    {horariosManha.length === 0 && <p className="col-span-full text-sm text-[#7A716B]">{carregandoDisponibilidade ? "Consultando horários..." : "Sem horários disponíveis."}</p>}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">Horários da tarde</h3>
                                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                                    {horariosTarde.map((hora) => (
                                        <button key={hora} type="button" disabled={carregandoDisponibilidade || Boolean(erroDisponibilidade) || horarioEstaOcupado(hora, duracaoTotal, horariosOcupados)} onClick={() => { if (!horarioEstaOcupado(hora, duracaoTotal, horariosOcupados)) setHoraSelecionada(hora); }} aria-pressed={horaSelecionada === hora} className={horarioEstaOcupado(hora, duracaoTotal, horariosOcupados) ? "flex flex-col items-center rounded-lg border border-[#E5B9B2] bg-[#FBE9E6] px-3 py-2 text-sm text-[#9A4F46] cursor-not-allowed" : horaSelecionada === hora ? "rounded-lg border border-[#B49E32] bg-[#E6D46A] px-3 py-2 text-sm font-semibold" : "rounded-lg border border-[#E5DED8] px-3 py-2 text-sm transition hover:border-[#D4C05A] hover:bg-[#FAF4D6]"}>
                                            <span>{hora}</span>
                                            {horarioEstaOcupado(hora, duracaoTotal, horariosOcupados) && <span className="text-[10px] font-bold uppercase tracking-wide">Ocupado</span>}
                                        </button>
                                    ))}
                                    {horariosTarde.length === 0 && <p className="col-span-full text-sm text-[#7A716B]">{carregandoDisponibilidade ? "Consultando horários..." : "Sem horários disponíveis."}</p>}
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 text-xs text-[#7A716B]">Intervalos de 30 minutos; o último horário considera a duração total dos serviços até as 18h.</p>
                    </section>

                    <aside className="rounded-2xl border border-[#E5DED8] bg-white p-6 lg:sticky lg:top-6">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A716B]">
                                {reagendamentoSolicitado ? "Serviços reservados" : "Seu agendamento"}
                            </span>
                            {!reagendamentoSolicitado && (
                                <Link href={servicosParam ? "/servicos?selecionados=" + servicosParam : "/servicos"} className="text-xs font-semibold text-[#7A716B] underline hover:text-[#2C2420]">
                                    Alterar serviços
                                </Link>
                            )}
                        </div>
                        <h2 className="mb-4 mt-1 text-xl font-bold">
                            {reagendamentoSolicitado ? "Confira o novo horário" : "Confira sua seleção"}
                        </h2>
                        <div className="mb-4 space-y-2 rounded-xl bg-[#FAF4D6] p-3.5 text-sm">
                            <p className="flex items-center gap-2 font-semibold">
                                <CalendarDays className="h-4 w-4 shrink-0 text-[#7A716B]" />
                                {dataSelecionada ? format(dataSelecionada, "dd/MM/yyyy") : "Escolha uma data"}
                            </p>
                            <p className="flex items-center gap-2 text-xs text-[#5C534E]">
                                <Clock className="h-4 w-4 shrink-0 text-[#7A716B]" />
                                {horaSelecionada || "--:--"} · {formatarDuracao(resumoVisivel?.duracaoTotal ?? 0)}
                            </p>
                        </div>
                        <div className="mb-4 space-y-2 border-b border-[#E5DED8] pb-4 text-sm">
                            {carregando ? <p className="text-xs text-[#7A716B]">Carregando serviços do agendamento...</p> : resumoVisivel?.servicos.length ? resumoVisivel.servicos.map((servico) => (
                                <div key={servico.id} className="flex justify-between gap-3">
                                    <span>{servico.nome}</span>
                                    <span className="font-medium">R$ {Number(servico.preco).toFixed(2).replace(".", ",")}</span>
                                </div>
                            )) : (
                                <div className="space-y-2">
                                    <p className="text-xs text-[#7A716B]">Nenhum serviço selecionado.</p>
                                    {!reagendamentoSolicitado && <Link href="/servicos" className="inline-block rounded-lg bg-[#EFE3A8] px-3 py-1.5 text-xs font-bold">Escolher serviços</Link>}
                                </div>
                            )}
                        </div>
                        <div className="mb-5 flex items-baseline justify-between">
                            <span className="text-sm text-[#7A716B]">Total estimado</span>
                            <span className="text-2xl font-bold">R$ {(resumoVisivel?.precoTotal ?? 0).toFixed(2).replace(".", ",")}</span>
                        </div>
                        {erroTela && <p role="alert" className="mb-3 text-xs font-medium text-red-600">{erroTela}</p>}
                        <button
                            type="button"
                            disabled={!podeConfirmar}
                            onClick={handleConfirmar}
                            className="w-full rounded-xl bg-[#E6D46A] px-4 py-3 font-bold text-[#2C2420] transition hover:bg-[#D4C05A] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {enviando
                                ? (reagendamentoSolicitado ? "Salvando reagendamento..." : "Confirmando...")
                                : (reagendamentoSolicitado ? "Confirmar reagendamento" : "Confirmar agendamento")}
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    );
}

export default function AgendamentoPage() {
    return <Suspense fallback={<p className="p-8 text-[#7A716B]">Carregando...</p>}><ConteudoAgendamentoPage /></Suspense>;
}