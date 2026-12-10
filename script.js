
// =================================
// LANCHONETE PRO
// SISTEMA DE PEDIDOS
// =================================

// CARDAPIO

const cardapio = [
    {id: 1, nome: "Hambúrguer", preco: 15},
    {id: 2, nome: "X-Burguer", preco: 18},
    {id: 3, nome: "X-Bacon", preco: 22},
    {id: 4, nome: "Batata Frita", preco: 12},
    {id: 5, nome: "Refrigerante", preco: 6},
    {id: 6, nome: "Suco", preco: 7},
    {id: 7, nome: "Pizza", preco: 35},
    {id: 8, nome: "Combo Especial", preco: 30}
];

// DADOS DO SISTEMA

let carrinho = [];

let pedidos = JSON.parse(
    localStorage.getItem("pedidos")
) || [];

// FORMATAÇÃO DE MOEDA

function moeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// NAVEGAÇÃO

function mostrarAba(nome) {

    document.querySelectorAll(".aba").forEach(aba => {
        aba.classList.remove("ativa");
    });

    document.getElementById(nome).classList.add("ativa");

    atualizarSistema();
}

// MOSTRAR PRODUTOS

function mostrarProdutos() {

    const area = document.getElementById("produtos");

    area.innerHTML = "";

    cardapio.forEach(produto => {

        area.innerHTML += `
            <div class="produto">

                <h3>${produto.nome}</h3>

                <p>${moeda(produto.preco)}</p>

                <button onclick="adicionarCarrinho(${produto.id})">
                    Adicionar +
                </button>

            </div>
        `;
    });

    document.getElementById("listaCardapio").innerHTML =
        cardapio.map(produto => `
            <div class="carrinho-item">
                <strong>${produto.nome}</strong>
                <p>${moeda(produto.preco)}</p>
            </div>
        `).join("");
}

// ADICIONAR AO CARRINHO

function adicionarCarrinho(id) {

    const produto = cardapio.find(p => p.id === id);

    const item = carrinho.find(p => p.id === id);

    if (item) {
        item.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    mostrarCarrinho();
}

// MOSTRAR CARRINHO

function mostrarCarrinho() {

    const area = document.getElementById("carrinho");

    area.innerHTML = "";

    carrinho.forEach(item => {

        area.innerHTML += `
            <div class="carrinho-item">

                <strong>${item.nome}</strong>

                <p>${moeda(item.preco)}</p>

                <button onclick="alterarQuantidade(${item.id}, -1)">
                    -
                </button>

                ${item.quantidade}

                <button onclick="alterarQuantidade(${item.id}, 1)">
                    +
                </button>

                <button onclick="removerItem(${item.id})">
                    Remover
                </button>

            </div>
        `;
    });

    const total = carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
    );

    document.getElementById("valorTotal").innerText =
        "Total: " + moeda(total);
}

// ALTERAR QUANTIDADE

function alterarQuantidade(id, valor) {

    const item = carrinho.find(p => p.id === id);

    if (!item) return;

    item.quantidade += valor;

    if (item.quantidade <= 0) {
        removerItem(id);
        return;
    }

    mostrarCarrinho();
}

// REMOVER ITEM

function removerItem(id) {

    carrinho = carrinho.filter(p => p.id !== id);

    mostrarCarrinho();
}

// FINALIZAR PEDIDO

function finalizarPedido() {

    const cliente = document.getElementById("cliente").value.trim();

    const pagamento = document.getElementById("pagamento").value;

    if (!cliente) {
        alert("Informe o nome do cliente!");
        return;
    }

    if (carrinho.length === 0) {
        alert("Adicione produtos ao carrinho!");
        return;
    }

    const total = carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
    );

    const pedido = {

        numero: Date.now(),

        cliente: cliente,

        produtos: carrinho.map(item => ({...item})),

        total: total,

        pagamento: pagamento,

        status: "Recebido",

        data: new Date().toLocaleString("pt-BR")

    };

    pedidos.push(pedido);

    salvarDados();

    alert("Pedido registrado com sucesso!");

    carrinho = [];

    document.getElementById("cliente").value = "";

    mostrarCarrinho();

    atualizarSistema();
}

// SALVAR DADOS

function salvarDados() {

    localStorage.setItem(
        "pedidos",
        JSON.stringify(pedidos)
    );
}

// MOSTRAR PEDIDOS

function mostrarPedidos() {

    const area = document.getElementById("listaPedidos");

    area.innerHTML = "";

    if (pedidos.length === 0) {
        area.innerHTML = "<p>Nenhum pedido registrado.</p>";
        return;
    }

    [...pedidos].reverse().forEach(pedido => {

        const produtos = pedido.produtos.map(item =>
            `${item.nome} (${item.quantidade}x)`
        ).join(", ");

        area.innerHTML += `
            <div class="pedido">

                <h3>Pedido #${pedido.numero}</h3>

                <p>Cliente: ${pedido.cliente}</p>

                <p>Produtos: ${produtos}</p>

                <p>Pagamento: ${pedido.pagamento}</p>

                <p>Total: ${moeda(pedido.total)}</p>

                <p>Data: ${pedido.data}</p>

                <p class="status">
                    Status: ${pedido.status}
                </p>

                <div class="acoes">

                    ${pedido.status !== "Entregue" ? `
                        <button onclick="avancarStatus(${pedido.numero})">
                            Avançar status
                        </button>
                    ` : "Pedido concluído"}

                </div>

            </div>
        `;
    });
}

// ATUALIZAR STATUS

function avancarStatus(numero) {

    const pedido = pedidos.find(p => p.numero === numero);

    if (!pedido) return;

    const estados = [
        "Recebido",
        "Em preparo",
        "Pronto",
        "Entregue"
    ];

    const indice = estados.indexOf(pedido.status);

    if (indice < estados.length - 1) {
        pedido.status = estados[indice + 1];
    }

    salvarDados();

    atualizarSistema();
}

// ATUALIZAR PAINEL

function atualizarSistema() {

    mostrarPedidos();

    const totalVendas = pedidos.reduce(
        (soma, p) => soma + p.total,
        0
    );

    const andamento = pedidos.filter(
        p => p.status !== "Entregue"
    ).length;

    document.getElementById("totalPedidos").innerText =
        pedidos.length;

    document.getElementById("totalVendas").innerText =
        moeda(totalVendas);

    document.getElementById("pedidosAndamento").innerText =
        andamento;

    document.getElementById("faturamento").innerText =
        moeda(totalVendas);

    document.getElementById("quantidadeVendas").innerText =
        pedidos.length;
}

// INICIALIZAR

mostrarProdutos();

mostrarCarrinho();

atualizarSistema();

