"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type * as React from "react";
import { autenticarAdmin, autenticarUsuario } from "@/services/authService";

type TipoAcesso = "cliente" | "admin";

export default function LoginPage() {
    const router = useRouter();
    const [tipoAcesso, setTipoAcesso] = useState<TipoAcesso>("cliente");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");
        setEnviando(true);

        try {
            if (tipoAcesso === "admin") {
                await autenticarAdmin(email, senha);
                router.push("/admin");
            } else {
                const usuario: unknown = await autenticarUsuario(email, senha);
                if (typeof usuario === "object" && usuario !== null && "id" in usuario && typeof usuario.id === "number") {
                    localStorage.setItem("usuarioId", String(usuario.id));
                }
                router.push("/servicos");
            }
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Não foi possível fazer login.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
            <section className="flex flex-col justify-center items-center px-6 py-12 bg-[#FAF5F2]">
                <form
                    className="flex flex-col gap-7 w-full max-w-md"
                    onSubmit={handleSubmit}
                >
                    <div className="text-center">
                        <h1 className="text-3xl font-bold text-[#2C2420]">
                            {tipoAcesso === "cliente" ? "Login de Cliente" : "Login de Administrador"}
                        </h1>
                    </div>

                    <div className="grid grid-cols-2 rounded-full border border-[#D8CFC7] p-1">
                        <button
                            type="button"
                            onClick={() => { setTipoAcesso("cliente"); setErro(""); }}
                            aria-pressed={tipoAcesso === "cliente"}
                            className={`rounded-full px-4 py-2 font-medium transition-colors ${tipoAcesso === "cliente" ? "bg-[#DEC859] text-[#2C2420]" : "text-[#7A716B] hover:bg-[#F0E8E2]"}`}
                        >
                            Cliente
                        </button>
                        <button
                            type="button"
                            onClick={() => { setTipoAcesso("admin"); setErro(""); }}
                            aria-pressed={tipoAcesso === "admin"}
                            className={`rounded-full px-4 py-2 font-medium transition-colors ${tipoAcesso === "admin" ? "bg-[#DEC859] text-[#2C2420]" : "text-[#7A716B] hover:bg-[#F0E8E2]"}`}
                        >
                            Administrador
                        </button>
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="email" className="mb-2 text-sm text-[#2C2420]">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Digite seu email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="senha" className="mb-2 text-sm text-[#2C2420]">Senha</label>
                        <input
                            id="senha"
                            name="password"
                            type="password"
                            placeholder="Digite sua senha"
                            value={senha}
                            onChange={(event) => setSenha(event.target.value)}
                            required
                            className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={enviando}
                        className="rounded-full bg-[#DEC859] px-6 py-3 font-medium text-[#2C2420] hover:bg-[#C9B447]"
                    >
                        {enviando ? "Entrando..." : "Entrar"}
                    </button>

                    {erro && <p role="alert" className="text-center text-red-600">{erro}</p>}

                    {tipoAcesso === "cliente" && (
                        <p className="text-center text-[#7A716B]">
                            Ainda não tem conta?{" "}
                            <Link href="/cadastro" className="font-medium text-[#2C2420] underline">
                                Cadastre-se
                            </Link>
                        </p>
                    )}
                </form>
            </section>

            <section className="hidden lg:flex flex-col justify-center items-center bg-[#DEC859] p-12">
                <div className="hidden lg:flex flex-col justify-center items-center bg-[#DEC859] text-[#2C2420] p-12 text-center">
                    <img
                        src="/cabeleleila-imagem2.png"
                        alt="Cabeleleila Leila"
                        className="w-80 mb-8"
                    />
                        <p className="max-w-md text-lg leading-relaxed">
                        Entre para agendar seu horário online no Cabeleleila Leila e venha para o nosso Salão de Beleiza.
                        </p>
                </div>
            </section>
        </main>
    );
}
