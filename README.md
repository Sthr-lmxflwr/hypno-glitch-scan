# Glitch Hypno Scan — protótipo inicial

Primeira versão de interface responsiva para um catálogo de mangás e manhwas, com busca, filtros, atualizações, perfil/estante de demonstração, comentários locais e formulário de sugestões.

## Executar

Abra `index.html` no navegador. Não há etapa de build nem dependências locais. As fontes usam Google Fonts; sem conexão, entram as fontes de fallback.

## Importante: o que este protótipo ainda não faz

- Não há servidor, banco de dados, cadastro real ou login seguro.
- Perfil, estante, comentários e sugestões usam `localStorage` e só aparecem no navegador atual.
- A área “Equipe” explica o painel, mas não permite publicação ainda.
- O catálogo usa títulos e capas ilustrativas de demonstração.
- Imagens de perfil, capas e páginas de leitura ainda precisam ser ligadas a armazenamento adequado.

**Não publique credenciais no JavaScript do navegador.** Para cumprir de verdade a regra “somente administradores publicam”, conecte autenticação e autorização no servidor. Uma opção é Supabase Auth + PostgreSQL/RLS, com a função admin validada nas políticas do banco e no backend. A interface sozinha não protege publicação.

Antes de disponibilizar obras, confirme que são autorais, licenciadas ou que há autorização dos titulares dos direitos.

## Próximas etapas sugeridas

1. Escolher backend e domínio.
2. Configurar autenticação de leitores e função de administrador.
3. Criar banco para obras, capítulos, comentários, sugestões e listas de leitura.
4. Fazer upload da logo enviada e das capas autorizadas.
5. Implementar leitor de capítulos e moderação do fórum.
