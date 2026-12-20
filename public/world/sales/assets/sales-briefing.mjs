/* Routes for the normal call to the morning meeting. Preserve stage shortcuts. */
const P=(x,z)=>({x,z});
export function briefingRoute(actor,seat,kitchenDoor){
 const d=actor.pos,x=d.x,z=d.z,id=actor.id;
 if(Math.hypot(x-seat.x,z-seat.z)<.20)return [];
 const inKitchen=x< -7.17;
 if(id==="lucia"||id==="eva"){
  const fromOutside=z<30.88?[...(Math.abs(x-5)>.17?[P(5,Math.max(28,z))]:[]),P(5,30.86),P(5,31.43),P(3.25,31.43),P(3.25,33.45),P(-5.55,33.45)]:[];
  const hall=inKitchen?[P(-9.20,z),P(-8.30,kitchenDoor),P(-5.55,kitchenDoor)]:fromOutside.length?fromOutside:
   x< -5.15?[]:[P(x<0?-1.76:1.75,z),P(x<0?-1.76:1.75,33.45),P(-5.55,33.45)];
  const tail=id==="lucia"?[P(-5.55,33.67),P(-1.74,33.67),P(-1.74,seat.z),P(seat.x,seat.z)]:
   [P(-5.55,39.74),P(seat.x,39.74),P(seat.x,seat.z)];
  return [...hall,...tail].filter((k,i,a)=>Math.hypot(k.x-(a[i-1]?.x??x),k.z-(a[i-1]?.z??z))>.15);
 }
 if(id==="bruno"){
  const approach=inKitchen?[P(-9.18,z),P(-8.26,kitchenDoor),P(-5.53,kitchenDoor),P(-5.53,33.62),P(1.65,33.62)]:z<30.88?[...(Math.abs(x-5)>.17?[P(5,Math.max(28,z))]:[]),P(5,30.86),P(5,31.43),P(3.24,31.43),P(3.24,33.30),P(1.65,33.30)]:[P(1.65,z)];
  return [...approach,P(1.65,39.67),P(seat.x,39.67),P(seat.x,seat.z)];
 }
 return null;
}
export function kitchenExitHasPriority(actor,lucia){
 // Eva waits inside while Lucía passes the shared doorway; their paths then diverge.
 return actor.id==="eva"&&actor.pos.x< -7.95&&lucia?.visible&&lucia.path.length&&lucia.pos.x>actor.pos.x-.43&&lucia.pos.x< -5.95;
}
