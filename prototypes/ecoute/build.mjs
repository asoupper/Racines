import { stripTypeScriptTypes } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
// Assemble the existing level definitions and rules in separate scopes, without a server.
const modules = ["roomBuilder", "lateRooms", "levels", "rules"];
export function bundle(names = modules) {
  return names
    .map((name) => {
      const js = stripTypeScriptTypes(read("../../src/engine/" + name + ".ts"));
      const exports = [...js.matchAll(/^export (?:function|const) (\w+)/gm)]
        .map((m) => m[1])
        .join(",");
      if (!exports) throw Error("Missing exports in " + name);
      const body = js
        .replace(/^import\s*\{[^}]*\}\s*from\s*['"].*?['"];?/gm, "")
        .replace(/^export /gm, "");
      return (
        "const {" +
        exports +
        "}=(()=>{\n" +
        body +
        "\nreturn {" +
        exports +
        "};})();"
      );
    })
    .join("\n");
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const page = read("index.html").replace(
    /<script type="module">[\s\S]*?\/\* ENGINE \*\//,
    () => "<script>\n" + bundle(),
  );
  writeFileSync("Racines-Ecoute.html", page);
}
