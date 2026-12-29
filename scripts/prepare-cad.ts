// Run bun run prepare-cad when the source assembly changes.
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { reorder, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";
import { VRMLLoader } from "three/addons/loaders/VRMLLoader.js";
import type { VrmlCadMaterialData } from "../src/components/VrmlCadModel/VrmlCadModel.types";

interface SourceMesh {
  key: string;
  mesh: THREE.Mesh;
  partOffset: THREE.Vector3;
}

interface GeometryPlan {
  hasColors: boolean;
  hasNormals: boolean;
  material: VrmlCadMaterialData;
  vertexCount: number;
}

interface GeometryBuffer {
  colors: Float32Array<ArrayBuffer> | null;
  material: VrmlCadMaterialData;
  normals: Float32Array<ArrayBuffer> | null;
  partOffsets: Float32Array<ArrayBuffer>;
  positions: Float32Array<ArrayBuffer>;
  offset: number;
}

const EXPLODE_OFFSET_SCALE = 0.34;

const describeMaterial = (material: THREE.Material): VrmlCadMaterialData => {
  if (material instanceof THREE.MeshPhongMaterial) {
    return {
      kind: "phong",
      color: material.color.getHex(),
      emissive: material.emissive.getHex(),
      opacity: material.opacity,
      shininess: material.shininess,
      side: material.side,
      specular: material.specular.getHex(),
      transparent: material.transparent,
      vertexColors: material.vertexColors,
    };
  }

  if (material instanceof THREE.MeshBasicMaterial) {
    return {
      kind: "basic",
      color: material.color.getHex(),
      emissive: 0x000000,
      opacity: material.opacity,
      shininess: 0,
      side: material.side,
      specular: 0x000000,
      transparent: material.transparent,
      vertexColors: material.vertexColors,
    };
  }

  throw new Error(`Unsupported VRML material type: ${material.type}.`);
};

const materialKey = (material: VrmlCadMaterialData): string =>
  [
    material.kind,
    material.color,
    material.emissive,
    material.opacity,
    material.shininess,
    material.side,
    material.specular,
    material.transparent,
    material.vertexColors,
  ].join(":");

const planGeometry = (
  scene: THREE.Scene,
): { plans: Map<string, GeometryPlan>; sources: SourceMesh[] } => {
  const plans = new Map<string, GeometryPlan>();
  const sources: SourceMesh[] = [];

  scene.updateMatrixWorld(true);
  const assemblyBounds = new THREE.Box3().setFromObject(scene);
  if (assemblyBounds.isEmpty()) {
    throw new Error("The VRML file did not contain any mesh geometry.");
  }
  const assemblyCenter = assemblyBounds.getCenter(new THREE.Vector3());

  for (const part of scene.children) {
    const partBounds = new THREE.Box3().setFromObject(part);
    if (partBounds.isEmpty()) continue;

    const partOffset = partBounds
      .getCenter(new THREE.Vector3())
      .sub(assemblyCenter)
      .multiplyScalar(EXPLODE_OFFSET_SCALE);

    part.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      if (Array.isArray(object.material)) {
        throw new Error("Multi-material VRML meshes are not supported.");
      }

      const position = object.geometry.getAttribute("position");
      if (!position) return;

      const material = describeMaterial(object.material);
      const key = materialKey(material);
      const vertexCount = object.geometry.index?.count ?? position.count;
      const normal = object.geometry.getAttribute("normal");
      const color = object.geometry.getAttribute("color");
      const current = plans.get(key);

      if (current) {
        current.vertexCount += vertexCount;
        current.hasNormals = current.hasNormals && normal !== undefined;
        current.hasColors = current.hasColors && color !== undefined;
      } else {
        plans.set(key, {
          hasColors: color !== undefined,
          hasNormals: normal !== undefined,
          material,
          vertexCount,
        });
      }

      sources.push({ key, mesh: object, partOffset });
    });
  }

  if (sources.length === 0) {
    throw new Error("The VRML file did not contain any mesh geometry.");
  }

  return { plans, sources };
};

const allocateGeometryBuffers = (
  plans: Map<string, GeometryPlan>,
): Map<string, GeometryBuffer> => {
  const buffers = new Map<string, GeometryBuffer>();
  for (const [key, plan] of plans) {
    buffers.set(key, {
      colors: plan.hasColors ? new Float32Array(plan.vertexCount * 3) : null,
      material: plan.material,
      normals: plan.hasNormals ? new Float32Array(plan.vertexCount * 3) : null,
      offset: 0,
      partOffsets: new Float32Array(plan.vertexCount * 3),
      positions: new Float32Array(plan.vertexCount * 3),
    });
  }
  return buffers;
};

const copyGeometry = (
  sources: SourceMesh[],
  buffers: Map<string, GeometryBuffer>,
): void => {
  const positionVector = new THREE.Vector3();
  const normalVector = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();

  for (const { key, mesh, partOffset } of sources) {
    const target = buffers.get(key);
    if (!target) continue;

    const geometry = mesh.geometry;
    const position = geometry.getAttribute("position");
    const normal = geometry.getAttribute("normal");
    const color = geometry.getAttribute("color");
    const index = geometry.index;
    const vertexCount = index?.count ?? position.count;
    normalMatrix.getNormalMatrix(mesh.matrixWorld);

    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      const sourceIndex = index ? index.getX(vertex) : vertex;
      const targetIndex = (target.offset + vertex) * 3;

      positionVector.fromBufferAttribute(position, sourceIndex).applyMatrix4(mesh.matrixWorld);
      target.positions[targetIndex] = positionVector.x;
      target.positions[targetIndex + 1] = positionVector.y;
      target.positions[targetIndex + 2] = positionVector.z;
      target.partOffsets[targetIndex] = partOffset.x;
      target.partOffsets[targetIndex + 1] = partOffset.y;
      target.partOffsets[targetIndex + 2] = partOffset.z;

      if (target.normals && normal) {
        normalVector.fromBufferAttribute(normal, sourceIndex).applyNormalMatrix(normalMatrix);
        target.normals[targetIndex] = normalVector.x;
        target.normals[targetIndex + 1] = normalVector.y;
        target.normals[targetIndex + 2] = normalVector.z;
      }

      if (target.colors && color) {
        target.colors[targetIndex] = color.getX(sourceIndex);
        target.colors[targetIndex + 1] = color.getY(sourceIndex);
        target.colors[targetIndex + 2] = color.getZ(sourceIndex);
      }
    }

    target.offset += vertexCount;
  }
};

const disposeParsedScene = (scene: THREE.Scene): void => {
  const materials = new Set<THREE.Material>();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    if (Array.isArray(object.material)) {
      for (const material of object.material) materials.add(material);
    } else {
      materials.add(object.material);
    }
  });
  for (const material of materials) material.dispose();
};

const buildGeometryData = (scene: THREE.Scene) => {
  const { plans, sources } = planGeometry(scene);
  const buffers = allocateGeometryBuffers(plans);
  copyGeometry(sources, buffers);
  disposeParsedScene(scene);

  return Array.from(buffers.values(), ({ offset: _offset, ...geometry }) => geometry);
};

const source = await Bun.file("public/models/cad/engine.wrl").text();
const scene = new VRMLLoader().parse(source, "");
const document = new Document();
const buffer = document.createBuffer();
const assembly = document.createScene();
const attribute = (values: Float32Array<ArrayBuffer>) =>
  document.createAccessor().setType("VEC3").setArray(values).setBuffer(buffer);

// One mesh per material preserves the draw-call budget. Keep each part's
// displacement in the vertex key so welding never joins moving parts.
for (const geometry of buildGeometryData(scene)) {
  const primitive = document.createPrimitive()
    .setAttribute("POSITION", attribute(geometry.positions))
    .setAttribute("_PARTOFFSET", attribute(geometry.partOffsets));
  if (geometry.normals) primitive.setAttribute("NORMAL", attribute(geometry.normals));
  if (geometry.colors) primitive.setAttribute("COLOR_0", attribute(geometry.colors));

  // glTF's standard materials cannot represent the original Phong lighting.
  const mesh = document.createMesh().addPrimitive(primitive)
    .setExtras({ cadMaterial: geometry.material });
  assembly.addChild(document.createNode().setMesh(mesh));
}

await MeshoptEncoder.ready;
await document.transform(weld(), reorder({ encoder: MeshoptEncoder, target: "size" }));
document.createExtension(EXTMeshoptCompression).setRequired(true);
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const glb = await io.writeBinary(document);
if (glb.byteLength > 25 * 1024 * 1024) throw new Error("Engine exceeds the static asset limit.");
await Bun.write("public/models/cad/engine.glb", glb);
console.log(`Packed ${document.getRoot().listMeshes().length} batches into ${glb.byteLength} bytes.`);
