import fs from 'fs';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// We can't easily parse GLB without a DOM or proper Three loaded in Node.
// Instead, I'll just look at file sizes to guess which is which, or use a tiny python script.
