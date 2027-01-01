import { expect, test } from "bun:test";
import * as THREE from "three";
import { CAMERA_Z, layerShift } from "./frame";

test("camera on +z looks down -z and an unrotated plane faces +z", () => {
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 40);
  camera.position.set(0, 0, CAMERA_Z);
  camera.rotation.set(0, 0, 0);
  camera.updateMatrixWorld();
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  expect(direction.z).toBeLessThan(-0.99);
  expect(Math.abs(direction.x)).toBeLessThan(0.01);
  expect(Math.abs(direction.y)).toBeLessThan(0.01);

  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.computeVertexNormals();
  expect(geometry.attributes.normal.getZ(0)).toBeGreaterThan(0.99);
});

test("a rightward pointer shifts the near plate farther than the far plate", () => {
  const near = layerShift(1, 0.36, false);
  const far = layerShift(1, 0.08, false);
  expect(near).toBeGreaterThan(far);
  expect(far).toBeGreaterThan(0);
  expect(layerShift(1, 0.36, true)).toBe(0);
});
