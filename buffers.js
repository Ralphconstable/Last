//--------------------------------------------------
// Global Constants 
//--------------------------------------------------
const ATTR_POSITION_NAME	= "a_position";
const ATTR_POSITION_LOC		= 0;
const ATTR_NORMAL_NAME		= "a_norm";
const ATTR_NORMAL_LOC		= 1;
const ATTR_UV_NAME			= "a_uv";
const ATTR_UV_LOC			= 2;

	/*gl.fCreateArrayBuffer = function(floatAry,isStatic){
		if(isStatic === undefined) isStatic = true; //So we can call this function without setting isStatic

		var buf = this.createBuffer();
		this.bindBuffer(this.ARRAY_BUFFER,buf);
		this.bufferData(this.ARRAY_BUFFER, floatAry, (isStatic)? this.STATIC_DRAW : this.DYNAMIC_DRAW );
		this.bindBuffer(this.ARRAY_BUFFER,null);
		return buf;
}*/

	//...................................................

function fCreateMeshVAOByLocation(name,aryInd,aryVert,vertLen,stride,offset){ //TODO : ADDED VERT LEN
	var rtn = { drawMode:gl.TRIANGLES };

	//Create and bind vao
	rtn.vao = gl.createVertexArray();															
	gl.bindVertexArray(rtn.vao);	//Bind it so all the calls to vertexAttribPointer/enableVertexAttribArray is saved to the vao.
	if(aryVert !== undefined && aryVert != null){
		rtn.bufVertices = gl.createBuffer();													//Create buffer...
		rtn.vertexComponentLen = vertLen || 3;													//How many floats make up a vertex
		rtn.vertexCount = aryVert.length / rtn.vertexComponentLen;								//How many vertices in the array

		gl.bindBuffer(gl.ARRAY_BUFFER, rtn.bufVertices);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(aryVert), gl.STATIC_DRAW);		//then push array into it.
		gl.enableVertexAttribArray(0);										//Enable Attribute location
		gl.vertexAttribPointer(0,rtn.vertexComponentLen,gl.FLOAT,false,8*4,0);
		 //Put buffer at location of the vao
		gl.enableVertexAttribArray(1);										//Enable Attribute location					//Put buffer at location of the vao\
		gl.vertexAttribPointer(1,rtn.vertexComponentLen,gl.FLOAT,false,8*4,3*4);

		gl.enableVertexAttribArray(2);										//Enable Attribute location					//Put buffer at location of the vao\
		gl.vertexAttribPointer(2,rtn.vertexComponentLen,gl.FLOAT,false,8*4,6*4);
	
	}
	//Setup Index.
	if(aryInd !== undefined && aryInd != null){
	rtn.bufIndex = gl.createBuffer();
	rtn.indexCount = aryInd.length;
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rtn.bufIndex);  
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(aryInd), gl.STATIC_DRAW);
	
	//gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null); //TODO REMOVE gl AND ADD TO CLEANUP
}

//Clean up
gl.bindVertexArray(null);					//Unbind the VAO, very Important. always unbind when your done using one.
gl.bindBuffer(gl.ARRAY_BUFFER,null);	//Unbind any buffers that might be set
if(aryInd != null && aryInd !== undefined)  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);

gl.mMeshCache[name] = rtn;
return rtn;
}

//Turns arrays into GL buffers, then setup a VAO that will predefine the buffers to standard shader attributes.
function fCreateMeshVAO(gl,name,aryInd,aryVert,aryNorm,aryUV,vertLen){ //TODO : ADDED VERT LEN
	var rtn = { drawMode:gl.TRIANGLES };

	//Create and bind vao
	rtn.vao = gl.createVertexArray();															
	gl.bindVertexArray(rtn.vao);	//Bind it so all the calls to vertexAttribPointer/enableVertexAttribArray is saved to the vao.

	//.......................................................
	//Set up vertices
	if(aryVert !== undefined && aryVert != null){
		rtn.bufVertices = gl.createBuffer();													//Create buffer...
		rtn.vertexComponentLen = vertLen || 3;													//How many floats make up a vertex
		rtn.vertexCount = aryVert.length / rtn.vertexComponentLen;								//How many vertices in the array

		gl.bindBuffer(gl.ARRAY_BUFFER, rtn.bufVertices);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(aryVert), gl.STATIC_DRAW);		//then push array into it.
		gl.enableVertexAttribArray(ATTR_POSITION_LOC);										//Enable Attribute location
		//gl.vertexAttribPointer(ATTR_POSITION_LOC,3,gl.FLOAT,false,0,0);						//Put buffer at location of the vao\
		gl.vertexAttribPointer(ATTR_POSITION_LOC,rtn.vertexComponentLen,gl.FLOAT,false,0,0);
		 //Put buffer at location of the vao
	}

	//.......................................................
	//Setup normals
	if(aryNorm !== undefined && aryNorm != null){
		rtn.bufNormals = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, rtn.bufNormals);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(aryNorm), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(ATTR_NORMAL_LOC);
		gl.vertexAttribPointer(ATTR_NORMAL_LOC,3,gl.FLOAT,false, 0,0);
		
	}

	//.......................................................
	//Setup UV
	if(aryUV !== undefined && aryUV != null){
		rtn.bufUV = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, rtn.bufUV);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(aryUV), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(ATTR_UV_LOC);
		gl.vertexAttribPointer(ATTR_UV_LOC,2,gl.FLOAT,false,0,0);	//UV only has two floats per component

	}

	//.......................................................
	//Setup Index.
	if(aryInd !== undefined && aryInd != null){
		rtn.bufIndex = gl.createBuffer();
		rtn.indexCount = aryInd.length;
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rtn.bufIndex);  
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(aryInd), gl.STATIC_DRAW)
	}

	//Clean up
	gl.bindVertexArray(null);					//Unbind the VAO, very Important. always unbind when your done using one.
	gl.bindBuffer(gl.ARRAY_BUFFER,null);	//Unbind any buffers that might be set
	if(aryInd != null && aryInd !== undefined)  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
	
	gl.mMeshCache[name] = rtn;
	return rtn;
}




class BOTEX {
	static create(out){
		out.id = gl.createTexture();
		return this;
	}

	static flip(out,yn) {
	 
		if(yn == true) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, yn);
		return this
	}

	static setImage(out,img){
		try {											//Set text buffer for work
		 	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
			
		} 
		catch(e){('noimage')}
	
		return this;
	}

	static setParamaters(){
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);					//Setup up scaling
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);	//Setup down scaling
		gl.generateMipmap(gl.TEXTURE_2D);	//Precalc different sizes of texture for better quality rendering.

	
		return this;
	}

	static activate(out,name){
		gl.bindTexture(gl.TEXTURE_2D, out.id);

		return this;
	}
	static deactivate(out,name){ 
		gl.bindTexture(gl.TEXTURE_2D,null);									//Unbind
		gl.mTextureCache[name] = out.id;											//Save ID for later unloading
	
	//	if(doYFlip == true) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);	//Stop flipping 
		return this;
	}

	static loadTexture(name,img){
		var rtn={}
		
	  try { 
		BOTEX.create(rtn)
			.flip(rtn,true)
			.activate(rtn)	
			.setImage(rtn,img)
			.setParamaters()
		  .deactivate(rtn,name)
	  }
	  catch(e){alert(e.message+" fail")}

		return rtn;

	}


}

//FrameBuffer Object
class FBO{
	static create(out){
		out.id = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, out.id);
		
		return this;
	}

	static texColorBuffer(out,cAttachNum){
		out.texColor = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, out.texColor);
		gl.texImage2D(gl.TEXTURE_2D,0, gl.RGBA, gl.canvas.width, gl.canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);	//Stretch image to X position
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);	//Stretch image to Y position

		gl.framebufferTexture2D(gl.FRAMEBUFFER, cAttachNum, gl.TEXTURE_2D, out.texColor, 0);
		return this;
	}

	static depthBuffer(out){
		out.depth = gl.createRenderbuffer();
		gl.bindRenderbuffer(gl.RENDERBUFFER, out.depth);
		gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, gl.canvas.width, gl.canvas.height);
		gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, out.depth);
		return this;
	}

	static finalize(out,name){
		switch(gl.checkFramebufferStatus(gl.FRAMEBUFFER)){
			case gl.FRAMEBUFFER_COMPLETE: break;
			case gl.FRAMEBUFFER_INCOMPLETE_ATTACHMENT: console.log("FRAMEBUFFER_INCOMPLETE_ATTACHMENT"); break;
			case gl.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT: console.log("FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT"); break;
			case gl.FRAMEBUFFER_INCOMPLETE_DIMENSIONS: console.log("FRAMEBUFFER_INCOMPLETE_DIMENSIONS"); break;
			case gl.FRAMEBUFFER_UNSUPPORTED: console.log("FRAMEBUFFER_UNSUPPORTED"); break;
			case gl.FRAMEBUFFER_INCOMPLETE_MULTISAMPLE: console.log("FRAMEBUFFER_INCOMPLETE_MULTISAMPLE"); break;
			case gl.RENDERBUFFER_SAMPLES: console.log("RENDERBUFFER_SAMPLES"); break;
		}
		
		gl.bindTexture(gl.TEXTURE_2D, null);
		gl.bindRenderbuffer(gl.RENDERBUFFER, null);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		//Fungi.Res.Fbo[name] = out;
		return out;
	}

	static colorDepthFBO(name){
		var rtn = {};
		return FBO.create(rtn)
			.texColorBuffer(rtn,gl.COLOR_ATTACHMENT0)
			.depthBuffer(rtn)
			.finalize(rtn,name);
	}

	static readPixel(fbo,x,y){
		var p = new Uint8Array(4);
		gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.id);
		gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		return p;
	}

	static activate(fbo){ gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.id); return this; }
	static deactivate(){ gl.bindFramebuffer(gl.FRAMEBUFFER,null); return this; }
	static clear(fbo){
		gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.id);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); 
		gl.bindFramebuffer(gl.FRAMEBUFFER,null);
	}

	static delete(fbo){
		//TODO, Delete using the Cache name, then remove it from cache.
		  gl.deleteRenderbuffer(fbo.depth);
		  gl.deleteTexture(fbo.texColor);
		  gl.deleteFramebuffer(fbo.id);
	}
}

