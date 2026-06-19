// Arquivo: estoque.js
const API_URL = window.API_URL || "http://localhost:3000";
// Responsável por carregar, criar, editar e deletar produtos na interface de estoque.

let produtosLista = [];
let idProdutoEdicao = null;
let idProdutoExclusao = null;

// Exibe o nome do usuário no topo
function inicializarUsuario() {
    const nomeSalvo = localStorage.getItem('nomeUsuario');
    const headerNome = document.getElementById('nome-usuario-header');
    if (headerNome) {
        headerNome.innerText = nomeSalvo ? `BEM VINDO (${nomeSalvo})` : "BEM VINDO";
    }
}

// Função principal: busca produtos e popula a tabela do estoque
async function carregarProdutos() {
    try {
        const response = await fetch(`${API_URL}/api/produtos`);
        produtosLista = await response.json();
        const tbody = document.getElementById('tbodyEstoque');

        if (!tbody) return;
        tbody.innerHTML = "";

        produtosLista.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.nome}</td>
                <td>${p.codigo}</td>
                <td>${p.categoria}</td>
                <td>${p.quantidade}</td>
                <td>R$ ${parseFloat(p.preco).toFixed(2)}</td>
                <td>${new Date(p.data_cadastro).toLocaleDateString('pt-BR')}</td>
                <td>
                    <div class="actions">
                        <button class="btn-edit" onclick="abrirModalEdicao(${p.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="abrirModalDeletar(${p.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Erro ao carregar produtos:", error);
    }
}

// --- FUNÇÕES DE CADASTRO ---
const addModal = document.getElementById('productModal');
const btnOpenAdd = document.getElementById('openModalBtn');
const btnCloseAdd = document.getElementById('closeModalBtn');
const btnCancelAdd = document.getElementById('closeModalBtn');
const addForm = document.getElementById('productForm');

if (btnOpenAdd && addModal) btnOpenAdd.onclick = () => addModal.style.display = 'flex';
const fecharCadastro = () => { if (addModal) addModal.style.display = 'none'; if (addForm) addForm.reset(); };
if (btnCloseAdd) btnCloseAdd.onclick = fecharCadastro;

if (addForm) {
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const novoProduto = {
            nome: document.getElementById('nomeProd').value,
            codigo: document.getElementById('codProd').value,
            categoria: document.getElementById('catProd').value,
            quantidade: parseInt(document.getElementById('qtdProd').value),
            preco: parseFloat(document.getElementById('precoProd').value),
            quantidade_minima: parseInt(document.getElementById('qtdMinima').value),
            data_cadastro: new Date().toISOString().split('T')[0]
        };

        try {
            const response = await fetch(`${API_URL}/api/produtos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(novoProduto)
            });
            const result = await response.json();
            if (result.success) {
                alert("Produto cadastrado com sucesso!");
                fecharCadastro();
                carregarProdutos();
            } else {
                alert("Erro ao cadastrar: " + result.error);
            }
        } catch (error) {
            console.error("Erro na requisição de cadastro:", error);
        }
    });
}

// --- FUNÇÕES DE EDIÇÃO ---
const editModal = document.getElementById('editProductModal');
const btnCloseEditX = document.getElementById('closeEditX');
const btnCancelEdit = document.getElementById('btnCancelEdit');
const editForm = document.getElementById('editProductForm');

function abrirModalEdicao(id) {
    idProdutoEdicao = id;
    const p = produtosLista.find(prod => prod.id === id);
    if (!p) return;

    const el = (id) => document.getElementById(id);
    if (el('editNomeProd')) el('editNomeProd').value = p.nome;
    if (el('editCodProd')) el('editCodProd').value = p.codigo;
    if (el('editCatProd')) el('editCatProd').value = p.categoria;
    if (el('editQtdProd')) el('editQtdProd').value = p.quantidade;
    if (el('editPrecoProd')) el('editPrecoProd').value = p.preco;
    if (el('editQtdMinima')) el('editQtdMinima').value = p.quantidade_minima;
    if (el('editDataCadastro')) el('editDataCadastro').value = p.data_cadastro.split('T')[0];

    if (editModal) editModal.style.display = 'flex';
}

const fecharEdicao = () => { if (editModal) editModal.style.display = 'none'; idProdutoEdicao = null; };
if(btnCloseEditX) btnCloseEditX.onclick = fecharEdicao;
if(btnCancelEdit) btnCancelEdit.onclick = fecharEdicao;

if (editForm) {
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const produtoEditado = {
            nome: document.getElementById('editNomeProd').value,
            codigo: document.getElementById('editCodProd').value,
            categoria: document.getElementById('editCatProd').value,
            quantidade: parseInt(document.getElementById('editQtdProd').value),
            preco: parseFloat(document.getElementById('editPrecoProd').value),
            quantidade_minima: parseInt(document.getElementById('editQtdMinima').value)
        };

        try {
            const response = await fetch(`${API_URL}/api/produtos/${idProdutoEdicao}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produtoEditado)
            });

            const result = await response.json();
            if (result.success) {
                alert("Produto atualizado com sucesso!");
                fecharEdicao();
                carregarProdutos();
            } else {
                alert("Erro ao atualizar: " + result.error);
            }
        } catch (error) {
            console.error("Erro na edição:", error);
        }
    });
}

// --- FUNÇÕES DE EXCLUSÃO ---
const deleteModal = document.getElementById('deleteConfirmModal');
const btnCloseDeleteX = document.getElementById('closeDeleteX');
const btnCancelDelete = document.getElementById('btnCancelDelete');
const btnConfirmDelete = document.getElementById('btnConfirmDelete');

function abrirModalDeletar(id) {
    idProdutoExclusao = id;
    deleteModal.style.display = 'flex';
}

const fecharDeletar = () => { deleteModal.style.display = 'none'; idProdutoExclusao = null; };
if(btnCloseDeleteX) btnCloseDeleteX.onclick = fecharDeletar;
if(btnCancelDelete) btnCancelDelete.onclick = fecharDeletar;

if(btnConfirmDelete) {
    btnConfirmDelete.onclick = async () => {
        try {
            const response = await fetch(`${API_URL}/api/produtos/${idProdutoExclusao}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (result.success) {
                alert("Produto excluído!");
                fecharDeletar();
                carregarProdutos();
            } else {
                alert("Erro ao excluir: " + result.error);
            }
        } catch (error) {
            console.error("Erro ao deletar:", error);
        }
    };
}

// Filtro de pesquisa no estoque
const searchInput = document.getElementById('searchProduct');
if (searchInput) {
    searchInput.addEventListener('input', function () {
    const termo = this.value.toLowerCase();
    const linhas = document.querySelectorAll('#tbodyEstoque tr');
    linhas.forEach(tr => {
        const texto = tr.innerText.toLowerCase();
        tr.style.display = texto.includes(termo) ? '' : 'none';
    });
    });
}

// Inicialização da Página
window.onload = () => {
    inicializarUsuario();
    carregarProdutos();
};