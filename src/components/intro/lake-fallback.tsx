import {originals,plate} from './camera-path';

// Retain the selected exhibit and the mountain destination while the GPU
// is starting up, or when the browser cannot create a WebGL context.
export function LakeFallback({dark,room,outdoors}:{dark:boolean;room:number;outdoors:boolean}){
  const theme=dark?'dusk':'dawn';
  const base=outdoors?plate(dark):'/assets/'+(room<0?'lake':'house')+'-'+theme+'-4k.webp';
  return <div aria-hidden="true" className="lake-fallback"
    style={{background:'url('+base+') 65% center / cover'}}>
    {!outdoors&&room>=0&&<div className="fallback-display"
      style={{backgroundImage:'url(/assets/residence/'+originals[room]+'.webp)'}}/>}
  </div>;
}
