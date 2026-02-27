"use client";

import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // senha digitada na tela
  const [passwordInput, setPasswordInput] = useState("");
  // senha “liberada” para usar a API
  const [password, setPassword] = useState("");

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/luna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          password,
        }),
      });

      if (res.status === 401) {
        setPassword("");
        setPasswordInput("");
        alert("Senha incorreta");
        return;
      }

      const data = await res.json();

      const lunaMessage = {
        role: "assistant",
        content: data.reply || "Luna: resposta vazia (algo deu errado).",
        model: data.model || null,
      };

      setMessages((prev) => [...prev, lunaMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Luna: opa, houve um erro ao processar sua mensagem.",
          model: null,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  // 🔐 Tela de senha
  if (!password) {
    return (
      <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-800 rounded-2xl shadow-lg border border-slate-700 p-5">
          <h1 className="text-lg font-semibold mb-2">🌙 Luna – Privada</h1>
          <p className="text-xs text-slate-400 mb-3">
            Digite a senha para acessar.
          </p>

          <input
            type="password"
            className="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
            placeholder="Senha"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
          />

          <button
            className="mt-3 w-full bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium"
            onClick={() => setPassword(passwordInput)}
            disabled={!passwordInput.trim()}
          >
            Entrar
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-800 rounded-2xl shadow-lg flex flex-col overflow-hidden border border-slate-700">
        <header className="px-4 py-3 border-b border-slate-700">
          <h1 className="text-lg font-semibold">🌙 Luna – Chat Inteligente</h1>
          <p className="text-xs text-slate-400">
            A Luna escolhe automaticamente o melhor modelo para cada mensagem.
          </p>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {messages.length === 0 && (
            <p className="text-xs text-slate-500">
              Comece a falar com a Luna digitando uma mensagem abaixo.
            </p>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-100"
                }`}
              >
                <span className="block text-[10px] uppercase tracking-wide opacity-70 mb-0.5">
                  {msg.role === "user" ? "Você" : "Luna"}
                </span>
                <div>{msg.content}</div>

                {msg.role === "assistant" && msg.model && (
                  <span className="block text-[9px] mt-1 opacity-60">
                    Modelo usado: <strong>{msg.model}</strong>
                  </span>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <p className="text-xs text-slate-400 italic">Luna está pensando...</p>
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="border-t border-slate-700 px-3 py-2 flex gap-2"
        >
          <input
            type="text"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
            placeholder="Digite uma mensagem para a Luna..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl text-sm font-medium"
          >
            Enviar
          </button>
        </form>
      </div>
    </main>
  );
}