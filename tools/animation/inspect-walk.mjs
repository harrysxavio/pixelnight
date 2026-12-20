// Decode the project's RGBA8 rows with Node alone, without native npm modules.
import {inflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

function rgba(png){
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),1280);
  assert.equal(png.readUInt32BE(20),80);
  assert.equal(png.subarray(24,29).toString('hex'),'0806000000','Exportar RGBA8 sin entrelazar');
  const chunks=[];
  for(let i=8;i+12<=png.length;){
    const length=png.readUInt32BE(i);
    if(png.toString('ascii',i+4,i+8)==='IDAT')chunks.push(png.subarray(i+8,i+8+length));
    i+=length+12;
  }
  const stride=1280*4, size=(stride+1)*80;
  const data=inflateSync(Buffer.concat(chunks),{maxOutputLength:size});
  assert.equal(data.length,size);
  const out=Buffer.alloc(stride*80);
  for(let y=0;y<80;y++){
    const filter=data[y*(stride+1)];
    assert.ok(filter<=4);
    for(let x=0;x<stride;x++){
      const i=y*stride+x,a=x>=4?out[i-4]:0,b=out[i-stride]||0,c=x>=4?out[i-stride-4]||0:0;
      const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);
      const paeth=da<=db&&da<=dc?a:db<=dc?b:c;
      out[i]=data[i+y+1]+[0,a,b,(a+b)>>1,paeth][filter];
    }
  }
  return out;
}

export function inspect(png){
  const pixels=rgba(png);
  return Array.from({length:16},(_,f)=>{
    let bottom=-1,mask='',count=0;
    for(let y=0;y<80;y++)for(let x=0;x<80;x++){
      const visible=pixels[(1280*y+80*f+x)*4+3]>=128;
      mask+=visible?'1':'0';
      if(visible){bottom=y;count++}
    }
    assert.ok(count>0&&count<6400,'Celda vacía u opaca F'+(f+1));
    return {mask,bottom,count};
  });
}

// A repeated snippet can fill 16 slots without describing a complete step.
export function validate(frames,{ground=null,minimum=5}={}){
  const silhouettes=new Set(frames.map(f=>f.mask)).size;
  assert.ok(silhouettes>=minimum,'Pocas siluetas distintas: '+silhouettes);
  for(const period of [1,2,3,4]){
    assert.ok(frames.some((f,i)=>i>=period&&f.mask!==frames[i-period].mask),'Bloque repetido de '+period);
  }
  if(ground!==null)frames.forEach((f,i)=>assert.equal(f.bottom,ground,'Base incorrecta en F'+(i+1)));
  return silhouettes;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const frames=inspect(readFileSync(process.argv[2]));
  console.log('Última fila visible:',frames.map(f=>f.bottom).join(','));
  console.log('Siluetas:',validate(frames,{ground:process.argv[3]===undefined?null:Number(process.argv[3])}));
}
