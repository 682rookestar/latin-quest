import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
execFileSync("/Applications/Docker.app/Contents/Resources/bin/docker",
  ["exec", "-i", "supabase_db_latin-quest-qa", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"],
  { input: readFileSync(new URL("./temple.sql", import.meta.url)), stdio: ["pipe","inherit","inherit"] });
