const express = require('express');
const router = express.Router();
const db = require('./database'); 

// ==========================================================
// CONTROLE DE LOGIN / AUTENTICAÇÃO
// ==========================================================
router.post('/api/login', (req, res) => {
    const { usuario, senha } = req.body;
    console.log('[LOGIN] tentativa:', { usuario });
    const query = 'SELECT * FROM usuarios WHERE usuario = ? AND senha = ?';
    
    db.query(query, [usuario, senha], (err, results) => {
        if (err) {
            console.error('[LOGIN] erro consulta:', err.message);
        } else {
            console.log('[LOGIN] resultados:', results.length);
        }
        if (err) return res.status(500).json({ success: false, message: 'Erro no servidor.' });
        
        if (results.length > 0) {
            res.json({ success: true, message: 'Login bem-sucedido!' });
        } else {
            res.json({ success: false, message: 'Usuário ou senha incorretos.' });
        }
    });
});

// ==========================================================
// CONTROLE DE PRODUTOS (ESTOQUE)
// ==========================================================

// 1. LISTAR TODOS OS PRODUTOS
router.get('/api/produtos', (req, res) => {
    db.query('SELECT * FROM produtos', (err, results) => {
        if (err) {
            console.error('[PRODUTOS] erro consulta:', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log('[PRODUTOS] count =', results.length);
        res.json(results);
    });
});

// 2. CADASTRAR NOVO PRODUTO
router.post('/api/produtos', (req, res) => {
    const { nome, codigo, categoria, quantidade, preco, quantidade_minima, data_cadastro } = req.body;
    const query = 'INSERT INTO produtos (nome, codigo, categoria, quantidade, preco, quantidade_minima, data_cadastro) VALUES (?, ?, ?, ?, ?, ?, ?)';
    
    db.query(query, [nome, codigo, categoria, quantidade, preco, quantidade_minima, data_cadastro], (err, result) => {
        if (err) return res.json({ success: false, error: err.message });
        res.json({ success: true, id: result.insertId });
    });
});

// 3. EDITAR / ATUALIZAR PRODUTO EXISTENTE
router.put('/api/produtos/:id', (req, res) => {
    const { id } = req.params;
    const { nome, codigo, categoria, quantidade, preco, quantidade_minima } = req.body;
    const query = `UPDATE produtos SET nome = ?, codigo = ?, categoria = ?, quantidade = ?, preco = ?, quantidade_minima = ? WHERE id = ?`;
    
    db.query(query, [nome, codigo, categoria, quantidade, preco, quantidade_minima, id], (err, result) => {
        if (err) return res.json({ success: false, error: err.message });
        res.json({ success: true });
    });
});

// 4. EXCLUIR PRODUTO
router.delete('/api/produtos/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM produtos WHERE id = ?', [id], (err, result) => {
        if (err) return res.json({ success: false, error: err.message });
        res.json({ success: true });
    });
});

module.exports = router;

// Endpoint temporário para popular dados de exemplo (seed)
// Uso: POST /api/seed  -> insere produtos de exemplo se não existirem
router.post('/api/seed', (req, res) => {
    const inserts = [
        [ 'Notebook Dell Inspiron', 'NDI-1001', 'eletronicos', 12, 3499.90, 2, '2026-06-01' ],
        [ 'Mouse Gamer Logitech', 'MGL-2002', 'perifericos', 45, 129.90, 5, '2026-05-20' ],
        [ 'Teclado Mecânico', 'TKM-3003', 'perifericos', 20, 459.50, 3, '2026-04-15' ],
        [ 'SSD 1TB Samsung', 'SSD-1TB-4004', 'hardware', 8, 549.00, 2, '2026-03-10' ]
    ];

    const sql = 'INSERT INTO produtos (nome, codigo, categoria, quantidade, preco, quantidade_minima, data_cadastro) VALUES ? ON DUPLICATE KEY UPDATE nome=VALUES(nome)';

    db.query(sql, [inserts], (err, result) => {
        if (err) {
            console.error('[SEED] erro:', err.message);
            return res.status(500).json({ success: false, error: err.message });
        }
        console.log('[SEED] rows affected:', result.affectedRows);
        res.json({ success: true, affected: result.affectedRows });
    });
});

// Endpoint para estatísticas do dashboard
router.get('/api/dashboard/estatisticas', (req, res) => {
    const statsQuery = `SELECT COUNT(*) AS totalProdutos, SUM(quantidade < quantidade_minima) AS totalAlertas, SUM(quantidade * preco) AS valorEstoque FROM produtos`;
    db.query(statsQuery, (err, results) => {
        if (err) {
            console.error('[DASHBOARD] erro estatisticas:', err.message);
            return res.status(500).json({ error: err.message });
        }
        const row = results[0] || { totalProdutos: 0, totalAlertas: 0, valorEstoque: 0 };
        res.json({ totalProdutos: row.totalProdutos, totalAlertas: row.totalAlertas || 0, valorEstoque: row.valorEstoque || 0 });
    });
});