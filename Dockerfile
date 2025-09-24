# ===== ETAPA 1: BUILD DO RUST =====
FROM rust:latest AS rustpart

WORKDIR /app

# Copia apenas os arquivos necessários para o build do Rust
COPY Playground/ /app/Playground/

WORKDIR /app/Playground

# Build normal para Linux
RUN cargo build --release

# ===== ETAPA 2: NODE + API =====
FROM rust:latest

# Instala Node.js no mesmo ambiente Rust
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
RUN apt-get install -y nodejs

# Cria diretório de trabalho
WORKDIR /app

# Copia o binário compilado
COPY --from=rustpart /app/Playground/target/release/cforge /usr/local/bin/cforge
RUN chmod +x /usr/local/bin/cforge

# Copia os arquivos lson e cria a estrutura de diretórios necessária
COPY --from=rustpart /app/Playground/lson/ /usr/local/bin/lson/
RUN chmod +x /usr/local/bin/lson/linux/lson
RUN ln -sf /usr/local/bin/lson/linux/lson /usr/local/bin/lson
RUN ln -sf /usr/local/bin/lson/linux /usr/local/bin/lson/unix

# Copia arquivos necessários do Playground
COPY --from=rustpart /app/Playground/ /app/Playground/

# Copia os arquivos da API
COPY api/ /app/

# Cria package.json se não existir e instala dependências
RUN if [ ! -f package.json ]; then \
    echo '{"name":"consulta-copper-api","version":"1.0.0","main":"index.js","scripts":{"start":"node index.js"},"dependencies":{"express":"^4.18.0"}}' > package.json; \
    fi

RUN npm install

# Expõe a porta
EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["npm", "start"]