const api = "/usuarios"; // 👈 importante: sem localhost

async function criarUsuario() {
    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;

    await fetch(api, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ nome, email })
    });

    listarUsuarios();
}

async function listarUsuarios() {
    const res = await fetch(api);
    const usuarios = await res.json();

    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    usuarios.forEach(u => {
        const li = document.createElement("li");
        li.innerText = `${u.nome} - ${u.email}`;
        lista.appendChild(li);
    });
}

listarUsuarios();