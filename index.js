process.on("uncaughtException", (error) => {
  console.error("Erro inesperado no Guia do Mac:", error);
  process.exitCode = 1;
});

process.on("unhandledRejection", (error) => {
  console.error("Erro inesperado em uma operação do Guia do Mac:", error);
  process.exitCode = 1;
});

require("./server.js");
