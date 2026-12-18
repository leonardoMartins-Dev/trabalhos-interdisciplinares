// Trabalho Interdisciplinar 1 - Aplicações Web
//
// Esse módulo implementa uma API RESTful baseada no JSONServer
// O servidor JSONServer fica hospedado na seguinte URL
// https://jsonserver.rommelpuc.repl.co/contatos
//
// Para montar um servidor para o seu projeto, acesse o projeto 
// do JSONServer no Replit, faça o FORK do projeto e altere o 
// arquivo db.json para incluir os dados do seu projeto.
//
// URL Projeto JSONServer: https://replit.com/@rommelpuc/JSONServer
//
// Autor: Rommel Vieira Carneiro
// Data: 03/10/2023

const jsonServer = require('json-server')
const path = require('path')
const fs = require('fs')
const server = jsonServer.create()
const router = jsonServer.router('./db/db.json')
const publicPath = path.join(__dirname, 'public')
const middlewares = jsonServer.defaults({ static: publicPath })
server.use(middlewares)
server.use(jsonServer.bodyParser)

const CONDOMINIOS_PATH = path.join(__dirname, 'db', 'condominios.json')

// Leitura de todos os condomínios
server.get('/condominios', (req, res) => {
  const data = JSON.parse(fs.readFileSync(CONDOMINIOS_PATH, 'utf8'))
  res.json(data)
})

// Cadastro de novo condomínio — salva no arquivo condominios.json
server.post('/condominios', (req, res) => {
  const lista = JSON.parse(fs.readFileSync(CONDOMINIOS_PATH, 'utf8'))
  const novo  = { ...req.body, criado_em: new Date().toISOString() }
  lista.push(novo)
  fs.writeFileSync(CONDOMINIOS_PATH, JSON.stringify(lista, null, 2))
  res.status(201).json(novo)
})

server.use(router)

server.listen(3000, () => {
  console.log('JSON Server is running em http://localhost:3000')
  console.log('Servindo arquivos estáticos de: ' + publicPath)
})