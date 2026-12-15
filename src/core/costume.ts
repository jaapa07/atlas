export const costume = ['prop_bolsa','prop_manto','prop_rosa','prop_diadem'];
export function wearing(name:string,level:number):boolean {
  const i=costume.indexOf(name);
  return i>=0 && level>=i+2;
}
