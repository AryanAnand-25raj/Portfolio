// Keep all six links accessible without WebGL. No display photos are loaded.
export function LakeFallback({dark,room}:{dark:boolean;room:number}){
  const theme=dark?'dusk':'dawn';
  const base='/assets/'+(room<0?'lake':'house')+'-'+theme+'-4k.webp';
  return <div aria-hidden="true" className="lake-fallback"
    style={{background:'url('+base+') 65% center / cover'}}/>;
}
