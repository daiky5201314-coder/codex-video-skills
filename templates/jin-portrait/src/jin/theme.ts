export const colors = {
  paper:'#F4F3EA', ink:'#17352d', green:'#214e40', light:'#e4eddf',
  ivory:'#fffdf5', gold:'#8a5b28', sand:'#f3e7d1', lime:'#b9fa95', soft:'#cceeb3'
}
export const at=(time:number,start:number,length=.25)=>1-Math.pow(1-Math.min(1,Math.max(0,(time-start)/length)),3)
export const measure=(str:string)=>Array.from(str).reduce((n,c)=>n+(/[ -~]/.test(c)?.59:1),0)
export const box={x:654,y:1104,w:272,h:264}
export const fit=(str:string,size:number,width:number)=>Math.min(size,Math.floor(width/Math.max(1,measure(str))))
