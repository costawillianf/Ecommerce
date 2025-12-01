// =======================================================
// 📌 CONFIGURAÇÃO PRINCIPAL DA API
// =======================================================
const API_URL = 'http://localhost/index_acesso_php.php';



// =======================================================
// 🔐 VERIFICAÇÃO DE AUTENTICAÇÃO (TOKEN + EMAIL)
// =======================================================
async function verificarAutenticacao() {
    const token = localStorage.getItem('authToken');
    const userEmail = localStorage.getItem('userEmail');

    // Caso não tenha sessão salva → redireciona
    if (!token || !userEmail) {
        redirecionarParaLogin();
        return false;
    }

    try {
        // Envia requisição para validar token
        const response = await fetch(`${API_URL}?acao=verificar_token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ token })
        });

        const result = await response.json();

        // Token inválido ou expirado → encerra sessão
        if (!result.sucesso) {
            console.warn('Token inválido ou expirado');
            limparSessao();
            redirecionarParaLogin();
            return false;
        }

        return true;

    } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        redirecionarParaLogin();
        return false;
    }
}



// =======================================================
// 🔄 REDIRECIONAMENTO PARA A TELA DE LOGIN
// =======================================================
function redirecionarParaLogin() {
    const paginaAtual = window.location.pathname;

    if (!paginaAtual.includes('index.html')) {
        alert('Você precisa fazer login para acessar esta página!');
        window.location.href = 'index.html';
    }
}



// =======================================================
// 🧹 LIMPAR DADOS DA SESSÃO LOCAL
// =======================================================
function limparSessao() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
}



// =======================================================
// 🚪 LOGOUT DO USUÁRIO
// =======================================================
async function fazerLogout() {
    const token = localStorage.getItem('authToken');

    if (token) {
        try {
            await fetch(`${API_URL}?acao=logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token })
            });
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        }
    }

    // Limpa sessão e redireciona
    limparSessao();
    window.location.href = 'index.html';
}



// =======================================================
// 🚀 EXECUTAR VERIFICAÇÃO AUTOMÁTICA AO CARREGAR PÁGINA
// =======================================================
document.addEventListener('DOMContentLoaded', async () => {
    await verificarAutenticacao();

    // Atribui evento ao botão de logout, se existir
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Deseja realmente sair da sua conta?')) {
                fazerLogout();
            }
        });
    }
});

console.log('✅ Sistema de proteção carregado!');
