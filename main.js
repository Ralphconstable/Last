function main(){
  _OBJECTARRAY=[]
  var dim =document.getElementById("glDiv")
  var h =window.getComputedStyle(document.getElementById('navbar')).getPropertyValue('height')
  document.getElementById('sep').style.height=h
  
 glCanvas=new webglCanvas(window.innerWidth,window.innerHeight)
 
  glCanvas.setClearColor(0.5,0.5,0.5)
  glCanvas.clear()
  glCamera= new Camera(glCanvas.gl)
glCamera.transform.position.set(0,0,8);
			glCameraCtrl = new CameraController(glCanvas.gl,glCamera);
 // var shader=ShaderFactory.makeShader(glCanvas.gl,"vertex_shader","fragment_shader")
  //var ptshader=new Shader(glCanvas.gl,VS,FS)
  document.getElementById("glDiv").appendChild(glCanvas.canvas)
  //new Modal2('Quad',Primatives.Quad.createMesh(glCanvas.gl,2,1,1,0,0,0)).setShader(shader)
//  new Modal2('lathe',Primatives.Lathe.createMesh(glCanvas.gl,[[-.5,0,0],[-.5,.2,0]],0,2*Math.PI ,10,false,true)).setShader(shader)
  //  this.addBlocks()
  new PointPlace(glCanvas.gl)
RLoop = new RenderLoop(onRender,30).start();
}

function addBlocks(){
      var p = new Section(document.getElementById('content'),'Shaders')
       p = new Section(document.getElementById('content'),'Models')
       p=new Section(document.getElementById('content'),'Models')
 }
 
screen.orientation.addEventListener("change", (event) => {
  		const type = event.target.type;
  		const angle = event.target.angle;
		glCanvas.resize(window.innerWidth,window.innerHeight)
		 
		onRender(30)

	});

function onRender(dt){
	glCamera.updateViewMatrix();
	glCanvas.clear()
	for(var i=0;i<_OBJECTARRAY.length;i++){
		var curObj=_OBJECTARRAY[i]
		if(curObj.renderable){		
		  curObj.render(false,glCanvas.gl,i)
		}
	}  
}



