const api = "/usuarios";
const alertEl = document.getElementById("alert");
const nomeInput = document.getElementById("nome");
const emailInput = document.getElementById("email");
const buscaInput = document.getElementById("busca");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");

let editUserId = null;
let usuariosCache = [];

function exibirAlerta(mensagem, tipo = "success") {
    alertEl.textContent = mensagem;
    alertEl.className = `alert show ${tipo === "error" ? "error" : ""}`;

    if (alertEl.dismissTimer) {
        clearTimeout(alertEl.dismissTimer);
    }

    alertEl.dismissTimer = setTimeout(() => {
        alertEl.className = "alert hidden";
    }, 2500);
}

function validarCampos(nome, email) {
    if (!nome.trim() || !email.trim()) {
        exibirAlerta("Preencha nome e email antes de salvar", "error");
        return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        exibirAlerta("Email inválido. Use um endereço válido.", "error");
        return false;
    }

    return true;
}

function resetForm() {
    editUserId = null;
    nomeInput.value = "";
    emailInput.value = "";
    btnSalvar.textContent = "Criar Usuário";
    btnCancelar.classList.add("hidden");
}

async function salvarUsuario() {
    const nome = nomeInput.value;
    const email = emailInput.value;

    if (!validarCampos(nome, email)) return;

    const payload = { nome: nome.trim(), email: email.trim() };

    try {
        const method = editUserId ? "PUT" : "POST";
        const url = editUserId ? `${api}/${editUserId}` : api;

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(errText || `Erro ${res.status}`);
        }

        const msg = editUserId ? "Usuário atualizado com sucesso!" : "Usuário criado com sucesso!";
        exibirAlerta(msg);

        resetForm();
        await listarUsuarios();
    } catch (err) {
        console.error(err);
        exibirAlerta(err.message.includes("Email") ? err.message : "Não foi possível salvar o usuário.", "error");
    }
}

async function deletarUsuario(id) {
    if (!confirm("Deseja realmente excluir este usuário?")) return;

    try {
        const res = await fetch(`${api}/${id}`, { method: "DELETE" });

        if (!res.ok) {
            throw new Error(`Falha ao deletar: ${res.status}`);
        }

        exibirAlerta("Usuário excluído com sucesso!");
        if (editUserId === id) {
            resetForm();
        }
        await listarUsuarios();
    } catch (err) {
        console.error(err);
        exibirAlerta("Erro ao deletar usuário.", "error");
    }
}

function editarUsuario(id, nome, email) {
    editUserId = id;
    nomeInput.value = nome;
    emailInput.value = email;
    btnSalvar.textContent = "Salvar Alterações";
    btnCancelar.classList.remove("hidden");
}

function renderUsuarios(usuarios) {
    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    if (!Array.isArray(usuarios) || usuarios.length === 0) {
        const vazio = document.createElement("li");
        vazio.textContent = buscaInput.value.trim()
            ? "Nenhum usuário corresponde à busca."
            : "Nenhum usuário cadastrado ainda.";
        vazio.style.fontStyle = "italic";
        vazio.style.color = "var(--muted)";
        lista.appendChild(vazio);
        return;
    }

    usuarios.forEach((u) => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        const nomeEl = document.createElement("strong");
        nomeEl.textContent = u.nome;
        const emailEl = document.createElement("span");
        emailEl.textContent = u.email;
        info.appendChild(nomeEl);
        info.appendChild(emailEl);

        const action = document.createElement("div");
        action.className = "action-buttons";

        const btnEdit = document.createElement("button");
        btnEdit.className = "edit";
        btnEdit.type = "button";
        btnEdit.textContent = "Editar";
        btnEdit.addEventListener("click", () => editarUsuario(u.id, u.nome, u.email));

        const btnDelete = document.createElement("button");
        btnDelete.className = "delete";
        btnDelete.type = "button";
        btnDelete.textContent = "Excluir";
        btnDelete.addEventListener("click", () => deletarUsuario(u.id));

        action.appendChild(btnEdit);
        action.appendChild(btnDelete);

        li.appendChild(info);
        li.appendChild(action);
        lista.appendChild(li);
    });
}

function filtrarUsuarios() {
    const termo = buscaInput.value.trim().toLowerCase();
    const filtrados = usuariosCache.filter((u) => {
        return (
            u.nome.toLowerCase().includes(termo) ||
            u.email.toLowerCase().includes(termo)
        );
    });
    renderUsuarios(filtrados);
}

async function listarUsuarios() {
    try {
        const res = await fetch(api);

        if (!res.ok) {
            throw new Error(`Erro ao listar: ${res.status}`);
        }

        const usuarios = await res.json();
        usuariosCache = usuarios;
        filtrarUsuarios();
    } catch (err) {
        console.error(err);
        exibirAlerta("Falha ao carregar lista de usuários.", "error");
    }
}

btnSalvar.addEventListener("click", salvarUsuario);
btnCancelar.addEventListener("click", resetForm);

window.editarUsuario = editarUsuario;
window.deletarUsuario = deletarUsuario;

// Dark Mode Toggle
const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

function setTheme(isDark) {
    if (isDark) {
        body.classList.add("dark");
        themeToggle.textContent = "☀️";
        localStorage.setItem("theme", "dark");
    } else {
        body.classList.remove("dark");
        themeToggle.textContent = "🌙";
        localStorage.setItem("theme", "light");
    }
}

themeToggle.addEventListener("click", () => {
    const isDark = !body.classList.contains("dark");
    setTheme(isDark);
});

buscaInput.addEventListener("input", filtrarUsuarios);

// Load saved theme
const savedTheme = localStorage.getItem("theme");
setTheme(savedTheme === "dark");

listarUsuarios();