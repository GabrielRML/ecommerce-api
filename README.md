# E-Commerce API (Node.js + Sequelize)

## Tecnologias

- **Node.js**
- **Express**
- **Sequelize ORM**
- **MySQL**
- **JWT (JsonWebToken)**
- **Bcrypt**

## Pré-requisitos

- Node.js (v16 ou superior)
- MySQL Server

## Instalação e Configuração

1. **Clone o repositório**
   ```bash
   git clone <seu-repo-url>
   cd e-commerce-api
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure o Banco de Dados**
   Crie um arquivo `.env` na raiz do projeto com as suas credenciais:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=sua_senha
   DB_NAME=ecommerce_db
   JWT_SECRET=seu_segredo_super_seguro
   ```

4. **Inicialize o Banco de Dados**
   O Sequelize irá criar as tabelas automaticamente ao iniciar o servidor.
   
   Se preferir criar o banco de dados manualmente antes, execute:
   ```bash
   node scripts/setup_db.js
   ```
## Como Rodar

Para iniciar o servidor em modo de desenvolvimento:

```bash
npm start
# ou
node src/server.js
```

O servidor rodará em `http://localhost:3000`.

## Endpoints Principais

### Autenticação
- `POST /auth/register` - Criar conta
- `POST /auth/login` - Entrar

### Categorias
- `GET /categories` - Listar
- `POST /categories` - Criar (Requer Auth)
- `PUT /categories/:id` - Atualizar (Requer Auth)
- `DELETE /categories/:id` - Deletar (Requer Auth)

### Produtos
- `GET /products` - Listar (Query Params: `page`, `limit`, `name`, `categoryId`)
- `GET /products/:id` - Detalhes
- `POST /products` - Criar com variantes e descontos (Requer Auth)
- `PUT /products/:id` - Atualizar (Requer Auth)
- `DELETE /products/:id` - Deletar (Requer Auth)

### Pedidos
- `POST /orders` - Realizar compra (Requer Auth)
- `GET /orders/my-orders` - Meus pedidos (Requer Auth)
- `PUT /orders/:id` - Atualizar status (Requer Auth)
- `DELETE /orders/:id` - Cancelar/Deletar (Requer Auth)
