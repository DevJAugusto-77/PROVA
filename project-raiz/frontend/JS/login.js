// Arquivo: login.js
const API_URL = window.API_URL || "http://localhost:3000";

function attachLoginHandlers() {
    const form = document.getElementById('loginForm');
    const submitBtn = document.querySelector('.btn-login');
    const errorMessage = document.getElementById('error-message');

    if (!form) {
        console.error('loginForm não encontrado. Verifique se o HTML carrega o script corretamente.');
        return;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (errorMessage) errorMessage.innerText = '';
        if (submitBtn) submitBtn.disabled = true;

        const usernameInput = document.getElementById('username').value;
        const passwordInput = document.getElementById('password').value;

        try {
            const payload = { usuario: usernameInput, senha: passwordInput };
            console.log('Enviando /api/login', payload);

            const response = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            console.log('HTTP status /api/login:', response.status);
            const data = await response.json();
            console.log('Resposta /api/login:', data);

            if (data && data.success) {
                localStorage.setItem('nomeUsuario', usernameInput.toUpperCase());
                alert('Login bem-sucedido! Redirecionando...');
                window.location.href = './dashboard.html';
                return;
            }

            const msg = (data && data.message) ? data.message : 'Usuário ou senha incorretos.';
            if (errorMessage) errorMessage.innerText = msg;
            alert(msg);
        } catch (err) {
            console.error('Erro ao conectar com o servidor:', err);
            if (errorMessage) errorMessage.innerText = 'Servidor offline ou erro de conexão.';
            alert('Erro de conexão com o servidor. Verifique se o backend está rodando.');
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    form.addEventListener('submit', handleSubmit);
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            // evita comportamento padrão e dispara o mesmo fluxo
            e.preventDefault();
            form.dispatchEvent(new Event('submit', { cancelable: true }));
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachLoginHandlers);
} else {
    attachLoginHandlers();
}