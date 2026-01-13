
import { ArchiveFile, ManifestData } from '../types';

export const parseManifestXML = (xmlString: string): ManifestData => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, "text/xml");
  const fileNodes = xmlDoc.getElementsByTagName("file");
  
  const files: ArchiveFile[] = [];
  let totalSize = 0;
  const fileTypes: Record<string, number> = {};

  for (let i = 0; i < fileNodes.length; i++) {
    const node = fileNodes[i];
    const name = node.getAttribute("name") || "unknown";
    const source = node.getAttribute("source") || "unknown";
    
    const getVal = (tagName: string) => node.getElementsByTagName(tagName)[0]?.textContent || undefined;
    
    const size = parseInt(getVal("size") || "0", 10);
    const format = getVal("format") || "Unknown";
    
    const file: ArchiveFile = {
      name,
      source,
      format,
      size: isNaN(size) ? 0 : size,
      mtime: parseInt(getVal("mtime") || "0", 10),
      md5: getVal("md5"),
      sha1: getVal("sha1"),
      btih: getVal("btih"),
      crc32: getVal("crc32"),
      filecount: parseInt(getVal("filecount") || "0", 10),
    };

    files.push(file);
    totalSize += file.size || 0;
    fileTypes[format] = (fileTypes[format] || 0) + 1;
  }

  // Remove duplicates by name if any (the prompt had some repeated entries)
  const uniqueFiles = Array.from(new Map(files.map(f => [f.name, f])).values());

  return {
    files: uniqueFiles,
    totalSize,
    fileTypes
  };
};

export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};
