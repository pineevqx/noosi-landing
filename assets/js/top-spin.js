// A local, upright lathed surface derived from the official top silhouette.
// The original artwork remains the fallback when WebGL is unavailable.
const stage = document.querySelector('.brand-stage');
const fallback = stage?.querySelector('.brand-top');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (stage && fallback) {
  let renderer;
  try {
    const probe = document.createElement('canvas');
    const context = probe.getContext('webgl2');
    if (!context) throw new Error('No WebGL2');
    context.getExtension('WEBGL_lose_context')?.loseContext();
    const THREE = await import('../vendor/three/three.module.js');
    renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.5));
    renderer.setClearColor(0,0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    const canvas = renderer.domElement;
    canvas.className = 'top-spin'; canvas.setAttribute('aria-hidden','true');
    stage.append(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31,1,.1,30);
    camera.zoom = 1.18;
    camera.position.set(0,1.5,6.8); camera.lookAt(0,.05,0);
    const studio = document.createElement('canvas'); studio.width=1024;studio.height=512;
    const ctx = studio.getContext('2d');
    const backdrop=ctx.createLinearGradient(0,0,0,512);
    backdrop.addColorStop(0,'#d9caff');backdrop.addColorStop(.45,'#44307d');backdrop.addColorStop(1,'#b8a0f2');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,1024,512);
    [[50,65,125,355,'#ffffff'],[240,20,32,460,'#d2ccdf'],[430,80,220,260,'#ffffff'],[760,15,38,470,'#f7f5ff'],[900,175,65,85,'#bbb0d1']].forEach(([x,y,w,h,c])=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)});
    const env = new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;
    env.colorSpace=THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromEquirectangular(env);scene.environment=environment.texture;
    env.dispose();pmrem.dispose();
    const profile = [[0,-1.14],[.05,-1.12],[.13,-.99],[.27,-.66],[.36,-.45],[.64,-.38],[.97,-.33],[1.13,-.25],[1.16,-.2],[1.145,-.16],[1.04,-.12],[.77,-.06],[.5,.02],[.3,.15],[.185,.37],[.13,.66],[.10,.96],[.078,1.2],[.068,1.36],[.045,1.42],[0,1.44]];
    const curve = new THREE.CatmullRomCurve3(profile.map(([r,y])=>new THREE.Vector3(r,y,0)));
    const points=curve.getPoints(96).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y));
    const finish=document.createElement('canvas');finish.width=256;finish.height=128;
    const paint=finish.getContext('2d');
    for(let x=0;x<256;x++){
      const sheen=207+Math.round(30*Math.sin(x/256*Math.PI*6)+14*Math.sin(x/256*Math.PI*14));
      paint.fillStyle=`rgb(${sheen},${sheen},${sheen})`;paint.fillRect(x,0,1,128);
    }
    const surface=new THREE.CanvasTexture(finish);surface.wrapS=THREE.RepeatWrapping;surface.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshPhysicalMaterial({color:0xf1e6ff,map:surface,bumpMap:surface,bumpScale:.004,metalness:1,roughness:.09,clearcoat:.25,clearcoatRoughness:.1});
    const mesh=new THREE.Mesh(new THREE.LatheGeometry(points,96),material);
    const pivot=new THREE.Group();pivot.add(mesh);scene.add(pivot);
    // Very slight asymmetry makes the axial turn visible without changing the silhouette.
    mesh.scale.set(1,.99,.94);
    const key=new THREE.DirectionalLight(0xfff7ff,3);key.position.set(-3,4,4);scene.add(key);
    const rim=new THREE.DirectionalLight(0xb39aff,2);rim.position.set(4,1,-2);scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff,.35));
    let frame=0,last=0,elapsed=0,visible=false;
    function render(now=0) {
      if(last) elapsed+=Math.min(now-last,50)/1000; last=now;
      mesh.rotation.y=elapsed*Math.PI*2/16;
      pivot.rotation.z=.11+Math.sin(elapsed*.25)*.025;
      pivot.rotation.x=.08+Math.cos(elapsed*.25)*.035;
      pivot.position.y=Math.sin(elapsed*.7)*.025;
      renderer.render(scene,camera);
    }
    function tick(now){if(!last||now-last>=33)render(now);frame=requestAnimationFrame(tick)}
    function update(){cancelAnimationFrame(frame);last=0;if(visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);else render()}
    const resize=new ResizeObserver(()=>{const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;renderer.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();render();stage.classList.add('has-top-spin')});resize.observe(canvas);
    new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(stage);
    document.addEventListener('visibilitychange',update);reduced.addEventListener('change',update);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);stage.classList.remove('has-top-spin')});
    window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);resize.disconnect();renderer.dispose();environment.dispose();surface.dispose();mesh.geometry.dispose();material.dispose()},{once:true});
  } catch { renderer?.dispose(); stage.classList.remove('has-top-spin'); }
}
