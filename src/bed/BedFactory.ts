import * as THREE from 'three';
import { BedPart, ExplodeOffset } from './Parts';
import { ScrewFactory } from './Screws';

export class BedFactory {
    scene: THREE.Scene;
    group: THREE.Group;
    parts: BedPart[] = [];

    // Materials
    woodMaterial: THREE.MeshLambertMaterial;
    legMaterial: THREE.MeshLambertMaterial;
    slatMaterial: THREE.MeshLambertMaterial;
    supportMaterial: THREE.MeshLambertMaterial;
    mattressMaterial: THREE.MeshPhongMaterial;

    screwFactory: ScrewFactory;

    constructor(scene: THREE.Scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // Init Materials
        this.woodMaterial = new THREE.MeshLambertMaterial({ color: 0x8B5A2B });
        this.legMaterial = new THREE.MeshLambertMaterial({ color: 0xA0522D });
        this.slatMaterial = new THREE.MeshLambertMaterial({ color: 0xDEB887 });
        this.supportMaterial = new THREE.MeshLambertMaterial({ color: 0xCD853F });
        this.mattressMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.7,
            shininess: 10
        });

        this.screwFactory = new ScrewFactory();
    }

    build() {
        // Dimensions
        const BED_W = 114;
        const BED_L = 184;
        const LEG_H = 28;
        const SIDE_H = 20;
        const SIDE_THICK = 2.5;
        const SLAT_THICK = 2.0;

        // 1. Legs
        const legSize = 7;
        const legY = LEG_H / 2;
        const legX = (BED_W / 2) - (legSize / 2);
        const legZ = (BED_L / 2) - (legSize / 2);

        this.createPlank(legSize, LEG_H, legSize, -legX, legY, -legZ, this.legMaterial, "PeSE", { x: -20, z: -20 });
        this.createPlank(legSize, LEG_H, legSize, legX, legY, -legZ, this.legMaterial, "PeSD", { x: 20, z: -20 });
        this.createPlank(legSize, LEG_H, legSize, -legX, legY, legZ, this.legMaterial, "PeIE", { x: -20, z: 20 });
        this.createPlank(legSize, LEG_H, legSize, legX, legY, legZ, this.legMaterial, "PeID", { x: 20, z: 20 });
        this.createPlank(legSize, LEG_H, legSize, 0, legY, 0, this.legMaterial, "PeCentral1", { y: -20 });
        this.createPlank(legSize, LEG_H, legSize, 0, legY, 50, this.legMaterial, "PeCentral2", { y: -20 });

        // 2. Sides
        const sideY = LEG_H - (SIDE_H / 2);
        const sideOffset = (BED_W / 2) - (SIDE_THICK / 2);

        this.createPlank(SIDE_THICK, SIDE_H, BED_L, -sideOffset, sideY, 0, this.woodMaterial, "LateralEsq", { x: -40 });
        this.createPlank(SIDE_THICK, SIDE_H, BED_L, sideOffset, sideY, 0, this.woodMaterial, "LateralDir", { x: 40 });

        // 3. Head/Foot
        const innerWidth = BED_W - (SIDE_THICK * 2);
        const endZ = (BED_L / 2) - (SIDE_THICK / 2);

        this.createPlank(innerWidth, SIDE_H, SIDE_THICK, 0, sideY, -endZ, this.woodMaterial, "Cabeceira", { z: -40 });
        this.createPlank(innerWidth, SIDE_H, SIDE_THICK, 0, sideY, endZ, this.woodMaterial, "Peseira", { z: 40 });

        // 4. Supports
        const supportH = 5;
        const supportW = 3;
        const supportY = LEG_H - SLAT_THICK - (supportH / 2);
        const supportX = sideOffset - (SIDE_THICK / 2) - (supportW / 2);

        this.createPlank(supportW, supportH, BED_L - 10, -supportX, supportY, 0, this.supportMaterial, "SupEsq", { x: -10 });
        this.createPlank(supportW, supportH, BED_L - 10, supportX, supportY, 0, this.supportMaterial, "SupDir", { x: 10 });
        this.createPlank(supportW, supportH, BED_L - 5, 0, supportY, 0, this.supportMaterial, "TraveCentral", { y: -30 });

        // 5. Slats
        const numSlats = 13;
        const slatW = 10;
        const slatL = innerWidth;
        const slatGap = (BED_L - (numSlats * slatW)) / (numSlats + 1);
        let currentZ = -(BED_L / 2) + slatGap + (slatW / 2);
        const slatY = LEG_H - (SLAT_THICK / 2);

        for (let i = 0; i < numSlats; i++) {
            this.createPlank(slatL, SLAT_THICK, slatW, 0, slatY, currentZ, this.slatMaterial, `Ripa${i}`, { y: 60 + (i * 5) });
            currentZ += slatW + slatGap;
        }

        // 6. Mattress
        const mattressH = 20;
        const mattressY = LEG_H + (mattressH / 2);
        this.createPlank(BED_W, mattressH, BED_L, 0, mattressY, 0, this.mattressMaterial, "Colchao", { y: 100 });

        // 7. Screws
        this.placeScrews(BED_W, LEG_H, sideY, sideOffset, BED_L);
    }

    createPlank(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, name: string, offset: ExplodeOffset = {}): THREE.Mesh {
        const geometry = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geometry, mat);

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.name = name;

        const targetPos = new THREE.Vector3(x, y, z);
        const startPos = new THREE.Vector3(
            x + (offset.x || 0),
            y + (offset.y || 0),
            z + (offset.z || 0)
        );

        this.group.add(mesh);

        this.parts.push({
            mesh,
            startPos,
            targetPos,
            name
        });

        return mesh;
    }

    placeScrews(bedW: number, legH: number, sideY: number, sideOffset: number, bedL: number) {
        // Dimensions for calculation
        const legWidth = 7;
        const legZ = (bedL / 2) - (legWidth / 2);

        // Helper to add screw
        const addScrew = (x: number, y: number, z: number, rotationY: number, name: string) => {
            const screw = this.screwFactory.createScrew(
                new THREE.Vector3(x, y, z),
                new THREE.Euler(0, rotationY, 0),
                name
            );
            this.group.add(screw);

            // Add to parts list for animation (scale up or fly in)
            // Start pos is "flying" away
            const dist = 50;
            const flyDir = new THREE.Vector3(Math.sin(rotationY), 0, Math.cos(rotationY)).multiplyScalar(dist);

            this.parts.push({
                mesh: screw,
                startPos: new THREE.Vector3(x, y, z).add(flyDir),
                targetPos: new THREE.Vector3(x, y, z),
                name: name
            });
        };

        // 1. Connect Sides to Legs (Outer Screws)
        // 4 corners, 2 screws each
        const screwY_Top = sideY + 5;
        const screwY_Bot = sideY - 5;
        const outerX = sideOffset + 1.5; // Slightly outside the board (Center + Half Thick + Head)

        // Front Right (Pos X, Pos Z) -> Screw connects from Right
        addScrew(outerX, screwY_Top, legZ, -Math.PI / 2, "Screw_FR_T");
        addScrew(outerX, screwY_Bot, legZ, -Math.PI / 2, "Screw_FR_B");

        // Back Right (Pos X, Neg Z)
        addScrew(outerX, screwY_Top, -legZ, -Math.PI / 2, "Screw_BR_T");
        addScrew(outerX, screwY_Bot, -legZ, -Math.PI / 2, "Screw_BR_B");

        // Front Left (Neg X, Pos Z) -> Screw connects from Left
        addScrew(-outerX, screwY_Top, legZ, Math.PI / 2, "Screw_FL_T");
        addScrew(-outerX, screwY_Bot, legZ, Math.PI / 2, "Screw_FL_B");

        // Back Left (Neg X, Neg Z)
        addScrew(-outerX, screwY_Top, -legZ, Math.PI / 2, "Screw_BL_T");
        addScrew(-outerX, screwY_Bot, -legZ, Math.PI / 2, "Screw_BL_B");

        // 2. Headboard/Footboard to Legs (Inner Screws?)
        // Assuming they screw into the side of the legs from the "Head/Foot" face
        // Z faces.
        const endZ_Outer = (bedL / 2) + 0.5; // Outside face of Leg is at bedL/2
        // Actually usually headboard goes between legs or outside legs.
        // In this code: createPlank(innerWidth, ... , -endZ) -> Between legs.
        // So we screw through the leg into the headboard? Or angled pocket holes?
        // Let's assume screws go through the Leg face (Z) into the Headboard.

        const legX = (bedW / 2) - (legWidth / 2);

        // Front (Foot) -> Positive Z. Screw goes in -Z direction through Leg into Peseira.
        // Leg Face Z = bedL/2.
        const zFront = (bedL / 2) + 1.0;
        addScrew(legX, screwY_Top, zFront, Math.PI, "Screw_Foot_R_T");
        addScrew(legX, screwY_Bot, zFront, Math.PI, "Screw_Foot_R_B");
        addScrew(-legX, screwY_Top, zFront, Math.PI, "Screw_Foot_L_T");
        addScrew(-legX, screwY_Bot, zFront, Math.PI, "Screw_Foot_L_B");

        // Back (Head) -> Negative Z. Screw goes in +Z direction.
        const zBack = -(bedL / 2) - 1.0;
        addScrew(legX, screwY_Top, zBack, 0, "Screw_Head_R_T");
        addScrew(legX, screwY_Bot, zBack, 0, "Screw_Head_R_B");
        addScrew(-legX, screwY_Top, zBack, 0, "Screw_Head_L_T");
        addScrew(-legX, screwY_Bot, zBack, 0, "Screw_Head_L_B");

        // 3. Support Rails to Sides
        // Screw through Support into Side? Or Side into Support?
        // Usually from outside Side into Support (invisible if plugged) or inside Support into Side.
        // Let's do Inside Support into Side (easier logic, heads visible inside).
        // Support X position: sideOffset - 2.5/2 - 3/2 = sideOffset - 2.75.
        // Screw Head at Support Inner Face: sideOffset - 1.25 - 3 = sideOffset - 4.25.

        const supportInnerX = sideOffset - 5; // Approx
        // Distributed along length
        [-60, -20, 20, 60].forEach((z, i) => {
            // Right Support (Pos X) - Pointing Right (+X)
            addScrew(supportInnerX, sideY, z, -Math.PI / 2, `Screw_Sup_R_${i}`);
            // Left Support (Neg X) - Pointing Left (-X)
            addScrew(-supportInnerX, sideY, z, Math.PI / 2, `Screw_Sup_L_${i}`);
        });
    }

    updateAssembly(progress: number) {
        this.parts.forEach(part => {
            part.mesh.position.lerpVectors(part.startPos, part.targetPos, progress);
        });
    }

    updateVisibility(activeTags: string[]) {
        this.parts.forEach(part => {
            let isVisible = false;

            // 1. Check if "ALL" is present
            if (activeTags.includes("ALL")) {
                isVisible = true;
            } else {
                // 2. Check for positive matches
                for (const tag of activeTags) {
                    if (!tag.startsWith("!") && part.name.includes(tag)) {
                        isVisible = true;
                        break;
                    }
                }
            }

            // 3. Check for negative matches (exclusions)
            for (const tag of activeTags) {
                if (tag.startsWith("!") && part.name.includes(tag.substring(1))) {
                    isVisible = false;
                }
            }

            // 4. Update mesh visibility
            part.mesh.visible = isVisible;
        });
    }

    setWoodColor(colorHex: number) {
        this.woodMaterial.color.setHex(colorHex);
        this.legMaterial.color.setHex(colorHex); // Usually same wood
        // Maybe keep slats distinct? Or same?
        // Let's keep slats lighter or same.
        // For simplicity, let's update wood and legs.

        // If we want a different tone for legs, we can darken it like in constructor
        // colorHex is base.
        const base = new THREE.Color(colorHex);
        this.woodMaterial.color.copy(base);

        const darker = base.clone().multiplyScalar(0.8);
        this.legMaterial.color.copy(darker);
    }
}
