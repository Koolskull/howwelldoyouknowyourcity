import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Layer } from "../../cities/types";
import { CAMERA_Z, layerShift } from "./frame";
import { drawInk } from "./ink";

export const stagePointer = { x: 0, y: 0, reduced: false };

function StageCamera() {
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera) as THREE.OrthographicCamera;
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const view = 3.6;
    camera.left = -view * aspect;
    camera.right = view * aspect;
    camera.top = view;
    camera.bottom = -view;
    camera.near = 0.1;
    camera.far = 40;
    camera.position.set(0, 0, CAMERA_Z);
    camera.rotation.set(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    if (direction.z > -0.9) console.error("stage camera is not looking down -z", direction.toArray());
  }, [camera, size]);
  return null;
}

function InkPlate({ layer }: { layer: Layer }) {
  const mesh = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => {
    const kind = layer.id === "near" || layer.id === "mid" || layer.id === "far" || layer.id === "sky" ? layer.id : "far";
    const map = new THREE.CanvasTexture(drawInk(kind === "sky" ? "sky" : kind));
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [layer.id]);

  useFrame(() => {
    const plate = mesh.current;
    if (!plate) return;
    plate.position.x = layerShift(stagePointer.x, layer.parallax, stagePointer.reduced);
    plate.position.y = layerShift(stagePointer.y, layer.parallax, stagePointer.reduced) * 0.45;
    plate.position.z = layer.z;
  });

  return (
    <mesh ref={mesh} position={[0, 0, layer.z]}>
      <planeGeometry args={[16, 9]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function CityStage({ layers }: { layers: Layer[] }) {
  const [ready] = useState(webglAvailable);
  const plates = layers.filter((layer) => layer.id !== "title");
  if (!ready) return null;
  return (
    <div className="stage" aria-hidden="true">
      <Canvas orthographic gl={{ alpha: true, antialias: true }} dpr={[1, 2]} style={{ pointerEvents: "none" }}>
        <StageCamera />
        {plates.map((layer) => (
          <InkPlate key={layer.id} layer={layer} />
        ))}
      </Canvas>
    </div>
  );
}
