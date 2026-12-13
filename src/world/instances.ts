import * as T from 'three'

// Keep the instance buffer compact when the camera shows only part of the forest.
// Reserve the full set for the single static shadow pass.
export class InstanceView {
  private frustum = new T.Frustum()
  private matrix = new T.Matrix4()
  private sets: { mesh: T.InstancedMesh; transforms: T.Matrix4[]; spheres: T.Sphere[]; active: number[] }[] =
    []

  track(mesh: T.InstancedMesh, transforms: T.Matrix4[]) {
    if (transforms.length < 18) return
    mesh.geometry.computeBoundingSphere()
    const spheres = transforms.map((m) => mesh.geometry.boundingSphere!.clone().applyMatrix4(m))
    this.sets.push({ mesh, transforms, spheres, active: transforms.map((_, i) => i) })
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  update(camera: T.Camera, all: boolean) {
    camera.updateMatrixWorld()
    this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(this.matrix)
    for (const { mesh, transforms, spheres, active } of this.sets) {
      let count = 0,
        dirty = false
      for (let i = 0; i < transforms.length; i++) {
        if (!all && !this.frustum.intersectsSphere(spheres[i])) continue
        if (active[count] !== i) {
          active[count] = i
          mesh.setMatrixAt(count, transforms[i])
          dirty = true
        }
        count++
      }
      mesh.count = count
      if (dirty) mesh.instanceMatrix.needsUpdate = true
    }
  }
}
