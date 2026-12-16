"use client";
import { useState } from "react";
import type * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cadastrarUsuario } from "@/services/authService";


export default function CadastroForm() {
    const router = useRouter();
    const [nome, setNome] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const senhasIguais = senha === confirmarSenha && senha !== "";

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");

        if (!senhasIguais) {
            setErro("As senhas não coincidem.");
            return;
        }

        setEnviando(true);
        try {
            await cadastrarUsuario({ nome, email, senha, telefone });
            router.replace("/login");
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Não foi possível realizar o cadastro.");
        } finally {
            setEnviando(false);
        }
    }


    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
            <div className="flex flex-col justify-center items-center px-6 py-12 bg-[#FAF5F2]">
                <form className="flex flex-col gap-7 w-full max-w-md" onSubmit={handleSubmit}>
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Criar Conta</h1>
                </div>
                <div className="flex flex-col">
    <input
        id="nome"
        name="nome"
        type="text"
        placeholder="Digite seu nome"
        required
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
    />
</div>

                <div className="flex flex-col">
                    <input
                        id="telefone"
                        name="telefone"
                        type="tel"
                        placeholder="Digite seu telefone"
                        required
                        value={telefone}
                        onChange={(e) => setTelefone(e.target.value)}
                        className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                    />
                </div>

                <div className="flex flex-col">
                    <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Digite seu email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                    />
                </div>

                <div className="flex flex-col">
                    <input
                        id="senha"
                        name="senha"
                        type="password"
                        placeholder="Digite sua senha"
                        required
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                    />
                </div>

                <div className="flex flex-col">
                    <input
                        id="confirmar-senha"
                        name="confirmarSenha"
                        type="password"
                        placeholder="Confirme sua senha"
                        required
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        className="w-full border-0 border-b border-[#D8CFC7] bg-transparent py-3 !text-lg placeholder:!text-lg text-[#2C2420] placeholder-[#7A716B] focus:border-[#C9B447] focus:outline-none"
                    />
                </div>

                        {erro && <p role="alert" className="text-center text-red-600">{erro}</p>}

                        <button
                            type="submit"
                            disabled={enviando}
                            className="rounded-full bg-[#DEC859] px-6 py-3 font-medium text-[#2C2420] hover:bg-[#C9B447]"
                        >
                            {enviando ? "Cadastrando..." : "Cadastrar"}
                        </button>

                        <p className="text-center text-[#7A716B]">
                            Já tem conta?{" "}
                            <Link href="/login" className="font-medium text-[#2C2420] underline">
                                Faça login
                            </Link>
                        </p>

            </form>
            </div>
                <div className="hidden lg:flex flex-col justify-center items-center bg-[#DEC859] text-[#2C2420] p-12 text-center">
                    <img
                        src="/cabeleleila-imagem2.png"
                        alt="Cabeleleila Leila"
                        className="w-80 mb-8"
                    />
                        <p className="max-w-md text-lg leading-relaxed">
                        Cadastre-se para agendar seu horário online no Cabeleleila Leila e venha para o nosso Salão de Beleiza.
                        </p>
                </div>
        </main>
    );
}



