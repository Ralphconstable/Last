var Primatives = {};
Primatives.Point = class {
	static createModal(gl,x,y){ return new Modal2(Primatives.Line.createMesh(gl,x,y)); }
	static createMesh(gl,x,y){
		var aVert = [ x,y]
		var mesh = fCreateMeshVAO(gl,"Line",null,aVert,null,null ,3);
		mesh.drawMode=gl.POINTS
		mesh.vertexCount=1


		mesh.noCulling = true;
		mesh.doBlending = true;
		return mesh;
	}
}


Primatives.Line = class {
	static createModal(gl,ls,le){ return new Modal2(Primatives.Line.createMesh(gl,ls,le)); }
	static createMesh(gl,ls,le){
		var aVert = [ ls.x,ls.y,ls.z,le.x,le.y,le.z]
		var mesh = fCreateMeshVAO(gl,"Line",null,aVert,null,null ,3);
		mesh.drawMode=gl.LINES
		mesh.vertexCount=2


		mesh.noCulling = true;
		mesh.doBlending = true;
		return mesh;
	}
}

Primatives.Cube = class {
	static createModal(gl){ return new Modal2(Primatives.Cube.createMesh(gl,1,1,1,0,0,0)); }
	static createMesh(gl,width,height,depth,x,y,z){
		var w = width*0.5, h = height*0.5, d = depth*0.5;
		var x0 = x-w, x1 = x+w, y0 = y-h, y1 = y+h, z0 = z-d, z1 = z+d;
		//Starting bottom left corner, then working counter clockwise to create the front face.
		//Backface is the first face but in reverse (3,2,1,0)
		//keep each quad face built the same way to make index and uv easier to assign
		var aVert = [
			x0, y1, z1, 0,	//0 Front
			x0, y0, z1, 0,	//1
			x1, y0, z1, 0,	//2
			x1, y1, z1, 0,	//3 

			x1, y1, z0, 1,	//4 Back
			x1, y0, z0, 1,	//5
			x0, y0, z0, 1,	//6
			x0, y1, z0, 1,	//7 

			x0, y1, z0, 2,	//7 Left
			x0, y0, z0, 2,	//6
			x0, y0, z1, 2,	//1
			x0, y1, z1, 2,	//0

			x0, y0, z1, 3,	//1 Bottom
			x0, y0, z0, 3,	//6
			x1, y0, z0, 3,	//5
			x1, y0, z1, 3,	//2

			x1, y1, z1, 4,	//3 Right
			x1, y0, z1, 4,	//2 
			x1, y0, z0, 4,	//5
			x1, y1, z0, 4,	//4

			x0, y1, z0, 5,	//7 Top
			x0, y1, z1, 5,	//0
			x1, y1, z1, 5,	//3
			x1, y1, z0, 5	//4
		];

		//Build the index of each quad [0,1,2, 2,3,0]
		var aIndex = [];
		for(var i=0; i < aVert.length / 4; i+=2) aIndex.push(i, i+1, (Math.floor(i/4)*4)+((i+2)%4));

		//Build UV data for each vertex
		var aUV = [];
		for(var i=0; i < 6; i++) aUV.push(0,0,	0,1,  1,1,  1,0);

		//Build Normal data for each vertex
		var aNorm = [
			 0, 0, 1,	 0, 0, 1,	 0, 0, 1,	 0, 0, 1,		//Front
			 0, 0,-1,	 0, 0,-1,	 0, 0,-1,	 0, 0,-1,		//Back
			-1, 0, 0,	-1, 0, 0,	-1, 0,0 ,	-1, 0, 0,		//Left
			 0,-1, 0,	 0,-1, 0,	 0,-1, 0,	 0,-1, 0,		//Bottom
			 1, 0, 0,	 1, 0, 0,	 1, 0, 0,	 1, 0, 0,		//Right
			 0, 1, 0,	 0, 1, 0,	 0, 1, 0,	 0, 1, 0		//Top
		]
		var mesh = fCreateMeshVAO(gl,"Cube",aIndex,aVert,aNorm,aUV,4);
		mesh.noCulling = true;	//TODO Only setting this true to view animations better.
		return mesh;
	}
}


Primatives.Quad = class {
	static createModal(gl){ return new Modal(Primatives.Quad.createMesh(gl)); }
	static createMesh(gl){
		var aVert = [ -0.5,0.5,0, -0.5,-0.5,0, 0.5,-0.5,0, 0.5,0.5,0 ],
			aUV = [ 0,0, 0,1, 1,1, 1,0 ],
			aIndex = [ 0,1,2, 2,3,0 ];
			var aNorm=	aNorm = [0, 0, 1,	 0, 0, 1]		//Front
   
		var mesh = fCreateMeshVAO(gl,"Quad",aIndex,aVert,aNorm,aUV,);
		mesh.noCulling = true;
		mesh.doBlending = true;
		return mesh;
	}
}

Primatives.Quad2U = class {
		static createModal(gl){ return new Modal2(Primatives.Quad2U.createMesh(gl)); }
		static createMesh(gl){
			var aVert	= [-1,1,0,	-1,-1,0,	1,-1,0,	1,-1,0,	1,1,0,	-1,1,0],
			aUV		= [ 0,0, 	0,1,		1,1,	1,1,	1,0,	0,0];		
			var mesh = fCreateMeshVAO(gl,"Quad",null,aVert,null,aUV,3);
			mesh.noCulling = true;
			mesh.doBlending = true;
			return mesh;
		}
	}
	
Primatives.Lathe=class{
	static createMesh(gl,points,startAngle,  endAngle, numDivisions,capStart, capEnd) {     // true to cap the end
	const positions = [];
		const texcoords = [];
		const indices = [];
		const vOffset = capStart ? 1 : 0;
		const pointsPerColumn = points.length + vOffset + (capEnd ? 1 : 0);
		const quadsDown = pointsPerColumn - 1;
		// generate points
		
		for (let division = 0; division <= numDivisions; ++division) {
			const u = division / numDivisions;
			const angle = Primatives.Lathe.lerp(startAngle, endAngle, u) % (Math.PI * 2);
			//const mat = m4.yRotation(angle);
			var mat=new Matrix4()
			mat.rotateY(angle)
		
			if (capStart) {
			// add point on Y axis at start
				positions.push(0, points[0][1], 0);
				texcoords.push(u, 0);
		
			}
			points.forEach((p, ndx) => {
				var tp=Matrix4.multiplyVector(mat.raw,[...p,0])
				positions.push(tp[0], tp[1], tp[2]);
				const v = (ndx + vOffset) / quadsDown;
				texcoords.push(u, v);
			});
			if (capEnd) {
			// add point on Y axis at end
				positions.push(0, points[points.length - 1][1], 0);
				texcoords.push(u, 1);
			}
		}

	// generate indices
	for (let division = 0; division < numDivisions; ++division) {
		const column1Offset = division * pointsPerColumn;
		const column2Offset = column1Offset + pointsPerColumn;
		for (let quad = 0; quad < quadsDown; ++quad) {
			indices.push(column1Offset + quad, column2Offset + quad, column1Offset + quad + 1);
			indices.push(column1Offset + quad + 1, column2Offset + quad, column2Offset + quad + 1);
		}
	}
		var mesh = fCreateMeshVAO(gl,"Lathe",indices,positions,null,texcoords,3);
		mesh.noCulling = true;
		mesh.doBlending = true;
		return mesh;
	
	}
	
	static lerp(a, b, t) {
		return a + (b - a) * t;
	}
}


 
