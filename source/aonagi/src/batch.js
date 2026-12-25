import * as THREE from 'three'

// Moving groups retain their own coordinate systems. Weld only static children.
export function batch(root, fx) {
  for (const marker of [...fx.perches, ...fx.drips]) marker.userData.moving = true
  root.updateMatrixWorld(true)
  const normal = new THREE.Matrix3(), transform = new THREE.Matrix4()
  const vector = new THREE.Vector3()
  const buckets = new Map()
  const solids = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].map(side =>
    new THREE.MeshStandardMaterial({vertexColors:true, roughness:.78, side}))

  function visit(node, frame) {
    if (!node.visible || node.isInstancedMesh || node.isSkinnedMesh || node.userData.keep) return
    const moving = node.userData.moving
    if (moving) frame = node
    for (const child of node.children) visit(child,frame)
    if (moving || !(node.isMesh || node.isLineSegments)) return
    const material = node.material
    if (Array.isArray(material) || material.isShaderMaterial || node.geometry.morphAttributes.position) return
    const packed = material.userData.solid && !material.map && !material.transparent && !material.vertexColors
    const output = packed ? solids[material.side] : material
    const key = [frame.id, output.id, node.renderOrder, node.castShadow, node.receiveShadow].join('/')
    if (!buckets.has(key)) buckets.set(key,{frame, output, items:[]})
    buckets.get(key).items.push(node)
  }
  visit(root,root)
  for (const {frame, output, items} of buckets.values()) {
    if (items.length < 2) continue
    const first = items[0]
    const inverse = new THREE.Matrix4().copy(frame.matrixWorld).invert()
    let count = 0, length = 0
    for (const {geometry:g} of items) {
      count += g.attributes.position.count
      length += g.index?.count ?? g.attributes.position.count
    }
    const dst = new THREE.BufferGeometry()
    function attribute(name,size) {
      const a = new THREE.BufferAttribute(new Float32Array(count*size),size)
      dst.setAttribute(name,a)
      return a
    }
    const positions = attribute('position',3)
    const normals = first.isMesh && attribute('normal',3)
    const uvs = output.map && attribute('uv',2)
    const colors = output.vertexColors && attribute('color',3)
    const indices = new (count<65535 ? Uint16Array : Uint32Array)(length)
    let offset = 0, index = 0
    for (const node of items) {
      transform.multiplyMatrices(inverse,node.matrixWorld)
      normal.getNormalMatrix(transform)
      const g = node.geometry
      const { position, normal:n, uv, color } = g.attributes
      const tint = node.material.color
      for (let i=0; i<position.count; i++) {
        vector.fromBufferAttribute(position,i).applyMatrix4(transform)
        positions.setXYZ(offset+i,vector.x,vector.y,vector.z)
        if (normals && n) {
          vector.fromBufferAttribute(n,i).applyNormalMatrix(normal)
          normals.setXYZ(offset+i,vector.x,vector.y,vector.z)
        }
        if (uvs && uv) uvs.setXY(offset+i,uv.getX(i),uv.getY(i))
        if (colors) {
          if (color) colors.setXYZ(offset+i,color.getX(i),color.getY(i),color.getZ(i))
          else colors.setXYZ(offset+i,tint.r,tint.g,tint.b)
        }
      }
      const size = g.index?.count ?? position.count
      const reverse = first.isMesh && transform.determinant()<0
      for (let i=0; i<size; i++) {
        const j=reverse ? i+2-2*(i%3) : i
        indices[index++] = offset+(g.index ? g.index.getX(j) : j)
      }
      offset += position.count
      if (!node.children.length) node.removeFromParent()
      else node.geometry = new THREE.BufferGeometry()
    }
    dst.setIndex(new THREE.BufferAttribute(indices,1))
    const merged = first.isMesh ? new THREE.Mesh(dst,output) : new THREE.LineSegments(dst,output)
    merged.renderOrder = first.renderOrder
    merged.castShadow = first.castShadow
    merged.receiveShadow = first.receiveShadow
    frame.add(merged)
  }
}
