import * as THREE from 'three';

export class ScrewFactory {
    material: THREE.MeshStandardMaterial;
    geometry: THREE.BufferGeometry;

    constructor() {
        this.material = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.5,
            metalness: 0.8
        });

        // Simple screw shape: Head + Shaft directly in one geometry or Group
        // Let's use a group for simplicity in origin
        this.geometry = this.createGeometry();
    }

    private createGeometry(): THREE.BufferGeometry {
        // Define screw dimensions
        const headRadius = 0.6;
        const headLength = 0.4;
        const shaftRadius = 0.25;
        const shaftLength = 3.0; // 3cm screw typically

        // Head
        const headGeo = new THREE.CylinderGeometry(headRadius, headRadius, headLength, 16);
        headGeo.translate(0, shaftLength + headLength / 2, 0); // Move to top

        // Shaft
        const shaftGeo = new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLength, 12);
        shaftGeo.translate(0, shaftLength / 2, 0);

        // Merge or just return one? For performance, merged geometry is better.
        // Or we can just return a Group logic in createScrew
        return headGeo; // Placeholder if we merge, but let's do simpler Group approach in createInstance
    }

    createScrew(position: THREE.Vector3, rotation: THREE.Euler, name: string): THREE.Group {
        const group = new THREE.Group();

        const head = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16),
            this.material
        );
        head.rotation.x = Math.PI / 2;
        head.position.z = 0.1;

        const shaft = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.2, 4.0, 8),
            this.material
        );
        shaft.rotation.x = Math.PI / 2;
        shaft.position.z = -2.0;

        group.add(head);
        group.add(shaft);

        group.position.copy(position);
        group.rotation.copy(rotation);
        group.name = name;

        return group;
    }
}
