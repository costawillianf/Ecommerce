// ================================
// VARIÁVEIS GLOBAIS
// ================================
let carrinho = [];
const taxaFrete = 20.00;

const modal = document.getElementById('modal-carrinho');
const btnFechar = document.getElementById('fechar-modal');
const linkCarrinho = document.querySelector('.abrir-modal-carrinho');
const listaItens = document.getElementById('lista-itens');
const msgVazio = document.getElementById('mensagem-carrinho-vazio');
const totalElemento = document.querySelector('.valor-total');
const botoesAdd = document.querySelectorAll('.add-carrinho');
const btnFinalizar = document.querySelector('.btn-finalizar');

// ================================
// MODAL DO CARRINHO
// ================================
function abrirModal() {
    modal.classList.add('active');
}

function fecharModal() {
    modal.classList.remove('active');
}

linkCarrinho.addEventListener('click', (e) => {
    e.preventDefault();
    abrirModal();
});

btnFechar.addEventListener('click', fecharModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
});

// ================================
// MODAL DE ERRO
// ================================
function mostrarErro() {
    const modalErro = document.getElementById('modal-erro');
    const modalErroContent = document.querySelector('#modal-erro .modal-erro-content');
    
    modalErro.classList.add('active');
    
    setTimeout(() => {
        modalErroContent.classList.add('shake');
    }, 100);
    
    setTimeout(() => {
        modalErroContent.classList.remove('shake');
    }, 600);
}

function fecharErro() {
    const modalErro = document.getElementById('modal-erro');
    modalErro.classList.remove('active');
}

// ================================
// CARRINHO - ADICIONAR PRODUTO
// ================================
botoesAdd.forEach(botao => {
    botao.addEventListener('click', adicionarAoCarrinho);
});

function adicionarAoCarrinho(event) {
    const botao = event.target;
    const produtoDiv = botao.parentElement;

    const imagem = produtoDiv.querySelector('img').src;
    const nome = produtoDiv.querySelector('h4').innerText;

    const precoContainer = produtoDiv.querySelector('.preco');
    const precoOriginal = produtoDiv.querySelector('.preco-original').innerText;
    let precoTexto = precoContainer.innerText.replace(precoOriginal, '').trim();
    let preco = parseFloat(precoTexto.replace('R$', '').replace('.', '').replace(',', '.'));

    adicionarItemNaMemoria(nome, preco, imagem);
}

function adicionarItemNaMemoria(nome, preco, imagem) {
    const itemExistente = carrinho.find(item => item.nome === nome);

    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({
            nome: nome,
            preco: preco,
            imagem: imagem,
            quantidade: 1
        });
    }

    atualizarTela();
    abrirModal();
}

// ================================
// CARRINHO - REMOVER PRODUTO
// ================================
function removerItemDoCarrinho(event) {
    const nomeProduto = event.target.getAttribute('data-nome-produto');
    carrinho = carrinho.filter(item => item.nome !== nomeProduto);
    atualizarTela();
}

// ================================
// ATUALIZAR TELA DO CARRINHO
// ================================
function atualizarTela() {
    listaItens.innerHTML = '';

    let totalProdutos = 0;

    if (carrinho.length === 0) {
        msgVazio.style.display = 'block';
        totalElemento.innerText = 'R$ 0,00';
        return;
    } else {
        msgVazio.style.display = 'none';
    }

    carrinho.forEach(item => {
        const totalItem = item.preco * item.quantidade;
        totalProdutos += totalItem;

        const itemDiv = document.createElement('div');
        itemDiv.classList.add('item-carrinho');

        itemDiv.innerHTML = `
            <img src="${item.imagem}" alt="${item.nome}">
            <div class="info-item">
                <h4>${item.nome}</h4>
            </div>
            <div class="preco-item">
                <span class="qtd">${item.quantidade}x R$ ${item.preco.toFixed(2).replace('.', ',')}</span>
                <span class="valor">R$ ${totalItem.toFixed(2).replace('.', ',')}</span>
                <button class="remover-item" data-nome-produto="${item.nome}">&times;</button>
            </div>
        `;

        listaItens.appendChild(itemDiv);
    });

    document.querySelectorAll('.remover-item').forEach(button => {
        button.addEventListener('click', removerItemDoCarrinho);
    });

    const totalFinal = totalProdutos + taxaFrete;

    totalElemento.innerHTML = `
        <div style="font-size: 0.8rem; font-weight: normal; color: #555;">Subtotal: R$ ${totalProdutos.toFixed(2).replace('.', ',')}</div>
        <div style="font-size: 0.8rem; color: #d9534f;">+ R$ ${taxaFrete.toFixed(2).replace('.', ',')} frete</div>
        <div style="font-size: 1.3rem; margin-top: 5px; color: black;">R$ ${totalFinal.toFixed(2).replace('.', ',')}</div>
    `;
}

// ================================
// FINALIZAR COMPRA (SEMPRE DÁ ERRO)
// ================================
btnFinalizar.addEventListener('click', mostrarErro);