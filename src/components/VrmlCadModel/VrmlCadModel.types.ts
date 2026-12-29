import type { Side } from "three";

export interface VrmlCadMaterialData {
  kind: "basic" | "phong";
  color: number;
  emissive: number;
  opacity: number;
  shininess: number;
  side: Side;
  specular: number;
  transparent: boolean;
  vertexColors: boolean;
}
