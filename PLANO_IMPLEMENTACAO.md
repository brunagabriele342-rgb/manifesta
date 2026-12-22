# Manifesta: plano de implementação

## Arquitetura
HTML, CSS e JavaScript puros. Uma função `render()`, delegação de eventos com `data-a`, texto do usuário sempre escapado.

## Dados e armazenamento
`localStorage`, chave `manifesta-v2`: assumptions, tasks, logs, states, weeklyFocus, letters, media, sub, game, dd.

## Abas
- Schedule: semana, checklist diário, estado do dia, foco semanal.
- Explore: quatro enigmas e a revelação.
- Media: links de YouTube, Spotify, áudio e vídeo.
- Create: subliminal ao vivo (voz e texto).
- Letters: modelos, rascunho, salvar, editar, excluir.
- Assumptions: criar, editar, excluir.

## PWA e offline
Manifest standalone e service worker network-first. Exige HTTPS ou localhost. Offline não carrega embeds, links externos nem a fonte.

## Falta implementar (pedido no escopo)
Visão mensal e foco mensal; tarefas por dia específico ou semanais e edição de tarefas; uploads em IndexedDB; trilha da semana/mês; fotos e vision board; música de fundo no gerador; configuração de lembretes.

## Ideias futuras
Backup em JSON, mais exercícios, playlists, timer de sono, temas.

## Vision Boards
`boards.js`: metadados em `S.boards`, imagens enviadas em IndexedDB (`manifesta-media`, store `f`), máx. 1200px, JPEG 0.8. Imagens por URL exigem internet. Pendente: associar música da semana/mês a um board.
