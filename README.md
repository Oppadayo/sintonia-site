# Sintonia: página de download

Página pública de download do Sintonia, publicada pelo Netlify. O código do app não fica aqui.

Os instaladores ficam nas [versões deste repositório](https://github.com/Oppadayo/sintonia-site/releases). A página lê a
última versão pela API do GitHub e aponta o botão principal para o instalador do sistema de quem visita.

## Rodando

```bash
npm install
npm run dev      # página local com recarga automática
npm run build    # gera dist/, a pasta que o Netlify publica
```

## Publicando uma versão do app

1. No repositório do app, rode `npm run tauri build`.
2. Aqui, em **Releases → Draft a new release**, crie uma tag (por exemplo `v0.1.1`) e anexe os instaladores de
   `src-tauri/target/release/bundle/` (`.exe`/`.msi`, `.dmg`, `.AppImage`/`.deb`/`.rpm`).
3. Publique. A página passa a mostrar a nova versão sem precisar de outro deploy.

A demo do topo é feita com o kit do stageshow (`kit/`) e fica em `demo/`.
