import { useCallback, useEffect, useRef, useState, memo, useMemo } from 'react';
import { Canvas, extend, useFrame, useThree, events as pointerEvents } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import * as THREE from 'three';

extend({ MeshLineGeometry, MeshLineMaterial });

const cardGLB = '/models/card.glb';
const lanyardTexture = '/models/lanyard.png';

// The canvas reaches well past its column (up to BLEED_X px each side, never past the viewport, and
// BLEED_BOTTOM px below) so the card can be thrown and dragged freely without being cut off. It takes no
// pointer events itself: they are read from the column only.
const BLEED_X = 320;
const BLEED_BOTTOM = 300;
// Card collider half size (matches the card mesh) and a little room for the clip and tilt.
const CARD_HALF = { x: 0.8, y: 1.125 };
const EDGE = 0.15;
const ROPE = 1.35; // length of each of the three rope segments and of the card's top joint
// Farther than this from the anchor (rope fully stretched plus generous slack) and not held: something went
// wrong (a huge frame, a throw through the joints), so the card is hung straight down again.
const MAX_REACH = ROPE * 4 + 6;

// Pointer position relative to the (wider) canvas, though events are read from the column.
const canvasEvents = (store) => ({
  ...pointerEvents(store),
  compute(event, state) {
    const r = state.gl.domElement.getBoundingClientRect();
    state.pointer.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
    state.raycaster.setFromCamera(state.pointer, state.camera);
  },
});

// Keeps the card the same on-screen size as before the bleed: the camera backs off in proportion to the
// extra canvas height. Reports the visible half size at z = 0 so the anchor and drop pose follow resizes,
// and cx: the column's centre in world units. The bleed is not the same on both sides (it stops at the
// viewport), so the column centre, and the "/ drag to interact" label under it, is not the canvas centre.
function Scene({ baseZ, fov, columnHeight, columnShift, gravity, isVisible, started, isMobile, onReady }) {
  const { camera, size } = useThree();
  const [bounds, setBounds] = useState(null);

  useEffect(() => {
    if (!size.height || !columnHeight) return;
    const z = baseZ * (size.height / columnHeight);
    camera.position.set(0, 0, z);
    camera.updateProjectionMatrix();
    const halfH = z * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const halfW = halfH * (size.width / size.height);
    const cx = (columnShift * 2 * halfW) / size.width;
    const round = (v) => Math.round(v * 1000) / 1000;
    setBounds({ halfW: round(halfW), halfH: round(halfH), cx: round(cx) });
  }, [camera, size.width, size.height, baseZ, fov, columnHeight, columnShift]);

  if (!bounds) return null;
  return (
    <Physics gravity={gravity} timeStep={1 / 60} colliders="hull" paused={!isVisible || !started}>
      <Band isMobile={isMobile} bounds={bounds} active={isVisible && started} started={started} onReady={onReady} />
    </Physics>
  );
}

// Optimized Band component
const Band = memo(function Band({ maxSpeed = 80, minSpeed = 20, isMobile = false, bounds, active = true, started = true, onReady }) {
  const band = useRef();
  const fixed = useRef();
  const j1 = useRef();
  const j2 = useRef();
  const j3 = useRef();
  const card = useRef();
  
  const vec = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  
  const segmentProps = useMemo(() => ({ 
    type: 'dynamic', 
    canSleep: true, 
    colliders: false, 
    angularDamping: 2,
    linearDamping: 2
  }), []);
  
  const { nodes, materials } = useGLTF(cardGLB);
  const texture = useTexture(lanyardTexture);
  
  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(), 
        new THREE.Vector3(), 
        new THREE.Vector3(), 
        new THREE.Vector3()
      ])
  );
  
  // false, or the offset from the card's centre to the point where it was grabbed (kept while dragging).
  const [dragged, setDrag] = useState(false);
  const [hovered, setHover] = useState(false);

  // The strap hangs from above the centre of the column (just above the canvas top); the card hangs
  // straight below it, right above the "/ drag to interact" label.
  const [fixedPosition] = useState(() => [bounds.cx, bounds.halfH + 0.1, 0]);

  // Keep the anchor there when the canvas is resized.
  useEffect(() => {
    fixed.current?.setTranslation({ x: bounds.cx, y: bounds.halfH + 0.1, z: 0 }, true);
    [card, j1, j2, j3].forEach((ref) => ref.current?.wakeUp());
  }, [bounds.cx, bounds.halfH]);

  // The card's assets have loaded once Band renders: let the canvas fade in.
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], ROPE]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], ROPE]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], ROPE]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, ROPE, 0]]);

  // Drop pose (as on the old site): the strap runs sideways from the anchor along the top and the card sits
  // high up to one side, so once the simulation starts the card falls and swings down on the strap.
  // Applied on mount and on resizes until the drop starts; the simulation stays paused until then.
  const posed = useRef(false);
  useEffect(() => {
    if (started && posed.current) return;
    const bodies = [j1, j2, j3, card].map((ref) => ref.current);
    if (bodies.some((b) => !b)) return;
    posed.current = true;
    const top = bounds.halfH + 0.1;
    const cx = bounds.cx;
    const x = Math.max(0, Math.min(2, bounds.halfW - cx - CARD_HALF.x - EDGE));
    const cardY = bounds.halfH - EDGE - CARD_HALF.y - 0.25;
    const pose = [
      { x: cx + x / 3, y: top },
      { x: cx + (2 * x) / 3, y: top },
      { x: cx + x, y: cardY + ROPE },
      { x: cx + x, y: cardY },
    ];
    bodies.forEach((b, i) => {
      b.setTranslation({ ...pose[i], z: 0 }, true);
      b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    });
    [j1, j2].forEach((ref) => ref.current.lerped?.copy(ref.current.translation()));
  }, [started, bounds.halfW, bounds.halfH, bounds.cx]);

  // Hang the chain and card straight down from the anchor, at rest.
  const rehang = useCallback(() => {
    const top = bounds.halfH + 0.1;
    [j1, j2, j3, card].forEach((ref, i) => {
      const b = ref.current;
      if (!b) return;
      b.setTranslation({ x: bounds.cx, y: top - ROPE * (i + 1), z: 0 }, true);
      b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    });
    [j1, j2].forEach((ref) => ref.current?.lerped?.copy(ref.current.translation()));
  }, [bounds.cx, bounds.halfH]);

  // Coming back from a paused simulation (scrolled away): drop any leftover velocity, and if the card ended
  // up far from the anchor (or anywhere unexpected), hang it straight down again.
  const wasActive = useRef(active);
  useEffect(() => {
    const resumed = active && !wasActive.current;
    wasActive.current = active;
    if (!resumed || !card.current) return;
    const bodies = [j1, j2, j3, card].map((ref) => ref.current).filter(Boolean);
    bodies.forEach((b) => {
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    });
    const p = card.current.translation();
    const inside = Math.abs(p.x) <= bounds.halfW && p.y >= -bounds.halfH && p.y <= bounds.halfH + 1 && Math.abs(p.z) < 3;
    if (!inside || ![p.x, p.y, p.z].every(Number.isFinite)) rehang();
  }, [active, bounds.halfW, bounds.halfH, rehang]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => void (document.body.style.cursor = 'auto');
    }
  }, [hovered, dragged]);

  // Optimized frame update
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);
    if (dragged && card.current) {
      // As on the first version: the pointer is unprojected into the scene and the card keeps the offset of
      // the point where it was grabbed, so it does not jump to the pointer. No limits: the card goes anywhere.
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach(ref => ref.current?.wakeUp());
      // Rapier translations are in world space (the group offset only places bodies at creation).
      card.current.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    } else if (card.current && fixed.current) {
      const p = card.current.translation();
      const a = fixed.current.translation();
      const far = Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z) > MAX_REACH;
      if (far || ![p.x, p.y, p.z].every(Number.isFinite)) rehang();
    }
    
    if (fixed.current) {
      [j1, j2].forEach(ref => {
        if (!ref.current.lerped) {
          ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        }
        const currentPos = ref.current.translation();
        const distance = ref.current.lerped.distanceTo(currentPos);
        
        const lerpSpeed = THREE.MathUtils.clamp(
          delta * (minSpeed + distance * maxSpeed), 
          0.01, 
          0.8
        );
        
        ref.current.lerped.lerp(currentPos, lerpSpeed);
      });
      
      if (j3.current && j2.current && j1.current && fixed.current) {
        curve.points[0].copy(j3.current.translation());
        curve.points[1].copy(j2.current.lerped);
        curve.points[2].copy(j1.current.lerped);
        curve.points[3].copy(fixed.current.translation());
        
        try {
          band.current.geometry.setPoints(curve.getPoints(64));
        } catch (error) {
          console.warn('Error updating band geometry:', error);
        }
      }
      
      if (card.current) {
        ang.copy(card.current.angvel());
        rot.copy(card.current.rotation());
        
        // First version's formula: free spin, with only a gentle pull back to facing front around y.
        card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
      }
    }
  });

  curve.curveType = 'chordal';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  const handlers = useMemo(() => ({
    onPointerOver: () => setHover(true),
    onPointerOut: () => setHover(false),
    onPointerUp: (e) => {
      e.target.releasePointerCapture(e.pointerId);
      setDrag(false);
    },
    onPointerDown: (e) => {
      e.target.setPointerCapture(e.pointerId);
      e.stopPropagation();
      // Offset of the grabbed point from the card's centre (both in world space).
      const c = card.current.translation();
      setDrag(new THREE.Vector3(e.point.x - c.x, e.point.y - c.y, e.point.z - c.z));
    }
  }), []);

  return (
    <>
      <group position={fixedPosition}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0, -ROPE, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0, -ROPE * 2, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0, -ROPE * 3, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[0, -ROPE * 4, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
          linearDamping={4}
          angularDamping={4}
          ccd
        >
          <CuboidCollider args={[CARD_HALF.x, CARD_HALF.y, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            {...handlers}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={materials.base.map}
                map-anisotropy={16}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
              />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={true}
          resolution={[1000, isMobile ? 2000 : 1000]}
          useMap
          map={texture}
          repeat={[-4, 1]}
          lineWidth={1}
          opacity={1}
          transparent={false}
        />
      </mesh>
    </>
  );
});

// drop: the section asks for the drop (top of Contact in view). The card falls once that is true and this
// column is itself at least 30% on screen, only once; before that neither card nor strap is visible.
export default function Lanyard({ 
  drop = true,
  position = [0, 0, 25], 
  gravity = [0, -30, 0],
  fov = 22, 
  transparent = true 
}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [frame, setFrame] = useState(null);
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);
  const started = drop && seen;
  const handleReady = useCallback(() => requestAnimationFrame(() => setReady(true)), []);
  const hostRef = useRef(null);

  // Bleed as far as BLEED_X allows without leaving the viewport (body clips horizontal overflow).
  useEffect(() => {
    const host = hostRef.current;
    const measure = () => {
      const r = host.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      setFrame({
        left: Math.round(Math.max(0, Math.min(BLEED_X, r.left))),
        right: Math.round(Math.max(0, Math.min(BLEED_X, vw - r.right))),
        height: Math.round(r.height),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Watch this lanyard's own canvas (not the first canvas on the page), with a margin so the
    // card keeps simulating until it is fully off screen instead of freezing half visible.
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '200px', threshold: 0 }
    );

    observer.observe(hostRef.current);

    // The drop waits until the column itself is on screen (on phones it sits below the contact boxes).
    const seenObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.3) {
          setSeen(true);
          seenObserver.disconnect();
        }
      },
      { threshold: [0, 0.3, 0.6] }
    );
    seenObserver.observe(hostRef.current);

    return () => {
      observer.disconnect();
      seenObserver.disconnect();
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  return (
    <div ref={hostRef} data-cursor="DRAG" className="absolute inset-0">
    {frame && (
    <Canvas
      eventSource={hostRef}
      events={canvasEvents}
      camera={{ position: position, fov: fov }}
      gl={{ 
        alpha: transparent,
        antialias: true,
        powerPreference: "high-performance",
        stencil: false,
        depth: true
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1);
        gl.shadowMap.enabled = false;
        gl.physicallyCorrectLights = false;
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: -frame.left,
        right: -frame.right,
        bottom: -BLEED_BOTTOM,
        width: 'auto',
        height: 'auto',
        zIndex: 1,
        pointerEvents: 'none',
        opacity: ready && started ? 1 : 0,
        transition: 'opacity 0.2s ease-out',
      }}
      frameloop={isVisible ? "always" : "demand"}
      dpr={[1, 2]}
      performance={{ min: 0.5 }}
    >
      <ambientLight intensity={Math.PI} />
      <Scene
        baseZ={position[2]}
        fov={fov}
        columnHeight={frame.height}
        columnShift={(frame.left - frame.right) / 2}
        gravity={gravity}
        isVisible={isVisible}
        started={started}
        isMobile={isMobile}
        onReady={handleReady}
      />
      <Environment blur={0.75}>
        <Lightformer
          intensity={2}
          color="white"
          position={[0, -1, 5]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={3}
          color="white"
          position={[-1, -1, 1]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={3}
          color="white"
          position={[1, 1, 1]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={10}
          color="white"
          position={[-10, 0, 14]}
          rotation={[0, Math.PI / 2, Math.PI / 3]}
          scale={[100, 10, 1]}
        />
      </Environment>
    </Canvas>
    )}
    </div>
  );
}

useGLTF.preload(cardGLB);
useTexture.preload(lanyardTexture);