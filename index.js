
const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Conexão com o banco de dados
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

// Rota principal
app.get("/", (req, res) => {
    res.json({
        mensagem: "API Sistema de Alunos funcionando!"
    });
});

// READ - Visualizar alunos
app.get("/alunos", async (req, res) => {
    const { data, error } = await supabase
        .from("alunos")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        return res.status(500).json({
            erro: "Erro ao buscar alunos"
        });
    }

    res.json(data);
});

// CREATE - Cadastrar aluno
app.post("/alunos", async (req, res) => {
    const { nome, matricula, curso, email } = req.body;

    if (![nome, matricula, curso, email].every(
        campo => typeof campo === "string" && campo.trim()
    )) {
        return res.status(400).json({
            erro: "Preencha todos os campos"
        });
    }

    const { data, error } = await supabase
        .from("alunos")
        .insert([{ nome, matricula, curso, email }])
        .select()
        .single();

    if (error) {
        return res.status(error.code === "23505" ? 409 : 500).json({
            erro: error.code === "23505"
                ? "Matrícula já cadastrada"
                : "Erro ao cadastrar aluno"
        });
    }

    res.status(201).json(data);
});

// UPDATE - Editar aluno
app.put("/alunos/:id", async (req, res) => {
    const { id } = req.params;
    const { nome, matricula, curso, email } = req.body;

    if (![nome, matricula, curso, email].every(
        campo => typeof campo === "string" && campo.trim()
    )) {
        return res.status(400).json({
            erro: "Preencha todos os campos"
        });
    }

    const { data, error } = await supabase
        .from("alunos")
        .update({ nome, matricula, curso, email })
        .eq("id", id)
        .select()
        .maybeSingle();

    if (error) {
        return res.status(error.code === "23505" ? 409 : 500).json({
            erro: error.code === "23505"
                ? "Matrícula já cadastrada"
                : "Erro ao editar aluno"
        });
    }

    if (!data) {
        return res.status(404).json({
            erro: "Aluno não encontrado"
        });
    }

    res.json(data);
});

// DELETE - Excluir aluno
app.delete("/alunos/:id", async (req, res) => {
    const { id } = req.params;

    const { data, error } = await supabase
        .from("alunos")
        .delete()
        .eq("id", id)
        .select()
        .maybeSingle();

    if (error) {
        return res.status(500).json({
            erro: "Erro ao excluir aluno"
        });
    }

    if (!data) {
        return res.status(404).json({
            erro: "Aluno não encontrado"
        });
    }

    res.json({
        mensagem: "Aluno excluído com sucesso!"
    });
});

// Inicialização do servidor local
const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

module.exports = app;
