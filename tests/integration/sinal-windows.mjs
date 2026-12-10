// Só nos testes, no Windows (o harness.mjs põe com --import): lá o kill do Node encerra o app na hora, sem o SIGTERM.
// O harness manda "SIGTERM" pelo canal de mensagens, e o app recebe o sinal como no Linux (o shutdown do server.js:
// grava o que ficou para depois e sai com o process.exit, que também grava a cobertura).
process.channel?.unref();
process.on("message", (m) => {
  if (m === "SIGTERM") process.emit("SIGTERM", "SIGTERM");
});
