/**
 * True when WebGL runs on the CPU (SwiftShader, llvmpipe, Microsoft Basic Render).
 * Those machines get the same ball with standard materials and the light-panel
 * studio instead of the HDR, because physical shaders take seconds to compile there.
 */
let cached: boolean | null = null;
export function isSoftwareGL(): boolean {
  if (cached !== null) return cached;
  cached = false;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return cached;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    cached = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
