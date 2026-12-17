import { Suspense, useEffect } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { Center, Loader, OrbitControls, useGLTF } from "@react-three/drei"
import * as THREE from "three"
import { getVariant, product } from "../product"
import { useStore } from "../store"

const Model = ({ url }: { url: string }) => {
  const { scene } = useGLTF(url)
  const designCanvas = useStore((state) => state.texture)

  useEffect(() => {
    if (!designCanvas) return

    const texture = new THREE.CanvasTexture(designCanvas)
    texture.flipY = false
    texture.colorSpace = THREE.SRGBColorSpace

    scene.traverse((child: any) => {
      if (child.isMesh && child.material.name === product.material) {
        child.material.map = texture
        child.material.needsUpdate = true
      }
    })

    return () => texture.dispose()
  }, [scene, designCanvas])

  return <primitive object={scene} />
}

const PreviewCapture = () => {
  const { gl, scene, camera, controls } = useThree() as any

  useEffect(() => {
    const capture = () => {
      const target = controls ? controls.target.clone() : new THREE.Vector3()
      const oldPosition = camera.position.clone()
      const oldRotation = camera.quaternion.clone()
      const distance = Math.max(product.minDistance, oldPosition.distanceTo(target) * 0.75)

      const images = product.previewViews.map((view) => {
        const direction = new THREE.Vector3().fromArray(view.direction).normalize()
        camera.position.copy(target).addScaledVector(direction, distance)
        camera.lookAt(target)
        gl.render(scene, camera)
        return { label: view.label, data: gl.domElement.toDataURL("image/png") }
      })

      camera.position.copy(oldPosition)
      camera.quaternion.copy(oldRotation)
      controls?.update()
      gl.render(scene, camera)
      return images
    }

    useStore.setState({ capturePreviews: capture })
    return () => useStore.setState({ capturePreviews: null })
  }, [gl, scene, camera, controls])

  return null
}

const FitCamera = () => {
  const size = useThree((state) => state.size)
  const getState = useThree((state) => state.get)

  useEffect(() => {
    const camera: any = getState().camera
    const aspect = size.width / size.height
    if (aspect < 1) {
      const halfFov = (product.camera.fov * Math.PI) / 360
      camera.fov = (2 * Math.atan(Math.tan(halfFov) / aspect) * 180) / Math.PI
    } else {
      camera.fov = product.camera.fov
    }
    camera.updateProjectionMatrix()
  }, [size, getState])

  return null
}

const ProductViewer = () => {
  const variantId = useStore((state) => state.variantId)
  const variant = getVariant(variantId) ?? product.variants[0]

  return (
    <div className="relative h-full w-full bg-white">
      <Canvas camera={product.camera}>
        <ambientLight intensity={2} />
        <directionalLight position={[5, 8, 5]} intensity={2} />

        <Suspense fallback={null}>
          <Center key={variant.id}>
            <Model url={variant.model} />
          </Center>
        </Suspense>

        <OrbitControls
          makeDefault
          maxPolarAngle={Math.PI / 2}
          minDistance={product.minDistance}
          maxDistance={product.maxDistance}
        />
        <FitCamera />
        <PreviewCapture />
      </Canvas>
      <Loader />
    </div>
  )
}

export default ProductViewer
