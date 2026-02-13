import * as THREE from 'three';

export interface ExplodeOffset {
    x?: number;
    y?: number;
    z?: number;
}

export interface BedPart {
    mesh: THREE.Mesh;
    startPos: THREE.Vector3;
    targetPos: THREE.Vector3;
    name: string;
}
