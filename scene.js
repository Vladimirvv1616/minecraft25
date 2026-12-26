// ================== СЦЕНА ==================
let scene,camera,renderer,blockGroup,mobGroup,dropGroup,sun,amb;
let crackMesh,selBox;
function initScene(){
scene=new THREE.Scene();scene.background=new THREE.Color(0x87CEEB);
camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.1,300);
renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false});
renderer.setSize(innerWidth,innerHeight);
amb=new THREE.AmbientLight(0xffffff,0.7);scene.add(amb);
sun=new THREE.DirectionalLight(0xffffff,0.7);sun.position.set(30,60,20);scene.add(sun);
blockGroup=new THREE.Group();mobGroup=new THREE.Group();dropGroup=new THREE.Group();scene.add(blockGroup);scene.add(mobGroup);scene.add(dropGroup);
crackMesh=new THREE.Mesh(new THREE.BoxGeometry(1.02,1.02,1.02),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0}));crackMesh.visible=false;scene.add(crackMesh);
selBox=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002,1.002,1.002)),new THREE.LineBasicMaterial({color:0x000000}));selBox.visible=false;scene.add(selBox);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});}
