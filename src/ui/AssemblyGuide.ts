import { BedFactory } from '../bed/BedFactory';
import { STEPS } from './Steps';
import { Loop } from '../core/Loop';
import * as THREE from 'three';

export class AssemblyGuide {
    bedFactory: BedFactory;
    currentStepIndex: number = 0;
    uiElements: {
        title: HTMLElement;
        desc: HTMLElement;
        prevBtn: HTMLButtonElement;
        nextBtn: HTMLButtonElement;
        stepIndicator: HTMLElement;
    };
    camera: THREE.Camera;
    controls: any; // OrbitControls

    // Animation State
    targetPos = new THREE.Vector3();
    targetLookAt = new THREE.Vector3();
    isAnimating = false;
    animationSpeed = 0.05;

    constructor(bedFactory: BedFactory, uiContainer: HTMLElement, camera: THREE.Camera, controls: any, loop: Loop) {
        this.bedFactory = bedFactory;
        this.camera = camera;
        this.controls = controls;

        // Build UI
        this.uiElements = this.createUI(uiContainer);

        // Register to Loop
        loop.addUpdatable(this);

        // Init
        this.setStep(0);
    }

    tick() {
        if (!this.isAnimating) return;

        // Lerp Position
        this.camera.position.lerp(this.targetPos, this.animationSpeed);

        // Lerp Controls Target (LookAt)
        this.controls.target.lerp(this.targetLookAt, this.animationSpeed);
        this.controls.update();

        // Check completion (dist squared < epsilon)
        if (this.camera.position.distanceToSquared(this.targetPos) < 0.1 &&
            this.controls.target.distanceToSquared(this.targetLookAt) < 0.1) {
            this.isAnimating = false;
        }
    }

    animateCamera(pos: [number, number, number], target: [number, number, number]) {
        this.targetPos.set(pos[0], pos[1], pos[2]);
        this.targetLookAt.set(target[0], target[1], target[2]);
        this.isAnimating = true;
    }

    createUI(container: HTMLElement) {
        const wrapper = document.createElement('div');
        wrapper.className = "flex flex-col gap-4";

        // Header
        const header = document.createElement('div');
        header.className = "text-center";
        const title = document.createElement('h3');
        title.className = "text-lg font-bold text-gray-800";
        const desc = document.createElement('p');
        desc.className = "text-sm text-gray-600 leading-snug";
        header.appendChild(title);
        header.appendChild(desc);

        // Controls
        const controlsDiv = document.createElement('div');
        controlsDiv.className = "flex items-center justify-between mt-2";

        const prevBtn = document.createElement('button');
        prevBtn.className = "px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-700 font-bold disabled:opacity-50";
        prevBtn.innerText = "< Anterior";
        prevBtn.onclick = () => this.prevStep();

        const stepIndicator = document.createElement('span');
        stepIndicator.className = "text-sm font-mono text-gray-500";

        const nextBtn = document.createElement('button');
        nextBtn.className = "px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-bold disabled:opacity-50";
        nextBtn.innerText = "Próximo >";
        nextBtn.onclick = () => this.nextStep();

        controlsDiv.appendChild(prevBtn);
        controlsDiv.appendChild(stepIndicator);
        controlsDiv.appendChild(nextBtn);

        wrapper.appendChild(header);
        wrapper.appendChild(controlsDiv);
        container.appendChild(wrapper);

        return { title, desc, prevBtn, nextBtn, stepIndicator };
    }

    setStep(index: number) {
        if (index < 0 || index >= STEPS.length) return;
        this.currentStepIndex = index;
        const step = STEPS[index];

        // 1. Update UI
        this.uiElements.title.innerText = step.title;
        this.uiElements.desc.innerText = step.description;
        this.uiElements.stepIndicator.innerText = `${index + 1} / ${STEPS.length}`;

        this.uiElements.prevBtn.disabled = index === 0;
        this.uiElements.nextBtn.disabled = index === STEPS.length - 1;

        // 2. Update Bed Visibility
        this.bedFactory.updateVisibility(step.activeParts);

        // 3. Update Camera
        if (step.cameraView) {
            this.animateCamera(step.cameraView.position, step.cameraView.target);
        }
    }

    prevStep() {
        this.setStep(this.currentStepIndex - 1);
    }

    nextStep() {
        this.setStep(this.currentStepIndex + 1);
    }
}
