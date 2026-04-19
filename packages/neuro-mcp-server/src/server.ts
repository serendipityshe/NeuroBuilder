export interface NeuroMcpServerOptions {
  dataDir: string;
}

export function createNeuroMcpServer(options: NeuroMcpServerOptions): {
  dataDir: string;
  status: "skeleton";
} {
  return {
    dataDir: options.dataDir,
    status: "skeleton"
  };
}
