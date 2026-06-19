const express = require('express');
const cors = require('cors');
const routes = require('./routes'); 

const app = express();
const PORT = 3000; 

app.use(cors());
app.use(express.json());

// Injeta as rotas limpas do arquivo routes.js
app.use(routes);

app.listen(PORT, () => {
    console.log(`Servidor rodando perfeitamente na porta ${PORT}`);
});