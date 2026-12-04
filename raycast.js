
class PointPlace{
    constructor(gl){
        const vs = `attribute vec3 aPos; uniform mat4 uMVP; uniform float uSize; void main(){ gl_Position = uMVP * vec4(aPos,1.0); gl_PointSize = uSize; }`;
        const fs= `precision mediump float; uniform vec3 uColor; void main(){ vec2 d = gl_PointCoord - 0.5; if(length(d)>0.5) discard; gl_FragColor = vec4(uColor,1.0); }`;
        this.gl=gl
        this.canvas=gl.canvas
        window.addEventListener('resize', this.resize); 
        var prog = gl.createProgram();
        gl.attachShader(prog, this.shader(gl,gl.VERTEX_SHADER,vs));
        gl.attachShader(prog, this.shader(gl,gl.FRAGMENT_SHADER,fs));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        this.aPos = gl.getAttribLocation(prog,'aPos');
        this.uMVP = gl.getUniformLocation(prog,'uMVP');            
        this.uSize = gl.getUniformLocation(prog,'uSize');
        this.uColor = gl.getUniformLocation(prog,'uColor');
        this.target=[0,0,0]
        
        this.proj; this.view; this.mvp
        
        this.radius=14
        this.theta=0.6
        this.phi=1.1;
        this.isDown=false
        this.lastX=0
        this.lastY=0
        this.downX=0
        this.downY=0
        this.downT=0
   
        this.points = [];
        this.COLORS=[[0,0.82,1],[1,0.35,0.48],[1,0.79,0.3],[0.48,1,0.43]];
        this.pointBuffer=gl.createBuffer(), this.lineBuffer=gl.createBuffer();
        this.canvas.addEventListener('pointerdown',this.pointerDown.bind(this),false)
        this.canvas.addEventListener('pointermove',this.pointerMove.bind(this),false)
        this.canvas.addEventListener('pointerup',this.pointerUp.bind(this),false)
   }
   
    shader(gl ,type,src){ 
        const s=gl.createShader(type); 
        gl.shaderSource(s,src); 
        gl.compileShader(s); 
        return s; 
      }
        
     sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2] ]}
     add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]] }
     dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
     cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
     norm(a){const l=Math.hypot(...a)||1; return [a[0]/l,a[1]/l,a[2]/l]}
     scale(a,s){return [a[0]*s,a[1]*s,a[2]*s]}

perspective(fov,aspect,near,far){
  const f=1/Math.tan(fov/2); const nf=1/(near-far);
  return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
}

lookAt(eye,target,up){
  const z=this.norm(this.sub(eye,target)), x=this.norm(this.cross(up,z)), y=this.cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -this.dot(x,eye),-this.dot(y,eye),-this.dot(z,eye),1]);
}

 mul(a,b){
  const o=new Float32Array(16);
  for(let c=0;c<4;c++) for(let r=0;r<4;r++){
    o[c*4+r]=a[0*4+r]*b[c*4+0]+a[1*4+r]*b[c*4+1]+a[2*4+r]*b[c*4+2]+a[3*4+r]*b[c*4+3];
  } return o;
}

invert(m){
  const inv=new Float32Array(16); const a=m;
  inv[0]=a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
  inv[4]=-a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  inv[8]=a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
  inv[12]=-a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  inv[1]=-a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
  inv[5]=a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  inv[9]=-a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
  inv[13]=a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  inv[2]=a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
  inv[6]=-a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  inv[10]=a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
  inv[14]=-a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  inv[3]=-a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
  inv[7]=a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  inv[11]=-a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
  inv[15]=a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  let det=a[0]*inv[0]+a[1]*inv[4]+a[2]*inv[8]+a[3]*inv[12]; det=1/det;
  for(let i=0;i<16;i++) inv[i]*=det; return inv;
}

eyePos(){
    
  return [
    this.target[0]+this.radius*Math.sin(this.phi)*Math.sin(this.theta),
    this.target[1]+this.radius*Math.cos(this.phi),
    this.target[2]+this.radius*Math.sin(this.phi)*Math.cos(this.theta)
  ];
}

updateMatrices(){
  this.proj = this.perspective(60*Math.PI/180, this.canvas.clientWidth/this.canvas.clientHeight, 0.1, 1000);
  this.view = this.lookAt(this.eyePos(), this.target, [0,1,0]);
  this.mvp = this.mul(this.proj, this.view);
}
 
rayFromTap(clientX,clientY){
  const rect=this.gl.canvas.getBoundingClientRect();
  const ndcX=((clientX-rect.left)/rect.width)*2-1;
  const ndcY=-((clientY-rect.top)/rect.height)*2+1;
  this.updateMatrices();
  const inv=this.invert(this.mvp);
  
  const near=this.unproject(ndcX,ndcY,-1), far=unproject(ndcX,ndcY,1);
  const dir=this.norm(sub(far,near));
  const eye=this.eyePos();
  const camDir=this.norm(sub(this.target,eye));
  const normal=this.scale(camDir,-1);
  const t=this.dot(sub(this.target,eye),normal)/this.dot(dir,normal);
  return add(eye, this.scale(dir,t));
}

unproject(x,y,z){
    const v=[x,y,z,1]; const o=[0,0,0,0];
    for(let r=0;r<4;r++) o[r]=this.inv[r]*v[0]+this.inv[4+r]*v[1]+this.inv[8+r]*v[2]+this.inv[12+r]*v[3];
    return [o[0]/o[3],o[1]/o[3],o[2]/o[3]];
  }
  
 pointerDown(e){
      this.isDown=true; 
      this.lastX=e.clientX;
      this.lastY=e.clientY; this.downX=e.clientX;
      this.downY=e.clientY; 
      this.downT=Date.now();
  this.canvas.setPointerCapture(e.pointerId);
}
pointerMove(e){
  if(!this.isDown) return;
  const dx=e.clientX-this.lastX, dy=e.clientY-this.lastY; this.lastX=e.clientX; this.lastY=e.clientY;
  this.theta-=dx*0.005;
  this.phi=Math.min(Math.max(0.1,this.phi-dy*0.005),Math.PI-0.1);
};

pointerUp(e){
  this.isDown=false;
  const moved=Math.hypot(e.clientX-this.downX,e.clientY-this.downY);
  if(moved<6 && Date.now()-this.downT<250){
    this.points.push(this.rayFromTap(e.clientX,e.clientY));
  }
}
//canvas.addEventListener('wheel',e=>{ e.preventDefault(); radius=Math.min(40,Math.max(3,radius+e.deltaY*0.01)); },{passive:false});
draw(gl){
  thus.updateMatrices(); 
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(prog);
  gl.uniformMatrix4fv(uMVP,false,mvp);
  if(this.points.length){
    gl.bindBuffer(gl.ARRAY_BUFFER,pointBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points.flat()),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,0,0);
    gl.uniform1f(uSize,26);
    this.points.forEach((p,i)=>{
      const c=COLORS[i%COLORS.length];
      gl.uniform3f(uColor,c[0],c[1],c[2]);
      gl.drawArrays(gl.POINTS,i,1);
    });
    if(this.points.length>1){
      gl.bindBuffer(gl.ARRAY_BUFFER,lineBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points.flat()),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,0,0);
      gl.uniform3f(uColor,1,1,1); gl.uniform1f(uSize,1);
      gl.drawArrays(gl.LINE_STRIP,0,this.points.length);
    }
  }
  requestAnimationFrame(draw);
}
  
}
