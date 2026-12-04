
function normalizeAngle(angle) {
    if (angle < 0) {
        return TWO_PI - (Math.abs(angle) % TWO_PI);
    }
    return angle % TWO_PI;
}
function cartesianToLatLng([x, y, z]) {
    const radius = Math.sqrt(x ** 2 + y ** 2 + z ** 2);
    return [
        radius,
        normalizeAngle((Math.PI / 2) - Math.acos(y / radius)),
        normalizeAngle(Math.atan2(x, -z)),
    ];
}

function latLngToCartesian([radius, lat, lng]){
    lng = -lng + Math.PI / 2;
    return [
        radius * Math.cos(lat) * Math.cos(lng),
        radius * Math.sin(lat),
        radius * -Math.cos(lat) * Math.sin(lng),
    ];
}





//###########################################################################################
class Vector2{
	constructor(x,y){	this.x = x || 0.0;	this.y = y || 0.0; }
		
	static min(a, b) {
		return [
		  Math.min(a[0], b[0]),
		  Math.min(a[1], b[1]),
		];
	  }
	
	static max(a, b) {
		return [
		  Math.max(a[0], b[0]),
		  Math.max(a[1], b[1]),
		];
	  }
	static add(a, ...args) {
		const n = a.slice();
		[...args].forEach(p => {
		  n[0] += p[0];
		  n[1] += p[1];
		});
		return n;
	  }
	
	static sub(a, ...args) {
		const n = a.slice();
		[...args].forEach(p => {
		  n[0] -= p[0];
		  n[1] -= p[1];
		});
		return n;
	  }
	  
	 static mult(a, s) {
		if (Array.isArray(s)) {
		  let t = s;
		  s = a;
		  a = t;
		}
		if (Array.isArray(s)) {
		  return [
			a[0] * s[0],
			a[1] * s[1],
		  ];
		} else {
		  return [a[0] * s, a[1] * s];
		}
	  }
	
	static lerp(a, b, t) {
		return [
		  a[0] + (b[0] - a[0]) * t,
		  a[1] + (b[1] - a[1]) * t,
		];
	  }

	  // compute the distance squared between a and b
	static distanceSq(a, b) {
		const dx = a[0] - b[0];
		const dy = a[1] - b[1];
		return dx * dx + dy * dy;
	  }
	
	  // compute the distance between a and b
	static distance(a, b) {
		return Math.sqrt(Vector2.distanceSq(a, b));
	  }

}


//###########################################################################################
class Vec3 extends Float32Array{
		constructor(ini){
			super(3);
			if(ini instanceof Vec3 || (ini && ini.length == 3)){
				this[0] = ini[0]; this[1] = ini[1]; this[2] = ini[2];
			}else if(arguments.length == 3){
				this[0] = arguments[0]; this[1] = arguments[1]; this[2] = arguments[2];
			}else{
				this[0] = this[1] = this[2] = ini || 0;
			}
			this.isModified = true;
		}

		//----------------------------------------------
		//region XYZ Setters
			set(x,y,z){ this[0] = x; this[1] = y; this[2] = z; this.isModified = true; return this;}

			get x(){ return this[0]; }	set x(val){ this[0] = val; this.isModified = true; }
			get y(){ return this[1]; }	set y(val){ this[1] = val; this.isModified = true; }
			get z(){ return this[2]; }	set z(val){ this[2] = val; this.isModified = true; }
		//endregion

		//----------------------------------------------
		//region Methods
			magnitude(v){
				//Only get the magnitude of this vector
				if(v === undefined) return Math.sqrt( this[0]*this[0] + this[1]*this[1] + this[2]*this[2] );

				//Get magnitude based on another vector
				var x = v[0] - this[0],
					y = v[1] - this[1],
					z = v[2] - this[2];

				return Math.sqrt( x*x + y*y + z*z );
			}

			normalize(out){
				var mag = Math.sqrt( this[0]*this[0] + this[1]*this[1] + this[2]*this[2] );
				if(mag == 0) return this;

				out = out || this;
				out[0] = this[0] / mag;
				out[1] = this[1] / mag;
				out[2] = this[2] / mag;
				if(out === this) this.isModified = true;
				return this;
			}

			multi(v,out){
				out = out || this;
				out[0] = this[0] * v;
				out[1] = this[1] * v;
				out[2] = this[2] * v;
				if(out === this) this.isModified = true;
				return this;
			}

			add(v,out){
				out = out || this;
				out[0] = this[0] + v[0];
				out[1] = this[1] + v[1];
				out[2] = this[2] + v[2];
				if(out === this) this.isModified = true;
				return this;
			}

			sub(v,out){
				out = out || this;
				out[0] = this[0] - v[0];
				out[1] = this[1] - v[1];
				out[2] = this[2] - v[2];
				if(out === this) this.isModified = true;
				return this;
			}

			clone(){ return new Vec3().set(this.x,this.y,this.z); }
			
			copy(v){
				this[0] = v[0]; this[1] = v[1]; this[2] = v[2];
				this.isModified = true;
				return this;
			}

			transformMat3(m,out){
				var x = this[0], y = this[1], z = this[2];
				out = out || this;
				out[0] = x * m[0] + y * m[3] + z * m[6];
				out[1] = x * m[1] + y * m[4] + z * m[7];
				out[2] = x * m[2] + y * m[5] + z * m[8];
				return out;
			}

			transformMat4(m,out){
			    var x = this[0], y = this[1], z = this[2],
			        w = m[3] * x + m[7] * y + m[11] * z + m[15];
			    w = w || 1.0;

			    out = out || this;
			    out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
			    out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
			    out[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
			    return out;
			}

			static dot(a,b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

			static cross(a,b,out){
				var ax = a[0], ay = a[1], az = a[2],
					bx = b[0], by = b[1], bz = b[2];

				out[0] = ay * bz - az * by;
				out[1] = az * bx - ax * bz;
				out[2] = ax * by - ay * bx;
				return out;
			}
		//endregion
	}


//###########################################################################################
class Matrix4{
	constructor(){ this.raw = Matrix4.identity(); }

	//....................................................................
	//Transformations Methods
	vtranslate(v){		Matrix4.translate(this.raw,v.x,v.y,v.z); return this; }
	translate(x,y,z){	Matrix4.translate(this.raw,x,y,z); return this;}

	rotateY(rad){		Matrix4.rotateY(this.raw,rad); return this; }
	rotateX(rad){		Matrix4.rotateX(this.raw,rad); return this; }
	rotateZ(rad){		Matrix4.rotateZ(this.raw,rad); return this; }
	
	vscale(vec3){		Matrix4.scale(this.raw,vec3.x,vec3.y,vec3.z); return this; }
	scale(x,y,z){		Matrix4.scale(this.raw,x,y,z); return this; }
	
	invert(){			Matrix4.invert(this.raw); return this; }

	//....................................................................
	//Methods
	//Bring is back to identity without changing the transform values.
	resetRotation(){	
		for(var i=0; i < this.raw.length; i++){
			if(i >= 12 && i <= 14) continue;
			this.raw[i] = (i % 5 == 0)? 1 : 0;  //only positions 0,5,10,15 need to be 1 else 0.
		}

		return this;
	}

	//reset data back to identity.
	reset(){ 
		for(var i=0; i < this.raw.length; i++) this.raw[i] = (i % 5 == 0)? 1 : 0; //only positions 0,5,10,15 need to be 1 else 0.
		return this;
	}

	//....................................................................
	//Static Data Methods
	static identity(){
		var a = new Float32Array(16);
		a[0] = a[5] = a[10] = a[15] = 1;
		return a;
	}

	static copy(src,dst){ 
		dst = dst || new Float32Array(16);	

		dst[ 0] = src[ 0];
		dst[ 1] = src[ 1];
		dst[ 2] = src[ 2];
		dst[ 3] = src[ 3];
		dst[ 4] = src[ 4];
		dst[ 5] = src[ 5];
		dst[ 6] = src[ 6];
		dst[ 7] = src[ 7];
		dst[ 8] = src[ 8];
		dst[ 9] = src[ 9];
		dst[10] = src[10];
		dst[11] = src[11];
		dst[12] = src[12];
		dst[13] = src[13];
		dst[14] = src[14];
		dst[15] = src[15];
	}
	//from glMatrix
	static perspective(out, fovy, aspect, near, far){
		var f = 1.0 / Math.tan(fovy / 2),
			nf = 1 / (near - far);
	    out[0] = f / aspect;
	    out[1] = 0;
	    out[2] = 0;
	    out[3] = 0;
	    out[4] = 0;
	    out[5] = f;
	    out[6] = 0;
	    out[7] = 0;
	    out[8] = 0;
	    out[9] = 0;
	    out[10] = (far + near) * nf;
	    out[11] = -1;
	    out[12] = 0;
	    out[13] = 0;
	    out[14] = (2 * far * near) * nf;
	    out[15] = 0;
	}


	static ortho(out, left, right, bottom, top, near, far) {
		var lr = 1 / (left - right),
			bt = 1 / (bottom - top),
			nf = 1 / (near - far);
		out[0] = -2 * lr;
		out[1] = 0;
		out[2] = 0;
		out[3] = 0;
		out[4] = 0;
		out[5] = -2 * bt;
		out[6] = 0;
		out[7] = 0;
		out[8] = 0;
		out[9] = 0;
		out[10] = 2 * nf;
		out[11] = 0;
		out[12] = (left + right) * lr;
		out[13] = (top + bottom) * bt;
		out[14] = (far + near) * nf;
		out[15] = 1;
	};


	//https://github.com/toji/gl-matrix/blob/master/src/gl-matrix/mat4.js
	//make the rows into the columns
	static transpose(out, a){
		//If we are transposing ourselves we can skip a few steps but have to cache some values
		if (out === a) {
			var a01 = a[1], a02 = a[2], a03 = a[3], a12 = a[6], a13 = a[7], a23 = a[11];
			out[1] = a[4];
			out[2] = a[8];
			out[3] = a[12];
			out[4] = a01;
			out[6] = a[9];
			out[7] = a[13];
			out[8] = a02;
			out[9] = a12;
			out[11] = a[14];
			out[12] = a03;
			out[13] = a13;
			out[14] = a23;
		}else{
			out[0] = a[0];
			out[1] = a[4];
			out[2] = a[8];
			out[3] = a[12];
			out[4] = a[1];
			out[5] = a[5];
			out[6] = a[9];
			out[7] = a[13];
			out[8] = a[2];
			out[9] = a[6];
			out[10] = a[10];
			out[11] = a[14];
			out[12] = a[3];
			out[13] = a[7];
			out[14] = a[11];
			out[15] = a[15];
		}

		return out;
	}

	//Calculates a 3x3 normal matrix (transpose inverse) from the 4x4 matrix
	static normalMat3(out,a){
		var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
			a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
			a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
			a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15],

			b00 = a00 * a11 - a01 * a10,
			b01 = a00 * a12 - a02 * a10,
			b02 = a00 * a13 - a03 * a10,
			b03 = a01 * a12 - a02 * a11,
			b04 = a01 * a13 - a03 * a11,
			b05 = a02 * a13 - a03 * a12,
			b06 = a20 * a31 - a21 * a30,
			b07 = a20 * a32 - a22 * a30,
			b08 = a20 * a33 - a23 * a30,
			b09 = a21 * a32 - a22 * a31,
			b10 = a21 * a33 - a23 * a31,
			b11 = a22 * a33 - a23 * a32,

		// Calculate the determinant
		det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;

		if (!det) return null;

		det = 1.0 / det;

		out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
		out[1] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
		out[2] = (a10 * b10 - a11 * b08 + a13 * b06) * det;

		out[3] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
		out[4] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
		out[5] = (a01 * b08 - a00 * b10 - a03 * b06) * det;

		out[6] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
		out[7] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
		out[8] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
		return out;
	}

	//....................................................................
	//Static Operation

	//https://github.com/gregtatum/mdn-model-view-projection/blob/master/shared/matrices.js
	static multiplyVector(mat4, v) {
		var x = v[0], y = v[1], z = v[2], w = v[3];
		var c1r1 = mat4[ 0], c2r1 = mat4[ 1], c3r1 = mat4[ 2], c4r1 = mat4[ 3],
			c1r2 = mat4[ 4], c2r2 = mat4[ 5], c3r2 = mat4[ 6], c4r2 = mat4[ 7],
			c1r3 = mat4[ 8], c2r3 = mat4[ 9], c3r3 = mat4[10], c4r3 = mat4[11],
			c1r4 = mat4[12], c2r4 = mat4[13], c3r4 = mat4[14], c4r4 = mat4[15];
		return [
			x*c1r1 + y*c1r2 + z*c1r3 + w*c1r4,
			x*c2r1 + y*c2r2 + z*c2r3 + w*c2r4,
			x*c3r1 + y*c3r2 + z*c3r3 + w*c3r4,
			x*c4r1 + y*c4r2 + z*c4r3 + w*c4r4
		];
	}

	//https://github.com/toji/gl-matrix/blob/master/src/gl-matrix/vec4.js, vec4.transformMat4
	static transformVec4(out, v, m){
		out[0] = m[0] * v[0] + m[4] * v[1] + m[8]	* v[2] + m[12] * v[3];
		out[1] = m[1] * v[0] + m[5] * v[1] + m[9]	* v[2] + m[13] * v[3];
		out[2] = m[2] * v[0] + m[6] * v[1] + m[10]	* v[2] + m[14] * v[3];
		out[3] = m[3] * v[0] + m[7] * v[1] + m[11]	* v[2] + m[15] * v[3];
		return out;
	}

	/*function transformPoint(m, v, dst) {
		dst = dst || new Float32Array(3);
		var v0 = v[0];
		var v1 = v[1];
		var v2 = v[2];
		var d = v0 * m[0 * 4 + 3] + v1 * m[1 * 4 + 3] + v2 * m[2 * 4 + 3] + m[3 * 4 + 3];
	
		dst[0] = (v0 * m[0 * 4 + 0] + v1 * m[1 * 4 + 0] + v2 * m[2 * 4 + 0] + m[3 * 4 + 0]) / d;
		dst[1] = (v0 * m[0 * 4 + 1] + v1 * m[1 * 4 + 1] + v2 * m[2 * 4 + 1] + m[3 * 4 + 1]) / d;
		dst[2] = (v0 * m[0 * 4 + 2] + v1 * m[1 * 4 + 2] + v2 * m[2 * 4 + 2] + m[3 * 4 + 2]) / d;
	
		return dst;
	  }*/
	
	//From glMatrix
	//Multiple two mat4 together
	static mult(out, a, b){
	    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
	        a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
	        a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
	        a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

	    // Cache only the current line of the second matrix
	    var b0  = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
	    out[0] = b0*a00 + b1*a10 + b2*a20 + b3*a30;
	    out[1] = b0*a01 + b1*a11 + b2*a21 + b3*a31;
	    out[2] = b0*a02 + b1*a12 + b2*a22 + b3*a32;
	    out[3] = b0*a03 + b1*a13 + b2*a23 + b3*a33;

	    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
	    out[4] = b0*a00 + b1*a10 + b2*a20 + b3*a30;
	    out[5] = b0*a01 + b1*a11 + b2*a21 + b3*a31;
	    out[6] = b0*a02 + b1*a12 + b2*a22 + b3*a32;
	    out[7] = b0*a03 + b1*a13 + b2*a23 + b3*a33;

	    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
	    out[8] = b0*a00 + b1*a10 + b2*a20 + b3*a30;
	    out[9] = b0*a01 + b1*a11 + b2*a21 + b3*a31;
	    out[10] = b0*a02 + b1*a12 + b2*a22 + b3*a32;
	    out[11] = b0*a03 + b1*a13 + b2*a23 + b3*a33;

	    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
	    out[12] = b0*a00 + b1*a10 + b2*a20 + b3*a30;
	    out[13] = b0*a01 + b1*a11 + b2*a21 + b3*a31;
	    out[14] = b0*a02 + b1*a12 + b2*a22 + b3*a32;
	    out[15] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
	    return out;	
	}


	//....................................................................
	//Static Transformation
	static scale(out,x,y,z){
	    out[0] *= x;
	    out[1] *= x;
	    out[2] *= x;
	    out[3] *= x;
	    out[4] *= y;
	    out[5] *= y;
	    out[6] *= y;
	    out[7] *= y;
	    out[8] *= z;
	    out[9] *= z;
	    out[10] *= z;
	    out[11] *= z;
	    return out;
	};
	/////////////////////////
	static yRotation(angleInRadians, dst) {
		dst = dst || new MatType(16);
		var c = Math.cos(angleInRadians);
		var s = Math.sin(angleInRadians);
	
		dst[ 0] = c;
		dst[ 1] = 0;
		dst[ 2] = -s;
		dst[ 3] = 0;
		dst[ 4] = 0;
		dst[ 5] = 1;
		dst[ 6] = 0;
		dst[ 7] = 0;
		dst[ 8] = s;
		dst[ 9] = 0;
		dst[10] = c;
		dst[11] = 0;
		dst[12] = 0;
		dst[13] = 0;
		dst[14] = 0;
		dst[15] = 1;
	
		return dst;
	  }

	  static multiply(a, b, dst) {
		dst = dst || new MatType(16);
		var b00 = b[0 * 4 + 0];
		var b01 = b[0 * 4 + 1];
		var b02 = b[0 * 4 + 2];
		var b03 = b[0 * 4 + 3];
		var b10 = b[1 * 4 + 0];
		var b11 = b[1 * 4 + 1];
		var b12 = b[1 * 4 + 2];
		var b13 = b[1 * 4 + 3];
		var b20 = b[2 * 4 + 0];
		var b21 = b[2 * 4 + 1];
		var b22 = b[2 * 4 + 2];
		var b23 = b[2 * 4 + 3];
		var b30 = b[3 * 4 + 0];
		var b31 = b[3 * 4 + 1];
		var b32 = b[3 * 4 + 2];
		var b33 = b[3 * 4 + 3];
		var a00 = a[0 * 4 + 0];
		var a01 = a[0 * 4 + 1];
		var a02 = a[0 * 4 + 2];
		var a03 = a[0 * 4 + 3];
		var a10 = a[1 * 4 + 0];
		var a11 = a[1 * 4 + 1];
		var a12 = a[1 * 4 + 2];
		var a13 = a[1 * 4 + 3];
		var a20 = a[2 * 4 + 0];
		var a21 = a[2 * 4 + 1];
		var a22 = a[2 * 4 + 2];
		var a23 = a[2 * 4 + 3];
		var a30 = a[3 * 4 + 0];
		var a31 = a[3 * 4 + 1];
		var a32 = a[3 * 4 + 2];
		var a33 = a[3 * 4 + 3];
		dst[ 0] = b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30;
		dst[ 1] = b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31;
		dst[ 2] = b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32;
		dst[ 3] = b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33;
		dst[ 4] = b10 * a00 + b11 * a10 + b12 * a20 + b13 * a30;
		dst[ 5] = b10 * a01 + b11 * a11 + b12 * a21 + b13 * a31;
		dst[ 6] = b10 * a02 + b11 * a12 + b12 * a22 + b13 * a32;
		dst[ 7] = b10 * a03 + b11 * a13 + b12 * a23 + b13 * a33;
		dst[ 8] = b20 * a00 + b21 * a10 + b22 * a20 + b23 * a30;
		dst[ 9] = b20 * a01 + b21 * a11 + b22 * a21 + b23 * a31;
		dst[10] = b20 * a02 + b21 * a12 + b22 * a22 + b23 * a32;
		dst[11] = b20 * a03 + b21 * a13 + b22 * a23 + b23 * a33;
		dst[12] = b30 * a00 + b31 * a10 + b32 * a20 + b33 * a30;
		dst[13] = b30 * a01 + b31 * a11 + b32 * a21 + b33 * a31;
		dst[14] = b30 * a02 + b31 * a12 + b32 * a22 + b33 * a32;
		dst[15] = b30 * a03 + b31 * a13 + b32 * a23 + b33 * a33;
		return dst;
	  }
	////////////////////
	static rotateY(out,rad) {
		var s = Math.sin(rad),
			c = Math.cos(rad),
			a00 = out[0],
			a01 = out[1],
			a02 = out[2],
			a03 = out[3],
			a20 = out[8],
			a21 = out[9],
			a22 = out[10],
			a23 = out[11];

		// Perform axis-specific matrix multiplication
		out[0] = a00 * c - a20 * s;
		out[1] = a01 * c - a21 * s;
		out[2] = a02 * c - a22 * s;
		out[3] = a03 * c - a23 * s;
		out[8] = a00 * s + a20 * c;
		out[9] = a01 * s + a21 * c;
		out[10] = a02 * s + a22 * c;
		out[11] = a03 * s + a23 * c;
		return out;
	}

	static rotateX(out,rad) {
	    var s = Math.sin(rad),
	        c = Math.cos(rad),
	        a10 = out[4],
	        a11 = out[5],
	        a12 = out[6],
	        a13 = out[7],
	        a20 = out[8],
	        a21 = out[9],
	        a22 = out[10],
	        a23 = out[11];

	    // Perform axis-specific matrix multiplication
	    out[4] = a10 * c + a20 * s;
	    out[5] = a11 * c + a21 * s;
	    out[6] = a12 * c + a22 * s;
	    out[7] = a13 * c + a23 * s;
	    out[8] = a20 * c - a10 * s;
	    out[9] = a21 * c - a11 * s;
	    out[10] = a22 * c - a12 * s;
	    out[11] = a23 * c - a13 * s;
	    return out;
	}

	static rotateZ(out,rad){
	    var s = Math.sin(rad),
	        c = Math.cos(rad),
	        a00 = out[0],
	        a01 = out[1],
	        a02 = out[2],
	        a03 = out[3],
	        a10 = out[4],
	        a11 = out[5],
	        a12 = out[6],
	        a13 = out[7];

	    // Perform axis-specific matrix multiplication
	    out[0] = a00 * c + a10 * s;
	    out[1] = a01 * c + a11 * s;
	    out[2] = a02 * c + a12 * s;
	    out[3] = a03 * c + a13 * s;
	    out[4] = a10 * c - a00 * s;
	    out[5] = a11 * c - a01 * s;
	    out[6] = a12 * c - a02 * s;
	    out[7] = a13 * c - a03 * s;
	    return out;
	}

	static rotate(out, rad, axis){
		var x = axis[0], y = axis[1], z = axis[2],
			len = Math.sqrt(x * x + y * y + z * z),
			s, c, t,
			a00, a01, a02, a03,
			a10, a11, a12, a13,
			a20, a21, a22, a23,
			b00, b01, b02,
			b10, b11, b12,
			b20, b21, b22;

		if (Math.abs(len) < 0.000001) { return null; }

		len = 1 / len;
		x *= len;
		y *= len;
		z *= len;

		s = Math.sin(rad);
		c = Math.cos(rad);
		t = 1 - c;

		a00 = out[0]; a01 = out[1]; a02 = out[2]; a03 = out[3];
		a10 = out[4]; a11 = out[5]; a12 = out[6]; a13 = out[7];
		a20 = out[8]; a21 = out[9]; a22 = out[10]; a23 = out[11];

		// Construct the elements of the rotation matrix
		b00 = x * x * t + c; b01 = y * x * t + z * s; b02 = z * x * t - y * s;
		b10 = x * y * t - z * s; b11 = y * y * t + c; b12 = z * y * t + x * s;
		b20 = x * z * t + y * s; b21 = y * z * t - x * s; b22 = z * z * t + c;

		// Perform rotation-specific matrix multiplication
		out[0] = a00 * b00 + a10 * b01 + a20 * b02;
		out[1] = a01 * b00 + a11 * b01 + a21 * b02;
		out[2] = a02 * b00 + a12 * b01 + a22 * b02;
		out[3] = a03 * b00 + a13 * b01 + a23 * b02;
		out[4] = a00 * b10 + a10 * b11 + a20 * b12;
		out[5] = a01 * b10 + a11 * b11 + a21 * b12;
		out[6] = a02 * b10 + a12 * b11 + a22 * b12;
		out[7] = a03 * b10 + a13 * b11 + a23 * b12;
		out[8] = a00 * b20 + a10 * b21 + a20 * b22;
		out[9] = a01 * b20 + a11 * b21 + a21 * b22;
		out[10] = a02 * b20 + a12 * b21 + a22 * b22;
		out[11] = a03 * b20 + a13 * b21 + a23 * b22;
	}

	static invert(out,mat) {
		if(mat === undefined) mat = out; //If input isn't sent, then output is also input
	    var a00 = mat[0], a01 = mat[1], a02 = mat[2], a03 = mat[3],
	        a10 = mat[4], a11 = mat[5], a12 = mat[6], a13 = mat[7],
	        a20 = mat[8], a21 = mat[9], a22 = mat[10], a23 = mat[11],
	        a30 = mat[12], a31 = mat[13], a32 = mat[14], a33 = mat[15],

	        b00 = a00 * a11 - a01 * a10,
	        b01 = a00 * a12 - a02 * a10,
	        b02 = a00 * a13 - a03 * a10,
	        b03 = a01 * a12 - a02 * a11,
	        b04 = a01 * a13 - a03 * a11,
	        b05 = a02 * a13 - a03 * a12,
	        b06 = a20 * a31 - a21 * a30,
	        b07 = a20 * a32 - a22 * a30,
	        b08 = a20 * a33 - a23 * a30,
	        b09 = a21 * a32 - a22 * a31,
	        b10 = a21 * a33 - a23 * a31,
	        b11 = a22 * a33 - a23 * a32,

	        // Calculate the determinant
	        det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;

	    if (!det) return false;
	    det = 1.0 / det;

	    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
	    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
	    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
	    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
	    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
	    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
	    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
	    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
	    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
	    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
	    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
	    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
	    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
	    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
	    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
	    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;

	    return true;
	}

	//https://github.com/toji/gl-matrix/blob/master/src/gl-matrix/mat4.js  mat4.scalar.translate = function (out, a, v) {
	static translate(out,x,y,z){
		out[12] = out[0] * x + out[4] * y + out[8]	* z + out[12];
		out[13] = out[1] * x + out[5] * y + out[9]	* z + out[13];
		out[14] = out[2] * x + out[6] * y + out[10]	* z + out[14];
		out[15] = out[3] * x + out[7] * y + out[11]	* z + out[15];
	}

}
