class _3DObject {
	constructor(name){
		this.name = name;
		this.renderable=false;
		this.prefix=""
		this.moveable=false
		this.saved=false
	}

	filterObjectsByProperty(property,value){
		return this.uniforms.filter(obj=>obj[property]===value)
	}

	addChild(child){
		this.children.push(child)
	}

	checkName(namev){
		var result = _OBJECTARRAY.find(({ name }) => name === namev);
		return result
	}
	setName(n){
		var x=0
		while(x<10){
			if (this.checkName(n)==undefined)break
			x+=1
			n=this.name+x
		}
		return this;
	}

}

class Modal2 extends _3DObject{
	constructor(name,meshData,sect){
		super(name)
		this.fullindex=0
		this.parent=0;
		this.renderable=true
		this.transform = new Transform();
		this.mesh = meshData;
		this.uid=[]
		this.moveable =true;
		this.shader =null
		this.materials = []
		this.uniforms=[]
		
		_OBJECTARRAY.push(this)
	//	this.uid=Colors.idToColor(_OBJECTARRAY.length)

	}
	setUID(n){	this.uid=Colors.idToColor(n)}
	//--------------------------------------------------------------------------
	//Getters/Setters
	setScale(x,y,z){ this.transform.scale.set(x,y,z); return this; }
	setPosition(x,y,z){ 
		this.transform.position.set(x,y,z); 
		return this;
	 }
	setRotation(x,y,z){ this.transform.rotation.set(x,y,z); return this; }

	addScale(x,y,z){	this.transform.scale.x += x;	this.transform.scale.y += y;	this.transform.scale.y += y;	return this; }
	addPosition(x,y,z){	this.transform.position.x += x; this.transform.position.y += y; this.transform.position.z += z; return this; }
	addRotation(x,y,z){	this.transform.rotation.x += x; this.transform.rotation.y += y; this.transform.rotation.z += z; return this; }
	setShader(shdr){this.shader=shdr;if(this.material!=null)this.material.shader=shdr;return this}
	addMaterial(mat){this.materials.push(mat)}
	//--------------------------------------------------------------------------
	//Things to do before its time to render
	preRender(){ this.transform.updateMatrix();  return this; }
	render(){
		this.shader.activate()
		this.shader.setCameraMatrix(glCamera.viewMatrix)
		  this.shader.renderModal( this);
	}
}





	

