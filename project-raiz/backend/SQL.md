CREATE DATABASE IF NOT EXISTS NOME_DO_SEU_BANCO;
USE NOME_DO_SEU_BANCO;

-- Tabela de Usuários para o Login
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

-- Inserindo um usuário padrão para você conseguir logar de primeira
INSERT INTO usuarios (usuario, senha) VALUES ('admin', 'admin') 
ON DUPLICATE KEY UPDATE usuario=usuario;

-- Tabela de Produtos (Estoque)
CREATE TABLE IF NOT EXISTS produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    categoria VARCHAR(50) NOT NULL,
    quantidade INT NOT NULL DEFAULT 0,
    preco DECIMAL(10,2) NOT NULL,
    quantidade_minima INT NOT NULL DEFAULT 0,
    data_cadastro DATE NOT NULL
);