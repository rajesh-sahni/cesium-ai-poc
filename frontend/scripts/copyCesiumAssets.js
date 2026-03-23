const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const sourceDir = path.join(projectRoot, "node_modules", "cesium", "Build", "Cesium");
const targetDir = path.join(projectRoot, "public", "cesium");

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const copyDirRecursive = (source, target) => {
  ensureDir(target);
  const entries = fs.readdirSync(source, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(sourcePath, targetPath);
      continue;
    }

    fs.copyFileSync(sourcePath, targetPath);
  }
};

if (!fs.existsSync(sourceDir)) {
  console.error("Cesium source assets not found. Run npm install first.");
  process.exit(1);
}

copyDirRecursive(sourceDir, targetDir);
console.log("Cesium static assets copied to public/cesium");
