"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { encerrarSessao } from "@/services/authService";

export default function ClienteLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const novoAgendamentoAtivo = pathname === "/servicos" || pathname === "/agendamento";

    async function sair() {
        window.dispatchEvent(new Event("cabeleleila:logout"));
        localStorage.removeItem("usuarioId");
        try {
            await encerrarSessao();
        } catch {
            // A limpeza local continua mesmo se o servidor estiver indisponível.
        } finally {
            router.replace("/login");
        }
    }

    return (
        <div className="min-h-screen flex">
            <aside className="w-64 bg-[#E6D46A] border-r border-[#E5DED8] p-5">

                <div className="flex items-center gap-3">
                <div className="rounded-lg p-3">
                    <img src="/cabeleleila-imagem2.png" alt="Cabeleleila Leila"  className="h-20 w-20 rounded object-cover" />
                </div>

                    <div>
                    <h1 className="font-semibold text-[#2C2420]">
                        Cabeleleila Leila
                    </h1>

                    <p className="text-xs tracking-widest text-[#000]">
                        SALÃO DE BELEIZA
                    </p>
                    </div>
                </div>

                <div className="mt-8">

    <p className="text-xs font-semibold tracking-wider text-[#000] mb-3">
        ÁREA DO CLIENTE
    </p>

    <nav className="flex flex-col gap-2">

        <Link
        href="/servicos"
        aria-current={novoAgendamentoAtivo ? "page" : undefined}
        className={`block rounded-lg px-3 py-2 text-[#000] hover:bg-[#D4C05A] ${novoAgendamentoAtivo ? "bg-[#D4C05A] font-semibold" : ""}`}
        >
            Novo agendamento
        </Link>

        <Link
            href="/meus-agendamentos"
            aria-current={pathname === "/meus-agendamentos" ? "page" : undefined}
            className={`block rounded-lg px-3 py-2 text-[#000] hover:bg-[#D4C05A] ${pathname === "/meus-agendamentos" ? "bg-[#D4C05A] font-semibold" : ""}`}
        >
            Meus agendamentos
        </Link>

        <Link
            href="/historico"
            aria-current={pathname === "/historico" ? "page" : undefined}
            className={`block rounded-lg px-3 py-2 text-[#000] hover:bg-[#D4C05A] ${pathname === "/historico" ? "bg-[#D4C05A] font-semibold" : ""}`}
        >
            Histórico
            </Link>

        <button
            type="button"
            onClick={sair}
            className="mt-4 rounded-lg border-t border-[#D4C05A] px-3 py-3 text-left text-[#2C2420] hover:bg-[#D4C05A]"
        >
            Sair
        </button>

            </nav>

                </div>

            </aside>

            <div className="flex-1">
                <header>
                    {/* Cabeçalho */}
                </header>

                <main>
                    {children}
                </main>
            </div>
        </div>
    );
}
