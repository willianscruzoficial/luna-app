import { NextResponse } from "next/server";
import OpenAI from "openai";
import { supabase } from "@/lib/supabaseClient";

// Instância da IA (OpenAI)
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  try {
    const { message, password } = await req.json();

    // 🔐 Proteção simples (backend)
    const required = process.env.APP_PASSWORD;
    if (required && password !== required) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const user_id = "will"; // <<< usuário fixo por enquanto

    console.log("📌 userId:", user_id);

    // -----------------------------
    // 1. Buscar memórias antigas
    // -----------------------------
    const { data: oldMemories, error: fetchError } = await supabase
      .from("memories")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: true });

    if (fetchError) {
      console.error("❌ Erro ao buscar memórias:", fetchError);
    }

    // -----------------------------
    // 2. Montar contexto
    // -----------------------------
    const contextMessages = [];

    if (oldMemories && oldMemories.length > 0) {
      oldMemories.forEach((m) => {
        contextMessages.push({
          role: m.role,
          content: m.content,
        });
      });
    }

    contextMessages.push({
      role: "user",
      content: message,
    });

    // -----------------------------
    // 3. Escolher modelo
    // -----------------------------
    let selectedModel = "gpt-4.1-mini";

    if (message.length > 200) selectedModel = "gpt-4.1";
    if (message.length > 500) selectedModel = "gpt-5.1";

    console.log("🤖 Modelo escolhido:", selectedModel);

    // -----------------------------
    // 4. Enviar para a IA
    // -----------------------------
    const completion = await client.chat.completions.create({
      model: selectedModel,
      messages: contextMessages,
    });

    const reply = completion.choices[0].message.content || "Sem resposta";

    // -----------------------------
    // 5. Salvar memória do usuário
    // -----------------------------
    // -----------------------------
// 5. Salvar memória do usuário
// -----------------------------
const saveUser = await supabase.from("memories").insert({
  user_id,
  role: "user",
  content: message,
  model: "user", // ← colocar algo NÃO-NULL (qualquer string serve)
  created_at: new Date().toISOString(),
});


    // -----------------------------
    // 6. Salvar memória da IA
    // -----------------------------
    const saveAI = await supabase.from("memories").insert({
      user_id,
      role: "assistant",
      content: reply,
      model: selectedModel,
      created_at: new Date().toISOString(),
    });

    if (saveAI.error) {
      console.error("❌ Erro ao salvar memória da IA:", saveAI.error);
    }

    // -----------------------------
    // 7. Retornar resposta ao frontend
    // -----------------------------
    return NextResponse.json({
      reply,
      model: selectedModel,
    });
  } catch (err) {
    console.error("🔥 ERRO GERAL NO /api/luna:", err);
    return NextResponse.json(
      { error: "Erro interno no servidor." },
      { status: 500 }
    );
  }
}

