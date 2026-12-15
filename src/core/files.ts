// Optional offline map produced by tools/portable.mjs. Web builds keep native URLs.
export function localFile(url:string):string {
  const files=(globalThis as typeof globalThis & {__atlasFiles?:Record<string,string>}).__atlasFiles;
  if(!files || /^(data|blob):/.test(url))return url;
  return files[url.split('/').pop()!] ?? url;
}
