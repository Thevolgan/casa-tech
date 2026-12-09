# Minha casa — painel web com planta interativa

Painel para controlar pelo navegador (ou como app no iPhone) as luzes, a tomada e os
ares-condicionados da casa, e ver as aberturas da porta da frente. Fala com os aparelhos
pela nuvem Tuya (a mesma do app Smart Life).

```
netlify.toml              configuração do Netlify (não precisa mexer)
package.json
netlify/functions/tuya.mjs ponte segura com a nuvem Tuya (guarda as chaves e confere o PIN)
public/                   o site
  index.html, app.js, styles.css
  config.js               ← o ÚNICO arquivo que você edita (IDs dos aparelhos, planta, cenas)
  plantas/                imagens do térreo e do 1º andar
```

> Publique a pasta inteira. Arrastar só a pasta `public` ou o `index.html` para o
> Netlify mostra a tela, mas não controla nada: a função da Tuya não sobe assim.

## Passo a passo

1. **Smart Life** — remova os aparelhos do Mibo / Elgin / Midea e pareie no Smart Life
   (Wi-Fi 2,4 GHz). O interruptor triplo (Cozinha/Lustre/Garagem) fica no Mibo.
2. **Tuya** — em platform.tuya.com: Cloud → Development → Create Cloud Project
   (Industry e Development Method: Smart Home; Data Center: **Western America**).
   Anote **Access ID** e **Access Secret** (aba Overview). Em Devices → Link App Account,
   leia o QR Code com o Smart Life (aba Eu → ícone de escanear).
3. **Netlify** — suba esta pasta num repositório privado do GitHub e, no Netlify,
   Add new site → Import an existing project → GitHub. Ou, no PowerShell, dentro da pasta:
   `npx netlify-cli login` e `npx netlify-cli deploy --prod`.
4. **PIN e variáveis** — invente um PIN (8+ letras e números). No Netlify, em
   Site configuration → Environment variables, crie:

   | Variável | Valor |
   | --- | --- |
   | `TUYA_CLIENT_ID` | Access ID |
   | `TUYA_CLIENT_SECRET` | Access Secret |
   | `APP_PIN` | seu PIN |
   | `TUYA_ENDPOINT` (opcional) | `https://openapi.tuyaus.com` |

   Depois: Deploys → Trigger deploy. No site: ⚙️ Ajustes → digite o PIN → Salvar PIN.
5. **IDs** — no site, ⚙️ Ajustes → Descobrir dispositivos. Cole cada `id` em `DEVICES`
   no `public/config.js` e confira os códigos (`switch_1`, `switch_2`, `temp_set`,
   `doorcontact_state`...). Aparelho que não entrar na Tuya: `app: 'midea'` ou `app: 'elgin'`.
6. **iPhone** — Safari → Compartilhar → Adicionar à Tela de Início.

Dicas: `?demo=1` no fim do endereço abre a demonstração; `?editar=1` mostra as coordenadas
do ponto tocado na planta. Para tirar o acesso de todos os aparelhos, troque o `APP_PIN`
e faça um novo deploy.
