import {home17} from '../../frontend/dashboard/home17.mjs'
import {journeys17} from '../navigation/journeys17.mjs'
import {signals17} from '../navigation/signals17.mjs'
import {studio17} from '../maps/3d/studio17.mjs'
import {platform17} from '../../frontend/pwa/platform17.mjs'

export function launch17(ctx){
 const {api,$,pref,button:b,pages,actions}=ctx
 const options=()=>pref().v17??={}
 const enter=id=>{ctx.close();api.s.reveal();if(id)ctx.show(id)}
 const stack=items=>'<div class="tiles16">'+items.map(([key,title])=>b(key,title)).join('')+'</div>'
 const modules=[['journeys17','Build a walk'],['compare17','Compare paths'],['doors17','Doors & gates'],['signals17','GPS coach'],['scene17','3D studio'],['sun17','Sun & shadow'],['floors17','Floor workshop'],['storage17','Offline & recovery'],['keys17','Keyboard controls'],['custom17','Dashboard layout']]
 pages.studio17=['Map tools',c=>{c.innerHTML=stack(modules)+b('personal','My campus')+b('desk','All map tools')}]
 actions.floors17=()=>{ctx.tools('floors');if($('work17')){$('work17').open=true;$('work17').scrollIntoView({block:'start'})}}
 $('otherMenu').insertAdjacentHTML('afterbegin',b('studio17','Map tools'))
 api.s.parkedPin17=()=>ctx.user().pin?.xy
 const base={...ctx,options,enter,stack,modules}
 platform17(base);journeys17(base);signals17(base);studio17(base);home17(base)
 const old=api.s.refresh16
 api.s.refresh16=()=>{old();api.s.refresh17?.();api.s.cancel17?.()}
}
