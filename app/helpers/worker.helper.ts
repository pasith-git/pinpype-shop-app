import url from "node:url";
export function createWorker() {
  return new Worker(
    new url.URL(new URL("~/assets/workers/worker.ts?worker", import.meta.url), import.meta.url),
    {
      type: "module",
    },
  );
}
