// ================================
// AGUARDAR O DOM CARREGAR
// ================================
document.addEventListener('DOMContentLoaded', function () {

    // ================================
    // ELEMENTOS DO DOM
    // ================================
    const btnLogin = document.getElementById('btn-login');
    const btnSignup = document.getElementById('btn-signup');
    const tabUnderline = document.getElementById('tab-underline');
    const formTitle = document.getElementById('form-title');
    const formSub = document.querySelector('.form-sub');
    const authForm = document.getElementById('auth-form');
    const submitBtn = document.getElementById('submit-btn');
    const signupFields = document.getElementById('signup-extra-fields');
    const confirmArea = document.getElementById('confirm-area');
    const messageDiv = document.getElementById('message');
    const authArea = document.getElementById('auth-area');
    const birthdateInput = document.getElementById('birthdate');
    const phoneInput = document.getElementById('phone');
    const cepInput = document.getElementById('cep');

    let currentMode = 'login';

    // ================================
    // CONFIGURAÃ‡ÃƒO DA API
    // ================================
    const API_URL = 'http://localhost/index_acesso_php.php';
    // ================================
    // VERIFICAR SE JÃ ESTÃ LOGADO
    // ================================
    window.addEventListener('load', () => {
        const token = localStorage.getItem('authToken');
        const userEmail = localStorage.getItem('userEmail');

        if (token && userEmail) {
            showSuccessScreen(userEmail);
        }
    });

    // ================================
    // FUNÃ‡ÃƒO PARA ATUALIZAR BARRINHA DO TAB
    // ================================
    function updateTabUnderline(button) {
        const buttonRect = button.getBoundingClientRect();
        const parentRect = button.parentElement.getBoundingClientRect();

        const left = buttonRect.left - parentRect.left;
        const width = buttonRect.width;

        tabUnderline.style.left = `${left}px`;
        tabUnderline.style.width = `${width}px`;
    }

    // ================================
    // INICIALIZAR POSIÃ‡ÃƒO DA BARRINHA
    // ================================
    updateTabUnderline(btnLogin);

    // ================================
    // ALTERNAR PARA LOGIN
    // ================================
    btnLogin.addEventListener('click', () => {
        if (currentMode === 'login') return;

        currentMode = 'login';
        btnLogin.classList.add('active');
        btnSignup.classList.remove('active');

        updateTabUnderline(btnLogin);

        formTitle.textContent = 'Entrar';
        formSub.textContent = 'Use seu e-mail e senha para entrar.';
        submitBtn.textContent = 'Entrar';

        signupFields.classList.remove('open');
        confirmArea.classList.remove('open');
        signupFields.setAttribute('aria-hidden', 'true');
        confirmArea.setAttribute('aria-hidden', 'true');

        clearMessage();
        authForm.reset();
    });

    // ================================
    // ALTERNAR PARA CADASTRO
    // ================================
    btnSignup.addEventListener('click', () => {
        if (currentMode === 'signup') return;

        currentMode = 'signup';
        btnSignup.classList.add('active');
        btnLogin.classList.remove('active');

        updateTabUnderline(btnSignup);

        formTitle.textContent = 'Criar conta';
        formSub.textContent = 'Preencha os dados para criar sua conta.';
        submitBtn.textContent = 'Criar conta';

        signupFields.classList.add('open');
        confirmArea.classList.add('open');
        signupFields.setAttribute('aria-hidden', 'false');
        confirmArea.setAttribute('aria-hidden', 'false');

        clearMessage();
        authForm.reset();
    });

    // ================================
    // ATUALIZAR POSIÃ‡ÃƒO AO REDIMENSIONAR
    // ================================
    window.addEventListener('resize', () => {
        const activeButton = currentMode === 'login' ? btnLogin : btnSignup;
        updateTabUnderline(activeButton);
    });

    // ================================
    // VALIDAÃ‡Ã•ES
    // ================================
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validatePassword(password) {
        return password.length >= 6;
    }

    function validateBirthdate(date) {
        const re = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = date.match(re);

        if (!match) return false;

        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10);
        const year = parseInt(match[3], 10);

        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;
        if (year < 1900 || year > new Date().getFullYear()) return false;

        return true;
    }

    function validatePhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length === 11;
    }

    function validateCEP(cep) {
        const re = /^\d{5}-\d{3}$/;
        return re.test(cep);
    }

    // ================================
    // MOSTRAR MENSAGEM
    // ================================
    function showMessage(text, type = 'error') {
        messageDiv.textContent = text;
        messageDiv.className = `msg ${type}`;
    }

    // ================================
    // LIMPAR MENSAGEM
    // ================================
    function clearMessage() {
        messageDiv.className = 'msg';
        messageDiv.textContent = '';
    }

    // ================================
    // FORMATAR DATA ENQUANTO DIGITA
    // ================================
    birthdateInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        if (value.length >= 5) {
            value = value.slice(0, 5) + '/' + value.slice(5, 9);
        }

        e.target.value = value;
    });

    // ================================
    // FORMATAR TELEFONE ENQUANTO DIGITA
    // ================================
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');

        value = value.slice(0, 11);

        if (value.length >= 2) {
            value = '(' + value.slice(0, 2) + ') ' + value.slice(2);
        }
        if (value.length >= 10) {
            value = value.slice(0, 10) + '-' + value.slice(10);
        }

        e.target.value = value;
    });

    // ================================
    // FORMATAR CEP ENQUANTO DIGITA
    // ================================
    cepInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length >= 5) {
            value = value.slice(0, 5) + '-' + value.slice(5, 8);
        }

        e.target.value = value;
    });

    // ================================
    // FUNÃ‡ÃƒO PARA FAZER REQUISIÃ‡ÃƒO Ã€ API
    // ================================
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

    // ================================
    // SUBMIT DO FORMULÃRIO
    // ================================
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMessage();

        document.querySelectorAll('input.error, select.error').forEach(input => {
            input.classList.remove('error');
        });

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email) {
            showMessage('Por favor, preencha o e-mail.');
            document.getElementById('email').classList.add('error');
            return;
        }

        if (!validateEmail(email)) {
            showMessage('Por favor, insira um e-mail válido.');
            document.getElementById('email').classList.add('error');
            return;
        }

        if (!password) {
            showMessage('Por favor, preencha a senha.');
            document.getElementById('password').classList.add('error');
            return;
        }

        if (!validatePassword(password)) {
            showMessage('A senha deve ter pelo menos 6 caracteres.');
            document.getElementById('password').classList.add('error');
            return;
        }

        // ================================
        // VALIDAÃ‡Ã•ES DO CADASTRO
        // ================================
        if (currentMode === 'signup') {
            const fullname = document.getElementById('fullname').value.trim();
            const username = document.getElementById('username').value.trim();
            const birthdate = document.getElementById('birthdate').value.trim();
            const password2 = document.getElementById('password2').value;
            const phone = document.getElementById('phone').value.trim();
            const state = document.getElementById('state').value;
            const city = document.getElementById('city').value.trim();
            const cep = document.getElementById('cep').value.trim();
            const address = document.getElementById('address').value.trim();
            const number = document.getElementById('number').value.trim();

            if (!fullname) {
                showMessage('Por favor, preencha o nome completo.');
                document.getElementById('fullname').classList.add('error');
                return;
            }

            if (!username) {
                showMessage('Por favor, preencha o nome de usuário.');
                document.getElementById('username').classList.add('error');
                return;
            }

            if (username.length < 3) {
                showMessage('O nome de usuário deve ter pelo menos 3 caracteres.');
                document.getElementById('username').classList.add('error');
                return;
            }

            if (!birthdate) {
                showMessage('Por favor, preencha a data de nascimento.');
                document.getElementById('birthdate').classList.add('error');
                return;
            }

            if (!validateBirthdate(birthdate)) {
                showMessage('Data de nascimento inválida. Use o formato dd/mm/aaaa.');
                document.getElementById('birthdate').classList.add('error');
                return;
            }

            if (!phone) {
                showMessage('Por favor, preencha o telefone.');
                document.getElementById('phone').classList.add('error');
                return;
            }

            if (!validatePhone(phone)) {
                showMessage('Telefone inválido. Use o formato (XX) XXXXX-XXXX com DDD brasileiro.');
                document.getElementById('phone').classList.add('error');
                return;
            }

            if (!state) {
                showMessage('Por favor, selecione o estado.');
                document.getElementById('state').classList.add('error');
                return;
            }

            if (!city) {
                showMessage('Por favor, preencha a cidade.');
                document.getElementById('city').classList.add('error');
                return;
            }

            if (!cep) {
                showMessage('Por favor, preencha o CEP.');
                document.getElementById('cep').classList.add('error');
                return;
            }

            if (!validateCEP(cep)) {
                showMessage('CEP inválido. Use o formato 00000-000.');
                document.getElementById('cep').classList.add('error');
                return;
            }

            if (!address) {
                showMessage('Por favor, preencha o endereço.');
                document.getElementById('address').classList.add('error');
                return;
            }

            if (!number) {
                showMessage('Por favor, preencha o número da casa.');
                document.getElementById('number').classList.add('error');
                return;
            }

            if (password !== password2) {
                showMessage('As senhas não coincidem.');
                document.getElementById('password2').classList.add('error');
                return;
            }

            // ================================
            // FAZER CADASTRO
            // ================================
            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Criando...';

                const result = await apiRequest('cadastro', 'POST', {
                    email,
                    senha: password,
                    nomeCompleto: fullname,
                    nomeUsuario: username,
                    dataNascimento: birthdate,
                    telefone: phone,
                    estado: state,
                    cidade: city,
                    cep: cep,
                    endereco: address,
                    numero: number,
                    referencia: document.getElementById('reference').value.trim()
                });

                if (result.sucesso) {
                    showMessage(result.mensagem, 'ok');
                    setTimeout(() => {
                        btnLogin.click();
                    }, 2000);
                } else {
                    showMessage(result.mensagem, 'error');
                }
            } catch (error) {
                showMessage('Erro ao conectar com o servidor.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Criar conta';
            }

        } else {
            // ================================
            // FAZER LOGIN
            // ================================
            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Entrando...';

                const result = await apiRequest('login', 'POST', {
                    email,
                    senha: password
                });

                if (result.sucesso) {
                    localStorage.setItem('authToken', result.token);
                    localStorage.setItem('userEmail', email);
                    localStorage.setItem('userId', result.userId);

                    // ⭐ Redireciona diretamente para a página principal
                    showMessage('Login realizado com sucesso! Redirecionando...', 'ok');
                    setTimeout(() => {
                        window.location.href = 'index_loja.html';
                    }, 1500);
                }
                } catch (error) {
                    showMessage('Erro ao conectar com o servidor.', 'error');
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Entrar';
                }
            }
    });

    console.log('✅ Sistema de autenticação carregado!');

});