
import * as THREE from "three";

export class Dog {
    constructor(scene) {
        this.group = new THREE.Group();
        scene.add(this.group);

        this.createMaterials();
        this.createBody();
        this.createHead();
        this.createLegs();
        this.createTail();
    }

    createMaterials() {
        this.brown = new THREE.MeshStandardMaterial({
            color: 0x98613c,
            roughness: 0.85
        });

        this.darkBrown = new THREE.MeshStandardMaterial({
            color: 0x593923,
            roughness: 0.9
        });

        this.black = new THREE.MeshStandardMaterial({
            color: 0x211b19,
            roughness: 0.6
        });

        this.eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0x17120f
        });
    }

    createPart(geometry, material, position, scale, parent = this.group) {
        const part = new THREE.Mesh(geometry, material);

        part.position.set(...position);
        part.scale.set(...scale);

        parent.add(part);

        return part;
    }

    createBody() {
        this.body = this.createPart(
            new THREE.SphereGeometry(1, 16, 12),
            this.brown,
            [0, 0, 0],
            [1, 0.48, 0.4]
        );

        this.chest = this.createPart(
            new THREE.SphereGeometry(1, 16, 12),
            this.darkBrown,
            [0.65, -0.02, 0],
            [0.35, 0.4, 0.38]
        );
    }

    createHead() {
        this.headGroup = new THREE.Group();

        this.headGroup.position.set(0.75, 0.48, 0);
        this.group.add(this.headGroup);

        this.head = this.createPart(
            new THREE.SphereGeometry(1, 16, 12),
            this.brown,
            [0, 0, 0],
            [0.48, 0.48, 0.42],
            this.headGroup
        );

        this.muzzle = this.createPart(
            new THREE.SphereGeometry(1, 16, 12),
            this.darkBrown,
            [0.32, -0.15, 0],
            [0.25, 0.19, 0.25],
            this.headGroup
        );

        this.nose = this.createPart(
            new THREE.SphereGeometry(1, 12, 8),
            this.black,
            [0.53, -0.08, 0],
            [0.09, 0.075, 0.12],
            this.headGroup
        );

        // Ears
        this.leftEar = this.createPart(
            new THREE.SphereGeometry(1, 12, 8),
            this.darkBrown,
            [-0.18, 0.38, 0.28],
            [0.16, 0.3, 0.13],
            this.headGroup
        );

        this.rightEar = this.createPart(
            new THREE.SphereGeometry(1, 12, 8),
            this.darkBrown,
            [-0.18, 0.38, -0.28],
            [0.16, 0.3, 0.13],
            this.headGroup
        );

        // Eyes
        this.leftEye = this.createPart(
            new THREE.SphereGeometry(1, 12, 8),
            this.eyeMaterial,
            [0.18, 0.08, 0.31],
            [0.055, 0.07, 0.035],
            this.headGroup
        );

        this.rightEye = this.createPart(
            new THREE.SphereGeometry(1, 12, 8),
            this.eyeMaterial,
            [0.18, 0.08, -0.31],
            [0.055, 0.07, 0.035],
            this.headGroup
        );
    }

    createLegs() {
        this.legs = [];

        const positions = [
            [0.65, -0.42, 0.25],
            [0.65, -0.42, -0.25],
            [-0.65, -0.42, 0.25],
            [-0.65, -0.42, -0.25]
        ];

        positions.forEach((position) => {
            const leg = this.createPart(
                new THREE.SphereGeometry(1, 12, 8),
                this.darkBrown,
                position,
                [0.16, 0.35, 0.16]
            );

            this.legs.push(leg);
        });
    }

    createTail() {
        this.tail = this.createPart(
            new THREE.CylinderGeometry(0.07, 0.1, 0.55, 8),
            this.darkBrown,
            [-1, 0.28, 0],
            [1, 1, 1]
        );

        this.tail.rotation.z = -1;
    }
}
