import * as T from 'three'
import { LOOK_KEYS, type Controls } from './controls'
import type { World } from './world'

export function createTour(
  canvas: HTMLCanvasElement,
  camera: T.PerspectiveCamera,
  controls: Controls,
) {
  const label = document.querySelector<HTMLElement>('#pointer-label')!
  const title = label.querySelector('span')!
  const button = label.querySelector('button')!
  const action = button.querySelector('span')!
  const shortcut = button.querySelector('kbd')!
  let hasKeyboard = matchMedia('(any-pointer: fine)').matches
  const aim = document.querySelector<HTMLElement>('#aim')!
  const dialog = document.querySelector<HTMLDialogElement>('#exhibit')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new AbortController()
  const opts = { signal: lifetime.signal }
  const ray = new T.Raycaster()
  const pointer = new T.Vector2(-1, -1)
  let down: T.Vector2 | undefined
  let centered = matchMedia('(pointer:coarse)').matches
  let hall = false,
    moving = false,
    progress = 0
  let yaw = 0,
    pitch = 0
  let target: T.Object3D | 'doorway' | undefined
  let world: World
  const ease = (v: number) => T.MathUtils.smoothstep(v, 0, 1)
  const height = (z: number) => 1.62 - 1.2 * ease((z - 3) / 2)
  function pick() {
    if (
      (!centered && pointer.x < 0) ||
      !world ||
      moving ||
      dialog.open ||
      document.querySelector('#farewell[open]')
    )
      return undefined
    camera.updateMatrixWorld()
    ray.setFromCamera(
      centered
        ? new T.Vector2()
        : new T.Vector2((pointer.x / innerWidth) * 2 - 1, 1 - (pointer.y / innerHeight) * 2),
      camera,
    )
    // Match the near opening, including its semicircular crown.
    const { origin, direction } = ray.ray
    const distance = ((hall ? 5.08 : 2.94) - origin.x) / direction.x
    if (distance > 0 && Number.isFinite(distance)) {
      const { y, z } = ray.ray.at(distance, new T.Vector3())
      if (y >= (hall ? -1.2 : 0) && Math.hypot(z, Math.max(0, y - 1.9)) <= 0.83)
        return 'doorway' as const
    }
    return world.exhibits.find(
      (item) => item.position.z > 5 === hall && ray.intersectObject(item, true).length > 0,
    )
  }
  function activate() {
    const item = pick()
    if (!item) return
    document.querySelector('#hint')?.setAttribute('data-dismissed', 'true')
    if (item === 'doorway') {
      moving = true
      progress = 0
      yaw = camera.rotation.y
      pitch = camera.rotation.x
      return
    }
    const data = item.userData
    const art = data['canvas'] ?? new Image()
    if (art instanceof HTMLImageElement) {
      art.src = data['url']
      art.alt = data['label']
    }
    dialog.querySelector('div')!.replaceChildren(art)
    dialog.querySelector('#art-label')!.classList.toggle('visually-hidden', !!data['canvas'])
    dialog.querySelector('#art-label')!.textContent = [data['label'], data['details']]
      .filter(Boolean)
      .join('\n')
    const comment = dialog.querySelector<HTMLElement>('#job-comment')!
    comment.replaceChildren(...(data['comment'] ?? []).map((text: string) => {
      const row = document.createElement('li')
      row.textContent = text
      return row
    }))
    comment.hidden = !data['comment']
    dialog.showModal()
    dialog.querySelector('section')!.scrollTop = 0
  }
  function point(e: PointerEvent) {
    centered = e.pointerType === 'touch'
    pointer.set(e.clientX, e.clientY)
  }
  canvas.addEventListener(
    'pointermove',
    (e) => {
      point(e)
      if (down && pointer.distanceTo(down) > 6) down = undefined
    },
    opts,
  )
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      point(e)
      if (e.button === 0 && !moving) down = pointer.clone()
    },
    opts,
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      point(e)
      if (!centered && e.button === 0 && down && pointer.distanceTo(down) <= 6) activate()
      down = undefined
    },
    opts,
  )
  canvas.addEventListener('pointerleave', () => pointer.set(-1, -1), opts)
  canvas.addEventListener(
    'pointercancel',
    () => {
      down = undefined
    },
    opts,
  )
  button.addEventListener('click', activate, opts)
  dialog.addEventListener(
    'click',
    (e) => {
      if (e.target === dialog || e.target instanceof HTMLButtonElement) dialog.close()
    },
    opts,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return
      hasKeyboard = true
      if (LOOK_KEYS.has(e.code)) {
        centered = true
      }
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault()
        if (!e.repeat) activate()
      }
    },
    opts,
  )

  function update(dt: number, next: World) {
    world = next
    const dir = hall ? -1 : 1
    if (moving) {
      progress = reduced.matches ? 1 : Math.min(1, progress + dt / 3.2)
      const z = 9 * (hall ? 1 - ease(progress) : ease(progress))
      camera.position.set(z, height(z), 0)
      const turn = ease(progress * 4)
      const angle = Math.PI * (hall ? 0.5 : -0.5) - yaw
      controls.setOrientation(
        yaw + turn * Math.atan2(Math.sin(angle), Math.cos(angle)),
        (1 - turn) * pitch +
          (0.08 * dir - 0.52 * dir * Math.exp(-((z - (hall ? 4.6 : 2.5)) ** 2) / 3)) * turn,
      )
      if (progress === 1) {
        moving = false
        hall = !hall
      }
    } else controls.update(dt)
    target = pick()
    const active = !!target
    canvas.classList.toggle('inspect', active)
    const hideAim = !centered || moving
    if (aim.hidden !== hideAim) aim.hidden = hideAim
    aim.classList.toggle('active', active)
    if (label.hidden === active) label.hidden = !active
    if (!target) return
    const go = target === 'doorway'
    const text = target === 'doorway' ? (hall ? 'Back to the study' : 'Experience Hall') : target.userData['label']
    if (title.textContent !== text) title.textContent = text
    label.classList.toggle('centered', centered)
    if (button.hidden === centered) button.hidden = !centered
    title.hidden = centered
    if (shortcut.hidden === hasKeyboard) shortcut.hidden = !hasKeyboard
    const prompt = go ? (hall ? 'Return to study' : 'Enter Experience Hall') : `View ${text}`
    if (action.textContent !== prompt) action.textContent = prompt
    if (!centered) {
      label.style.left =
        Math.max(8, Math.min(innerWidth - label.offsetWidth - 8, pointer.x + 38)) + 'px'
      label.style.top =
        (pointer.y + label.offsetHeight + 42 > innerHeight
          ? pointer.y - label.offsetHeight - 10
          : pointer.y + 26) + 'px'
    }
  }
  return {
    update,
    busy: () => moving || dialog.open || (centered && !!target),
    dispose: () => lifetime.abort(),
  }
}
