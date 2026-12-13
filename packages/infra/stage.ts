export const deploymentTarget = (stage: string, destroy: boolean) => {
  const pr = /^pr-[1-9]\d{0,8}$/u.test(stage);
  const preview = pr || stage === "preview";
  if (!preview && stage !== "production" && stage !== "local") {
    throw new Error("Expected production, preview, local or pr-<number>");
  }
  if (destroy && !preview && stage !== "local") {
    throw new Error("Production destruction is disabled");
  }
  const suffix = preview ? `-${stage}` : "";
  const web = `ghn-web${suffix}`;
  const server = `ghn-server${suffix}`;
  return {
    apiOrigin: preview
      ? `https://${server}.rocktown-labs.workers.dev`
      : "https://api.glowinghousenumbers.com",
    database: preview ? `ghn${suffix}` : "ghn-database-newrgm",
    pr,
    preview,
    server,
    web,
    webOrigin: preview
      ? `https://${web}.rocktown-labs.workers.dev`
      : "https://glowinghousenumbers.com",
  };
};
