import fs from "node:fs";
import path from "node:path";

const directory = path.join(process.cwd(), "data");
const files = ["fitcontrol.db", "fitcontrol.db-wal", "fitcontrol.db-shm"];

let removed = 0;
for (const file of files) {
  const target = path.join(directory, file);
  if (fs.existsSync(target)) {
    fs.rmSync(target);
    removed += 1;
  }
}

if (removed === 0) {
  console.log("Nenhum banco local encontrado. Os dados de demonstração serão criados no próximo start.");
} else {
  console.log("Banco removido. Os dados de demonstração serão recriados no próximo start.");
}
