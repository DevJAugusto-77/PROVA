// Arquivo: dashboard.js
const API_URL = window.API_URL || "http://localhost:3000";
// Função para buscar e exibir o nome do usuário logado no topo dinamicamente
function inicializarUsuario() {
    const nomeSalvo = localStorage.getItem('nomeUsuario');
    const headerNome = document.getElementById('nome-usuario-header');
    if (headerNome) {
        // Altera o texto do elemento HTML para incluir o nome guardado no login
        headerNome.innerText = nomeSalvo ? `BEM VINDO (${nomeSalvo})` : "BEM VINDO";
    }
}

// Função que carrega estatísticas do dashboard (apenas total de produtos e alertas)
async function carregarEstatisticas() {
    try {
        const response = await fetch(`${API_URL}/api/dashboard/estatisticas`);
        const data = await response.json();

        // Atualiza elementos na tela com os valores retornados
        if (document.getElementById('qnt-produtos')) {
            document.getElementById('qnt-produtos').innerText = data.totalProdutos;
        }
        if (document.getElementById('qnt-alertas')) {
            document.getElementById('qnt-alertas').innerText = data.totalAlertas;
        }

    } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
    }
}

// Preenche a tabela do dashboard com os produtos e um status de acordo com quantidade
async function carregarTabelaDashboard() {
    try {
        const response = await fetch(`${API_URL}/api/produtos`);
        const produtos = await response.json();
        const tbody = document.getElementById('tabelaProdutosDashboard');
        
        if (!tbody) return;
        tbody.innerHTML = "";

        produtos.forEach(p => {
            let statusTexto = "";
            let statusClasse = "";

            // Calcula status do produto com base na quantidade e quantidade mínima
            if (p.quantidade < p.quantidade_minima) {
                statusTexto = "Instável";
                statusClasse = "status-instavel";
            } else if (p.quantidade <= p.quantidade_minima + 5) {
                statusTexto = "Intermediário";
                statusClasse = "status-intermediario";
            } else {
                statusTexto = "Estável";
                statusClasse = "status-estavel";
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.nome}</td>
                <td>${p.codigo}</td>
                <td>${p.categoria}</td>
                <td>${p.quantidade}</td>
                <td>R$ ${parseFloat(p.preco).toFixed(2)}</td>
                <td><span class="status-pill ${statusClasse}">${statusTexto}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Erro ao carregar tabela do dashboard:", error);
    }
}

// Inicialização: carrega os dados e injeta o nome do usuário assim que a página abre
window.onload = () => {
    inicializarUsuario();
    carregarEstatisticas();
    carregarTabelaDashboard();
};

// Filtro de busca na tabela do dashboard (só adiciona se o input existir)
const inputBusca = document.getElementById('inputBuscaGeral');
if (inputBusca) {
    inputBusca.addEventListener('input', function() {
        const termo = this.value.toLowerCase();
        const linhas = document.querySelectorAll('#tabelaProdutosDashboard tr');
        linhas.forEach(tr => {
            const texto = tr.innerText.toLowerCase();
            tr.style.display = texto.includes(termo) ? '' : 'none';
        });
    });
}