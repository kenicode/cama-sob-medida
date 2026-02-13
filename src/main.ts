import './style.css'
import { SceneSetup } from './core/SceneSetup'
import { Loop } from './core/Loop'
import { BedFactory } from './bed/BedFactory'
import { SetupUI } from './ui/Interface'

// Initialize Core
const container = document.getElementById('canvas-container') as HTMLElement;
const sceneSetup = new SceneSetup(container);
const loop = new Loop(sceneSetup.camera, sceneSetup.scene, sceneSetup.renderer);

// Initialize Content
const bedFactory = new BedFactory(sceneSetup.scene);
bedFactory.build();

// Initialize UI
SetupUI(bedFactory, sceneSetup, loop);

// Start Loop
loop.start();
