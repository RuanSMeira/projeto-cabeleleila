type DadosCadastro = {
    nome: string;
    email: string;
    senha: string;
    telefone: string;
};

type DadosLogin = {
    email: string;
    password: string;
};

import { getApiUrl } from "@/services/api";

async function enviarRequisicao(endpoint: string, dados: DadosCadastro | DadosLogin) {
    let resposta: Response;

    try {
        resposta = await fetch(`${getApiUrl()}/api/users${endpoint}`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados),
        });
    } catch {
        throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
    }

    const resultado: unknown = await resposta.json().catch(() => null);

    if (!resposta.ok) {
        const corpoErro = typeof resultado === "object" && resultado !== null
            ? resultado as Record<string, unknown>
            : null;
        const mensagem =
            (typeof corpoErro?.message === "string" && corpoErro.message) ||
            (typeof corpoErro?.detail === "string" && corpoErro.detail) ||
            "Não foi possível concluir a solicitação. Confira os dados e tente novamente.";

        throw new Error(mensagem);
    }

    return resultado;
}

export function cadastrarUsuario(dados: DadosCadastro) {
    return enviarRequisicao("/cadastro", dados);
}

export function autenticarUsuario(email: string, password: string) {
    return enviarRequisicao("/login", { email, password });
}

export function autenticarAdmin(email: string, password: string) {
    return enviarRequisicao("/admin/login", { email, password });
}

export async function encerrarSessao() {
    const resposta = await fetch(getApiUrl() + "/api/users/logout", {
        method: "POST",
        credentials: "include",
    });
    if (!resposta.ok && resposta.status !== 401) {
        throw new Error("Não foi possível encerrar a sessão no servidor.");
    }
}
