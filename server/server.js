const candidateDistPaths = [
  path.resolve(__dirname, "../client/dist"),
  path.resolve(__dirname, "client/dist"),
  path.resolve(process.cwd(), "client/dist"),
  path.resolve(process.cwd(), "../client/dist"),
];
const clientDistPath = candidateDistPaths.find((p) =>
  fs.existsSync(path.join(p, "index.html")),
);

if (clientDistPath) {
  app.use(express.static(clientDistPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
} else {
  console.warn(
    "Frontend build (index.html) not found. Checked:",
    candidateDistPaths,
  );
}
