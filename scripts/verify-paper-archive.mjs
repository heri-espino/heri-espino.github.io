// Compatibility entry point for the source-driven structural validator.
import { spawnSync } from "node:child_process";
const result = spawnSync(process.env.PYTHON || "python3", ["scripts/verify-site-structure.py", "--archive", process.argv[2] || "_site"], { stdio: "inherit" });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
