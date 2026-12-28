# AUREVON Auto — site institucional

Site comercial independente do painel administrativo. Inclui apresentação, recursos interativos, personalização, implantação, condições comerciais, perguntas frequentes e formulário de demonstração.

## Executar localmente

Instale Node.js 20 ou superior. Na pasta do projeto, execute:

    node server.mjs

Abra http://127.0.0.1:3000. Não há dependências externas. Para executar os testes:

    node --test

## Identidade e capturas

Os arquivos oficiais da marca e as capturas do produto não foram fornecidos. A versão inicial usa o nome em texto, um ícone tipográfico provisório e uma ilustração técnica automotiva. As ilustrações dos recursos não representam telas do sistema.

Adicione os arquivos autorizados em public/assets e edite commercial.json. Os caminhos devem começar com /assets/. Exemplo de estrutura, substituindo pelos arquivos reais:

    {
      "brandImage": "/assets/marca.svg",
      "faviconImage": "",
      "heroImage": "/assets/inicio.webp",
      "featureImages": ["/assets/clientes.webp", "/assets/veiculos.webp"],
      "email": "",
      "whatsapp": "",
      "pricingApproved": false,
      "monthlyPrice": "",
      "implementationPrice": ""
    }

A ordem das capturas é clientes, veículos, ordens de serviço, orçamentos, checklists, estoque, financeiro, funcionários, agenda e relatórios. Use uma string vazia para uma captura ausente. Imagens não configuradas mantêm as ilustrações. Remova dados pessoais de todas as capturas antes de disponibilizá-las.

Informe o e-mail oficial e o WhatsApp com código do país e DDD, apenas dígitos. Os links comerciais aparecem quando configurados. Os preços só aparecem após pricingApproved ser true e ambos os valores estarem preenchidos. O programa de fundadoras permanece apresentado como previsto até aprovação formal das condições.

## Solicitações comerciais

O formulário valida os dados no navegador e no servidor. As solicitações são gravadas em data/leads.ndjson, uma linha JSON por solicitação. O arquivo não é servido pelo site. O servidor precisa de permissão de escrita nesse diretório. A variável LEADS_DIR permite escolher um diretório privado persistente fora da pasta pública.

Não há envio automático de e-mail ou WhatsApp. A equipe deve definir quem recebe e acompanha os registros. Antes de abrir o site ao público, configure armazenamento persistente protegido, acesso restrito, política de retenção e backups. Em ambientes com várias instâncias, substitua o arquivo e o limitador em memória por serviços compartilhados adequados.

## Publicação

Não foi feita publicação. Após autorização e definição do domínio, hospede o processo Node atrás de um proxy HTTPS. Configure as variáveis de ambiente:

- PORT: porta do processo, padrão 3000.
- HOST: endereço de escuta, padrão 127.0.0.1. Em contêiner, use o endereço exigido pela hospedagem.
- SITE_ORIGIN: origem pública definitiva, por exemplo https://dominio-da-empresa.com, sem caminho. Habilita URL canônica, Open Graph URL, sitemap e rastreamento em robots.txt. Sem essa configuração, o rastreamento fica desabilitado.
- LEADS_DIR: diretório privado persistente para os registros.

Configure o proxy e a proteção contra abuso para a hospedagem escolhida. O limitador integrado considera o endereço da conexão e, atrás de proxy, pode agrupar visitantes. Valide HTTPS, entrega dos registros, links, acessibilidade e dispositivos reais antes da abertura.

## Pendências

- Marca oficial, favicon e capturas reais autorizadas do AUREVON Auto.
- Domínio definitivo, e-mail e número oficial de WhatsApp.
- Responsável pelo atendimento e política de retenção dos dados.
- Aprovação dos preços e das condições do programa de oficinas fundadoras.
- Revisão e aprovação dos textos de privacidade e termos de uso para a operação real.

O site não modifica nem se conecta ao sistema administrativo das oficinas.
