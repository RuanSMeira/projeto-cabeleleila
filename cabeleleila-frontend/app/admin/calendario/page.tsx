import Link from "next/link";

export default function CalendarioAdminPage() {
    return (
        <main className="min-h-screen bg-[#FAF7F2] p-6 text-[#2C2420] sm:p-10">
            <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
                <p className="text-sm font-medium text-[#857A6D]">PAINEL ADMINISTRATIVO</p>
                <h1 className="mt-2 text-3xl font-bold">Calendário</h1>
                <p className="mt-3 text-[#7A716B]">A tela do calendário será conectada quando os endpoints de agendamento estiverem disponíveis.</p>
                <Link href="/admin" className="mt-6 inline-block rounded-full bg-[#DEC859] px-5 py-3 text-sm font-semibold hover:bg-[#C9B447]">
                    Voltar ao painel
                </Link>
            </div>
        </main>
    );
}
