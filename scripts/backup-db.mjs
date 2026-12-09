import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const source = path.join(process.cwd(), "data", "fitcontrol.db");
if (!fs.existsSync(source)) {
  console.error("Banco de dados não encontrado. Inicie a aplicação antes de gerar o backup.");
  process.exit(1);
}

const directory = path.join(process.cwd(), "backups");
fs.mkdirSync(directory, { recursive: true });
const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 16);
const destination = path.join(directory, `fitcontrol-${stamp}.db`);

const db = new DatabaseSync(source, { readOnly: true });
db.exec(`VACUUM INTO '${destination.replaceAll("'", "''")}'`);
db.close();

console.log(`Backup criado: ${destination}`);
