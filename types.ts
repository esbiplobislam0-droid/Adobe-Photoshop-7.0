
export interface ArchiveFile {
  name: string;
  source: string;
  format: string;
  size?: number;
  mtime?: number;
  md5?: string;
  sha1?: string;
  btih?: string;
  crc32?: string;
  filecount?: number;
}

export interface ManifestData {
  files: ArchiveFile[];
  totalSize: number;
  fileTypes: Record<string, number>;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
