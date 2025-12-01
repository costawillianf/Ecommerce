// =======================================================
// DADOS DO USUÁRIO
// =======================================================
let dadosOriginais = {};
let dadosAtuais = {};



// =======================================================
// ELEMENTOS DO DOM
// =======================================================
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputNomeUsuario = document.getElementById('nome-usuario');
const inputTelefone = document.getElementById('telefone');
const inputDataNascimento = document.getElementById('data-nascimento');
const inputEndereco = document.getElementById('endereco');
const inputNumero = document.getElementById('numero');
const inputCep = document.getElementById('cep');
const inputCidade = document.getElementById('cidade');
const inputEstado = document.getElementById('estado');
const inputReferencia = document.getElementById('referencia');

const btnEditar = document.getElementById('btn-editar');
const btnSalvar = document.getElementById('btn-salvar');
const btnDescartar = document.getElementById('btn-descartar');
const btnSair = document.getElementById('btn-sair');
const btnExcluir = document.getElementById('btn-excluir');



// =======================================================
// FUNÇÃO PARA FAZER REQUISIÇÃO À API
// =======================================================
async function apiRequest(acao, method, data) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const token = localStorage.getItem('authToken');
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}?acao=${acao}`, options);
        const result = await response.json();

        return result;
    } catch (error) {
        console.error('Erro na requisição:', error);
        throw error;
    }
}



// =======================================================
// CARREGAR DADOS DO BANCO
// =======================================================
async function carregarDadosDoBanco() {
    try {
        const token = localStorage.getItem('authToken');

        if (!token) {
            alert('Sessão expirada. Faça login novamente.');
            window.location.href = 'index.html';
            return;
        }

        const result = await apiRequest('perfil', 'GET');

        if (result.sucesso && result.usuario) {
            dadosOriginais = result.usuario;
            dadosAtuais = { ...dadosOriginais };
            preencherFormulario();
        } else {
            alert('Erro ao carregar dados do usuário.');
            window.location.href = 'index.html';
        }

    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados do usuário.');
    }
}



// =======================================================
// PREENCHER FORMULÁRIO
// =======================================================
function preencherFormulario() {
    inputNome.value = dadosAtuais.nome_completo || '';
    inputEmail.value = dadosAtuais.email || '';
    inputNomeUsuario.value = dadosAtuais.nome_usuario || '';
    inputTelefone.value = dadosAtuais.telefone || '';
    inputDataNascimento.value = dadosAtuais.data_nascimento || '';
    inputEndereco.value = dadosAtuais.endereco || '';
    inputNumero.value = dadosAtuais.numero || '';
    inputCep.value = dadosAtuais.cep || '';
    inputCidade.value = dadosAtuais.cidade || '';
    inputEstado.value = dadosAtuais.estado || '';
    inputReferencia.value = dadosAtuais.referencia || '';
}



// =======================================================
// MODO EDIÇÃO
// =======================================================
function habilitarEdicao() {
    inputNome.disabled = false;
    inputNomeUsuario.disabled = false;
    inputTelefone.disabled = false;
    inputDataNascimento.disabled = false;
    inputEndereco.disabled = false;
    inputNumero.disabled = false;
    inputCep.disabled = false;
    inputCidade.disabled = false;
    inputEstado.disabled = false;
    inputReferencia.disabled = false;

    btnEditar.style.display = 'none';
    btnSalvar.style.display = 'block';
    btnDescartar.style.display = 'block';
    btnSair.style.display = 'none';
    btnExcluir.style.display = 'none';
}

function desabilitarEdicao() {
    inputNome.disabled = true;
    inputNomeUsuario.disabled = true;
    inputTelefone.disabled = true;
    inputDataNascimento.disabled = true;
    inputEndereco.disabled = true;
    inputNumero.disabled = true;
    inputCep.disabled = true;
    inputCidade.disabled = true;
    inputEstado.disabled = true;
    inputReferencia.disabled = true;

    btnEditar.style.display = 'block';
    btnSalvar.style.display = 'none';
    btnDescartar.style.display = 'none';
    btnSair.style.display = 'block';
    btnExcluir.style.display = 'block';
}



// =======================================================
// SALVAR ALTERAÇÕES
// =======================================================
async function salvarAlteracoes() {
    try {
        const dadosAtualizados = {
            nomeCompleto: inputNome.value.trim(),
            nomeUsuario: inputNomeUsuario.value.trim(),
            telefone: inputTelefone.value.trim(),
            dataNascimento: inputDataNascimento.value,
            endereco: inputEndereco.value.trim(),
            numero: inputNumero.value.trim(),
            cep: inputCep.value.trim(),
            cidade: inputCidade.value.trim(),
            estado: inputEstado.value.trim(),
            referencia: inputReferencia.value.trim()
        };

        if (!dadosAtualizados.nomeCompleto || !dadosAtualizados.nomeUsuario) {
            alert('Nome completo e nome de usuário são obrigatórios!');
            return;
        }

        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        const result = await apiRequest('atualizar_perfil', 'PUT', dadosAtualizados);

        if (result.sucesso) {
            alert('Dados atualizados com sucesso!');
            await carregarDadosDoBanco();
            desabilitarEdicao();
        } else {
            alert(result.mensagem || 'Erro ao atualizar dados.');
        }

    } catch (error) {
        console.error('Erro ao salvar:', error);
        alert('Erro ao salvar alterações.');
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = 'Salvar Alterações';
    }
}



// =======================================================
// DESCARTAR ALTERAÇÕES
// =======================================================
function descartarAlteracoes() {
    dadosAtuais = { ...dadosOriginais };
    preencherFormulario();
    desabilitarEdicao();
}



// =======================================================
// SAIR DA CONTA
// =======================================================
async function sairDaConta() {
    if (confirm('Deseja realmente sair da sua conta?')) {
        const token = localStorage.getItem('authToken');

        if (token) {
            try {
                await apiRequest('logout', 'POST', { token });
            } catch (error) {
                console.error('Erro ao fazer logout:', error);
            }
        }

        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userId');

        window.location.href = 'index.html';
    }
}



// =======================================================
// EXCLUIR CONTA
// =======================================================
async function excluirConta() {
    const confirmacao = prompt(
        'Esta ação é IRREVERSÍVEL!\n\n' +
        'Todos os seus dados serão permanentemente excluídos.\n\n' +
        'Para confirmar, digite exatamente: deletar'
    );

    if (confirmacao === 'deletar') {
        const senhaConfirmacao = prompt('Por segurança, digite sua senha:');

        if (!senhaConfirmacao) {
            alert('Exclusão cancelada.');
            return;
        }

        try {
            btnExcluir.disabled = true;
            btnExcluir.textContent = 'Excluindo...';

            const result = await apiRequest('excluir_conta', 'DELETE', {
                senha: senhaConfirmacao
            });

            if (result.sucesso) {
                alert('Conta excluída com sucesso. Você será redirecionado.');

                localStorage.removeItem('authToken');
                localStorage.removeItem('userEmail');
                localStorage.removeItem('userId');

                window.location.href = 'index.html';
            } else {
                alert(result.mensagem || 'Erro ao excluir conta.');
                btnExcluir.disabled = false;
                btnExcluir.textContent = 'Excluir Conta';
            }

        } catch (error) {
            console.error('Erro ao excluir conta:', error);
            alert('Erro ao excluir conta.');
            btnExcluir.disabled = false;
            btnExcluir.textContent = 'Excluir Conta';
        }
    } else if (confirmacao !== null) {
        alert('Texto incorreto. Exclusão cancelada.');
    }
}



// =======================================================
// EVENT LISTENERS
// =======================================================
btnEditar.addEventListener('click', habilitarEdicao);
btnSalvar.addEventListener('click', salvarAlteracoes);
btnDescartar.addEventListener('click', descartarAlteracoes);
btnSair.addEventListener('click', sairDaConta);
btnExcluir.addEventListener('click', excluirConta);



// =======================================================
// INICIALIZAÇÃO
// =======================================================
document.addEventListener('DOMContentLoaded', () => {
    carregarDadosDoBanco();
});

console.log('✅ Página de conta carregada!');
