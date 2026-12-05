// A selection/request owns its token before any asynchronous read begins.
export function createExtractionController({extract,hash,preview,resetPreview,render}) {
  let epoch=0;
  function invalidate(message='Selection changed. Read the selected input when ready.') { epoch++; resetPreview(); render(message); return epoch; }
  async function load(read) {
    const token=invalidate('Reading selected bytes…');
    try {
      const bytes=await read();
      if(token!==epoch)return;
      if(!(bytes instanceof Uint8Array)||bytes.length>200000)throw new Error('Rejected: maximum 200000 bytes.');
      const result=extract(bytes);
      if(token!==epoch)return;
      preview(bytes,result);
      const sha256=await hash(bytes);
      if(token!==epoch)return;
      render({...result,bytes:bytes.length,sha256});
    } catch(error) { if(token===epoch){resetPreview();render(error.message);} }
  }
  return {invalidate,load};
}
