import { mkdir, writeFile } from 'node:fs/promises'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { Mesh, MeshStandardMaterial } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { barn, cottage, well } from './buildings'
import { cow } from './cow'

// GLTFExporter reads its binary result through the browser's FileReader API.
Object.assign(globalThis, {
  FileReader: class {
    result?: ArrayBuffer
    onloadend?: () => void
    async readAsArrayBuffer(blob: Blob) {
      this.result = await blob.arrayBuffer()
      this.onloadend?.()
    }
  },
})
const folder = 'public/models'
await mkdir(folder, { recursive: true })
const exporter = new GLTFExporter()
for (const [name, create] of Object.entries({ barn, cottage, well, cow })) {
  const source = create()
  function bake(piece: typeof source, id: string) {
    const geometry = mergeVertices(piece.finish())
    const colors = geometry.getAttribute('color')
    const positions = geometry.getAttribute('position')
    // Soft contact tint along the foundation and under the eaves.
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i)
      let k = 1 - 0.32 * Math.exp(-y * 3.1)
      if ((name === 'barn' || name === 'cottage') && y < 2.1) k -= 0.18 * Math.exp((y - 2.1) * 4)
      colors.setXYZ(i, colors.getX(i) * k, colors.getY(i) * k, colors.getZ(i) * k)
    }
    const model = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
    model.name = id
    return model
  }
  const model = bake(source, name + 'Body')
  for (const [id, piece] of Object.entries(source.parts)) model.add(bake(piece, id))
  const glb = (await exporter.parseAsync(model, { binary: true })) as ArrayBuffer
  await writeFile(folder + '/' + name + '.glb', new Uint8Array(glb))
  console.log(name, glb.byteLength)
}
