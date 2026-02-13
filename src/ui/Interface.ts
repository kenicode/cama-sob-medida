import { BedFactory } from '../bed/BedFactory';
import { AssemblyGuide } from './AssemblyGuide';
import { SceneSetup } from '../core/SceneSetup'; // Need access to camera/controls.
import { Loop } from '../core/Loop';
// Refactoring: SetupUI needs SceneSetup instance or we pass camera/controls.
// Let's assume we change SetupUI signature.

export function SetupUI(bedFactory: BedFactory, sceneSetup: any, loop: Loop) {
    console.log('UI Initialized');

    // Create UI Container
    // Try to find the sidebar container first (new layout)
    const sidebarContainer = document.getElementById('sidebar-container');
    const uiLayer = document.getElementById('ui-layer'); // Fallback

    const panel = document.createElement('div');
    // Remove absolute positioning if in sidebar container
    if (sidebarContainer) {
        panel.className = 'h-full w-full bg-white/95 p-6 shadow-xl pointer-events-auto backdrop-blur-sm border-r border-gray-100 overflow-y-auto';
        sidebarContainer.appendChild(panel);
    } else if (uiLayer) {
        // Fallback for old layout
        panel.className = 'absolute top-0 left-0 h-full w-80 bg-white/95 p-6 shadow-xl pointer-events-auto backdrop-blur-sm border-r border-gray-100 overflow-y-auto z-10';
        uiLayer.appendChild(panel);
    }

    // Initialize Guide
    const guide = new AssemblyGuide(
        bedFactory,
        panel,
        sceneSetup.camera,
        sceneSetup.controls,
        loop
    );

    // Add Slider below
    const extraControls = document.createElement('div');
    extraControls.className = "mt-4 pt-4 border-t border-gray-200";
    extraControls.innerHTML = `
        <div class="mb-4">
            <label class="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Acabamento da Madeira</label>
            <div class="flex space-x-2">
                <button data-color="0xDEB887" class="w-8 h-8 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200 hover:scale-110 transition bg-[#DEB887]" title="Pinus"></button>
                <button data-color="0x8B5A2B" class="w-8 h-8 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200 hover:scale-110 transition bg-[#8B5A2B]" title="Carvalho"></button>
                <button data-color="0x5C4033" class="w-8 h-8 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200 hover:scale-110 transition bg-[#5C4033]" title="Imbuia"></button>
                <button data-color="0xFFFFFF" class="w-8 h-8 rounded-full border-2 border-gray-100 shadow-sm ring-1 ring-gray-200 hover:scale-110 transition bg-white" title="Branco"></button>
            </div>
        </div>

        <label class="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Explodir Visualização</label>
        <input type="range" id="assemblySlider" min="0" max="100" value="100" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
    `;
    panel.appendChild(extraControls);

    // Color Listeners
    const colorBtns = extraControls.querySelectorAll('button[data-color]');
    colorBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const hex = (e.target as HTMLElement).getAttribute('data-color');
            if (hex) {
                bedFactory.setWoodColor(parseInt(hex));
            }
        });
    });

    const slider = document.getElementById('assemblySlider') as HTMLInputElement;
    if (slider) {
        slider.addEventListener('input', (e) => {
            const val = parseInt((e.target as HTMLInputElement).value) / 100;
            bedFactory.updateAssembly(val);
        });
    }
}
